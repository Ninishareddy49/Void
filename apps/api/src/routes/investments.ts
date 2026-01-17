import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { GoogleGenerativeAI } from '@google/generative-ai'

const router = Router()

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

// GET /api/investments - Get user portfolios with holdings
router.get('/', async (req, res) => {
  try {
    const userId = req.query.userId as string
    if (!userId) return res.status(400).json({ error: 'userId required' })

    const portfolios = await prisma.portfolio.findMany({
      where: { userId },
      include: {
        holdings: true
      },
      orderBy: { createdAt: 'desc' }
    })

    // Calculate totals and P&L for each portfolio
    const enrichedPortfolios = portfolios.map(portfolio => {
      const holdings = portfolio.holdings.map(h => {
        const currentValue = Number(h.quantity) * Number(h.currentPrice)
        const costBasis = Number(h.quantity) * Number(h.avgCost)
        const pnl = currentValue - costBasis
        const pnlPercent = costBasis > 0 ? (pnl / costBasis) * 100 : 0
        
        return {
          ...h,
          quantity: Number(h.quantity),
          avgCost: Number(h.avgCost),
          currentPrice: Number(h.currentPrice),
          currentValue,
          costBasis,
          pnl,
          pnlPercent
        }
      })

      const totalCurrentValue = holdings.reduce((sum, h) => sum + h.currentValue, 0)
      const totalCostBasis = holdings.reduce((sum, h) => sum + h.costBasis, 0)
      const totalPnl = totalCurrentValue - totalCostBasis
      const totalPnlPercent = totalCostBasis > 0 ? (totalPnl / totalCostBasis) * 100 : 0

      // Asset allocation
      const allocation: Record<string, number> = {}
      holdings.forEach(h => {
        allocation[h.assetType] = (allocation[h.assetType] || 0) + h.currentValue
      })

      return {
        ...portfolio,
        totalValue: Number(portfolio.totalValue),
        holdings,
        totalCurrentValue,
        totalCostBasis,
        totalPnl,
        totalPnlPercent,
        allocation
      }
    })

    res.json({ portfolios: enrichedPortfolios })
  } catch (error) {
    console.error('Failed to fetch investments:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/investments/ai-insights - Get AI-powered investment insights
router.post('/ai-insights', async (req, res) => {
  try {
    const { userId, portfolioSummary } = req.body
    if (!userId) return res.status(400).json({ error: 'userId required' })

    // Check if API key exists
    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        insights: [
          "Diversify your portfolio across different asset classes to reduce risk.",
          "Consider rebalancing if any single holding exceeds 20% of your portfolio.",
          "Keep an emergency fund of 3-6 months expenses before aggressive investing.",
          "Review your investment strategy quarterly to stay aligned with your goals."
        ],
        source: 'default'
      })
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

    const prompt = `You are a financial advisor AI. Based on this portfolio summary, provide 4 brief, actionable investment insights. Keep each insight to 1-2 sentences. Focus on diversification, risk management, and opportunities.

Portfolio Summary:
${JSON.stringify(portfolioSummary, null, 2)}

Respond with a JSON array of 4 strings, each being one insight. Only output the JSON array, nothing else.`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    // Parse the JSON response
    let insights: string[] = []
    try {
      insights = JSON.parse(text)
    } catch {
      // If parsing fails, split by newlines
      insights = text.split('\n').filter(line => line.trim().length > 0).slice(0, 4)
    }

    res.json({ insights, source: 'gemini' })
  } catch (error) {
    console.error('AI insights error:', error)
    res.json({
      insights: [
        "Consider diversifying across different sectors and asset types.",
        "Review your risk tolerance and adjust allocations accordingly.",
        "Set up systematic investment plans for consistent growth.",
        "Monitor market trends but avoid emotional trading decisions."
      ],
      source: 'fallback'
    })
  }
})

// POST /api/investments/predict - AI-powered stock price predictions using Gemini
router.post('/predict', async (req, res) => {
  try {
    const { symbol, stockName, currentPrice, historicalPrices, days } = req.body
    
    if (!symbol || !currentPrice || !days) {
      return res.status(400).json({ error: 'symbol, currentPrice, and days are required' })
    }

    // Check if API key exists
    if (!process.env.GEMINI_API_KEY) {
      // Fallback to simple algorithm if no API key
      const predictions = generateFallbackPredictions(currentPrice, days)
      return res.json({ 
        predictions, 
        source: 'algorithm',
        disclaimer: 'Basic prediction model (Gemini API key not configured)'
      })
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

    const prompt = `You are a financial analyst AI. Predict the stock price for ${symbol} (${stockName || symbol}) for the next ${days} days.

Current Price: ₹${currentPrice}
${historicalPrices ? `Recent Price History (last few days): ${JSON.stringify(historicalPrices.slice(-7))}` : ''}

Consider:
- Market trends and momentum
- Sector performance
- Typical volatility patterns
- Indian market conditions

IMPORTANT: Respond ONLY with a valid JSON array of objects. Each object must have:
- "day": number (1, 2, 3, etc.)
- "price": number (predicted price in INR)
- "confidence": number (0-100, your confidence level)

Example format: [{"day":1,"price":2950.50,"confidence":75},{"day":2,"price":2980.00,"confidence":70}]

Generate realistic predictions with slight variations. Output ONLY the JSON array, no explanations.`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text().trim()

    // Parse the JSON response
    let predictions: { day: number; price: number; confidence?: number; change?: number }[] = []
    try {
      // Extract JSON from response (handle markdown code blocks)
      const jsonMatch = text.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        predictions = JSON.parse(jsonMatch[0])
        // Calculate % change from current price
        predictions = predictions.map(p => ({
          ...p,
          change: Math.round(((p.price - currentPrice) / currentPrice) * 10000) / 100
        }))
      }
    } catch (parseError) {
      console.error('Gemini prediction parse error:', parseError, 'Raw:', text)
      predictions = generateFallbackPredictions(currentPrice, days)
      return res.json({ predictions, source: 'fallback', disclaimer: 'AI response parsing failed' })
    }

    res.json({ 
      predictions, 
      source: 'gemini',
      disclaimer: 'AI predictions are estimates and not financial advice'
    })
  } catch (error) {
    console.error('AI prediction error:', error)
    const predictions = generateFallbackPredictions(req.body.currentPrice || 1000, req.body.days || 7)
    res.json({ 
      predictions, 
      source: 'fallback',
      disclaimer: 'Prediction service temporarily unavailable'
    })
  }
})

// Helper function for fallback predictions
function generateFallbackPredictions(currentPrice: number, days: number) {
  const predictions = []
  let price = currentPrice
  for (let i = 1; i <= days; i++) {
    const change = (Math.random() - 0.45) * 3 // Slight bullish bias
    price = price * (1 + change / 100)
    predictions.push({
      day: i,
      price: Math.round(price * 100) / 100,
      change: Math.round(((price - currentPrice) / currentPrice) * 10000) / 100,
      confidence: Math.floor(Math.random() * 20) + 60 // 60-80% confidence
    })
  }
  return predictions
}

export default router

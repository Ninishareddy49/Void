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

export default router

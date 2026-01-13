
import { Router } from 'express'
import { prisma } from '../lib/prisma'

const router = Router()
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000'

// GET /api/credit-score - Get latest score
router.get('/', async (req, res) => {
  try {
    const userId = req.query.userId as string
    if (!userId) return res.status(400).json({ error: 'userId required' })

    const latestScore = await prisma.creditScore.findFirst({
      where: { userId },
      orderBy: { calculatedAt: 'desc' }
    })

    if (!latestScore) {
      // triggers calculation if no score exists
      return await calculateScore(userId, res)
    }

    res.json(latestScore)
  } catch (error) {
    console.error('Failed to fetch credit score:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/credit-score/history - Get score history
router.get('/history', async (req, res) => {
  try {
    const userId = req.query.userId as string
    if (!userId) return res.status(400).json({ error: 'userId required' })

    const history = await prisma.creditScore.findMany({
      where: { userId },
      orderBy: { calculatedAt: 'asc' },
      take: 12, // Last 12 records
      select: {
        score: true,
        calculatedAt: true,
        riskTier: true
      }
    })

    res.json(history)
  } catch (error) {
    console.error('Failed to fetch credit history:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/credit-score/calculate - Force recalculation
router.post('/calculate', async (req, res) => {
  try {
    const { userId } = req.body
    if (!userId) return res.status(400).json({ error: 'userId required' })
    await calculateScore(userId, res)
  } catch (error) {
    console.error('Failed to calculate credit score:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

async function calculateScore(userId: string, res: any) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        transactions: {
          where: {
            timestamp: {
              gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) // Last 6 months
            }
          }
        },
        subscriptions: { where: { isActive: true } },
        alerts: { where: { type: 'FRAUD_DETECTED' } }
      }
    })

    if (!user) return res.status(404).json({ error: 'User not found' })

    // Aggregate Data
    const incomeTxns = user.transactions.filter(t => t.type === 'CREDIT')
    const expenseTxns = user.transactions.filter(t => ['DEBIT', 'SUBSCRIPTION'].includes(t.type))
    
    // Monthly averages (approximate)
    const totalIncome = incomeTxns.reduce((sum, t) => sum + Number(t.amount), 0)
    const totalExpenses = expenseTxns.reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0)
    
    // Avoid division by zero if no data (defaults to reasonable minimums)
    const monthlyIncome = totalIncome / 6 || 0
    const monthlyExpenses = totalExpenses / 6 || 0

    // Subscription load
    const subTotal = user.subscriptions.reduce((sum, s) => sum + Number(s.amount), 0) // Should verify frequency but simple sum for now is okay
    
    // Account Age
    const accountAgeMonths = Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30))

    // Prepare payload for ML Service
    const payload = {
      user_id: user.id,
      monthly_income: monthlyIncome,
      monthly_expenses: monthlyExpenses,
      total_transactions: user.transactions.length,
      fraud_incidents: user.alerts.length,
      account_age_months: Math.max(1, accountAgeMonths), // Minimum 1 month
      subscription_count: user.subscriptions.length,
      subscription_total: subTotal
    }

    // Call ML Service
    const mlResponse = await fetch(`${ML_SERVICE_URL}/api/credit/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    if (!mlResponse.ok) {
        throw new Error(`ML Service returned ${mlResponse.status}`)
    }

    const mlResult = await mlResponse.json() as any

    // Store in DB
    const creditScore = await prisma.creditScore.create({
      data: {
        userId: user.id,
        score: mlResult.score,
        riskTier: mlResult.risk_tier,
        explanation: mlResult.explanation,
        factors: mlResult.factors, // Stored as JSON
        
        // Map factors to individual columns (heuristic mapping based on received factors)
        paymentHistory: 100, // Default high, ML doesn't return this granularly yet
        creditUtilization: (monthlyExpenses / (monthlyIncome || 1)) * 100,
        accountAge: accountAgeMonths / 12,
        creditMix: 80,
        recentInquiries: 0
      }
    })

    return res.json(creditScore)
  } catch (error) {
    console.error('Error in calculateScore helper:', error)
    return res.status(500).json({ error: 'Failed to calculate score' })
  }
}

export default router

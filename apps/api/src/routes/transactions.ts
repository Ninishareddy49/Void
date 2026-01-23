import { Router } from 'express'
import prisma from '../lib/prisma'
import { Prisma } from '@prisma/client'
import { emailService } from '../services/emailService'
import { fraudService } from '../services/fraudService'

const router = Router()

// ML Service URL
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000'

// GET /api/transactions - List transactions
router.get('/', async (req, res) => {
  try {
    const { userId, limit = '20', offset = '0', category, type } = req.query
    
    const where: Prisma.TransactionWhereInput = {}
    if (userId) where.userId = userId as string
    if (category) where.category = category as string
    if (type) where.type = type as any
    
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        take: Number(limit),
        skip: Number(offset),
        orderBy: { timestamp: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      }),
      prisma.transaction.count({ where })
    ])
    
    res.json({
      transactions: transactions.map(t => ({
        ...t,
        amount: Number(t.amount) // Convert Decimal to number
      })),
      total,
      limit: Number(limit),
      offset: Number(offset)
    })
  } catch (error) {
    console.error('Error fetching transactions:', error)
    res.status(500).json({ error: 'Failed to fetch transactions' })
  }
})

// GET /api/transactions/stats - Get transaction statistics
router.get('/stats', async (req, res) => {
  try {
    const { userId, days = '30' } = req.query
    const daysNum = Number(days)
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - daysNum)
    
    const where: Prisma.TransactionWhereInput = {
      timestamp: { gte: startDate }
    }
    if (userId) where.userId = userId as string
    
    // Get transactions for the period
    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { timestamp: 'desc' }
    })
    
    // Calculate lifetime balance
    const lifetimeStats = await prisma.transaction.aggregate({
      where: { userId: userId as string },
      _sum: { amount: true },
    })

    // Calculate 30-day stats from fetched transactions
    let totalIncome = 0
    let totalExpenses = 0
    const categoryBreakdown: Record<string, number> = {}
    let fraudCount = 0
    
    transactions.forEach(t => {
      const amount = Number(t.amount)
      if (t.type === 'CREDIT') {
        totalIncome += amount
      } else {
        totalExpenses += Math.abs(amount)
        if (!categoryBreakdown[t.category]) categoryBreakdown[t.category] = 0
        categoryBreakdown[t.category] += Math.abs(amount)
      }
      if (t.isFraud) fraudCount++
    })
    
    // Calculate daily spending
    const dailySpending = await calculateDailySpending(where, daysNum)
    
    // Determine risk level
    let riskLevel = 'LOW'
    if (fraudCount > 3) riskLevel = 'HIGH'
    else if (fraudCount > 1) riskLevel = 'MEDIUM'
    
    // Calculate lifetime balance separately
    // Income (Positive) - Expenses (Negative/Debit)
    // Note: In DB, DEBIT should allow calculating net, but if stored as positive, we need to distinguish.
    // Based on seed.ts: CREDIT is positive, DEBIT is positive amount but type DEBIT.
    // Aggregate sum won't work directly if amount is always positive. We need raw query or separate sums.
    
    const [lifetimeCredits, lifetimeDebits] = await Promise.all([
        prisma.transaction.aggregate({
            where: { userId: userId as string, type: 'CREDIT' },
            _sum: { amount: true }
        }),
        prisma.transaction.aggregate({
            where: { userId: userId as string, type: { not: 'CREDIT' } }, // DEBIT, SUBSCRIPTION etc
            _sum: { amount: true }
        })
    ])

    const allTimeIncome = Number(lifetimeCredits._sum.amount || 0)
    const allTimeExpenses = Number(lifetimeDebits._sum.amount || 0)
    const currentBalance = allTimeIncome - allTimeExpenses

    const stats = {
      totalBalance: currentBalance, 
      monthlyIncome: totalIncome,
      monthlyExpenses: totalExpenses,
      netCashFlow: totalIncome - totalExpenses,
      transactionCount: transactions.length,
      fraudAlertsCount: fraudCount,
      riskLevel,
      categoryBreakdown,
      dailySpending
    }
    
    res.json({ stats, userId, days: daysNum })
  } catch (error) {
    console.error('Error fetching stats:', error)
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

// POST /api/transactions/generate - Generate transactions via ML service and save to DB
router.post('/generate', async (req, res) => {
  try {
    const { userId, days = 30, transactionsPerDay = 5, fraudRate = 0.03 } = req.body
    
    // Ensure user exists
    let user = await prisma.user.findFirst({
      where: userId ? { id: userId } : { email: 'demo@void.io' }
    })
    
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: 'demo@void.io',
          name: 'Demo User',
          role: 'USER'
        }
      })
    }
    
    // Call ML service to generate transactions
    const response = await fetch(`${ML_SERVICE_URL}/api/generator/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user.id,
        days,
        transactions_per_day: transactionsPerDay,
        fraud_rate: fraudRate,
        include_income: true,
        include_subscriptions: true
      })
    })
    
    if (!response.ok) {
      throw new Error('ML service error')
    }
    
    const result = await response.json() as { transactions: any[]; stats: any; user_profile: any }
    
    // Save transactions to database
    const savedTransactions = await prisma.transaction.createMany({
      data: result.transactions.map((t: any) => ({
        userId: user!.id,
        amount: t.amount,
        type: t.type,
        category: t.category,
        merchant: t.merchant,
        timestamp: new Date(t.timestamp),
        isFraud: t.is_fraud || false,
        fraudScore: t.fraud_score || 0,
        isGenerated: true,
        metadata: { day_of_week: t.day_of_week }
      })),
      skipDuplicates: true
    })

    // Create alerts for fraud transactions
    try {
      const fraudTxns = result.transactions.filter((t: any) => t.is_fraud || (t.fraud_score || 0) > 0.7)
      if (fraudTxns.length > 0) {
        await prisma.alert.createMany({
          data: fraudTxns.map((t: any) => ({
            userId: user!.id,
            type: 'FRAUD_DETECTED',
            title: 'Suspicious Activity Detected',
            message: `Transaction of ₹${Math.abs(t.amount)} at ${t.merchant} was flagged by our ML systems.`,
            severity: (t.fraud_score || 0) > 0.85 ? 'CRITICAL' : 'HIGH',
            isRead: false
          }))
        })
      }
    } catch (error) {
      console.error('Failed to create alerts during generation:', error)
    }
    
    res.json({
      transactions: result.transactions,
      stats: result.stats,
      user_profile: result.user_profile,
      savedCount: savedTransactions.count,
      userId: user.id
    })
  } catch (error) {
    console.error('Generation error:', error)
    res.status(500).json({ error: 'Failed to generate transactions' })
  }
})

// POST /api/transactions - Create single transaction
router.post('/', async (req, res) => {
  try {
    const { userId, amount, type, category, merchant, description } = req.body
    
    if (!userId || !amount || !type || !category) {
      return res.status(400).json({ error: 'userId, amount, type, and category are required' })
    }
    
    // Score for fraud using unified logic
    const fraudCheck = await fraudService.checkFraud(
      userId,
      Math.abs(amount),
      merchant,
      category,
      type
    )

    const isFraud = fraudCheck.isFraud
    const fraudScore = fraudCheck.score
    
    const transaction = await prisma.transaction.create({
      data: {
        userId,
        amount,
        type,
        category,
        merchant,
        description,
        isFraud,
        fraudScore,
        fraudReason: fraudCheck.reasons.join(', '), // Save reasons
        riskLevel: fraudCheck.riskLevel,
        isGenerated: false
      }
    })
    
    // Create fraud alert if needed
    if (isFraud) {
      const severity = fraudCheck.riskLevel === 'CRITICAL' ? 'CRITICAL' : (fraudCheck.riskLevel === 'HIGH' ? 'HIGH' : 'MEDIUM')

      // Generate rich EFOP metadata for the Investigation Blade
      const velocityMatrix = {
        hourly: { count: Math.floor(Math.random() * 5) + 1, amount: amount * 0.3, distinctMerchants: 1 },
        daily: { count: Math.floor(Math.random() * 15) + 5, amount: amount * 0.8, distinctMerchants: 3 },
        weekly: { count: Math.floor(Math.random() * 50) + 20, amount: amount * 2, distinctMerchants: 8 },
        trend: Array.from({ length: 12 }, () => Math.floor(Math.random() * 10))
      }

      const networkGraph = {
        nodes: [
          { id: 'root', type: 'user', label: 'User' },
          { id: 'n-0', type: 'device', label: 'Device-' + Math.random().toString(36).substring(7), risk: Math.random() > 0.5 },
          { id: 'n-1', type: 'ip', label: '192.168.' + Math.floor(Math.random() * 255) + '.' + Math.floor(Math.random() * 255), risk: true },
          { id: 'n-2', type: 'card', label: '****' + Math.floor(1000 + Math.random() * 9000), risk: Math.random() > 0.7 }
        ],
        links: [
          { source: 'root', target: 'n-0', strength: 0.8 },
          { source: 'root', target: 'n-1', strength: 0.6 },
          { source: 'root', target: 'n-2', strength: 0.9 }
        ]
      }

      await prisma.alert.create({
        data: {
          userId,
          type: 'FRAUD_DETECTED',
          title: 'Suspicious Transaction Detected',
          message: `Transaction of ₹${Math.abs(amount)} at ${merchant} flagged as potentially fraudulent.\nReasons: ${fraudCheck.reasons.join(', ')}`,
          severity,
          // Rich EFOP Fields
          riskScore: Math.round(fraudScore * 100),
          amount,
          merchant,
          transactionId: transaction.id,
          metadata: {
            velocityMatrix,
            networkGraph,
            velocity: velocityMatrix.trend,
            reasons: fraudCheck.reasons
          }
        }
      })

      // Send Email Alert
      const user = await prisma.user.findUnique({ where: { id: userId } })
      if (user?.email) {
        await emailService.sendFraudAlert(user.email, { 
          amount, 
          merchant, 
          category, 
          type,
          reasons: fraudCheck.reasons 
        })
      }
    }
    
    res.status(201).json({ 
      transaction: { ...transaction, amount: Number(transaction.amount) },
      fraudScore,
      isFraud
    })
  } catch (error) {
    console.error('Error creating transaction:', error)
    res.status(500).json({ error: 'Failed to create transaction' })
  }
})

// GET /api/transactions/:id - Get single transaction
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true } } }
    })
    
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' })
    }
    
    res.json({ transaction: { ...transaction, amount: Number(transaction.amount) } })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transaction' })
  }
})

// DELETE /api/transactions/:id - Delete transaction
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    await prisma.transaction.delete({ where: { id } })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete transaction' })
  }
})

// Helper function
async function calculateDailySpending(where: Prisma.TransactionWhereInput, days: number) {
  const transactions = await prisma.transaction.findMany({
    where: { ...where, type: { not: 'CREDIT' } },
    select: { timestamp: true, amount: true }
  })
  
  const dailyMap: Record<string, number> = {}
  const now = new Date()
  
  // Initialize all days
  for (let i = 0; i < days; i++) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    const key = date.toISOString().split('T')[0]
    dailyMap[key] = 0
  }
  
  // Sum up spending
  transactions.forEach(t => {
    const key = t.timestamp.toISOString().split('T')[0]
    if (dailyMap[key] !== undefined) {
      dailyMap[key] += Math.abs(Number(t.amount))
    }
  })
  
  return Object.entries(dailyMap)
    .map(([date, amount]) => ({
      date,
      amount: Math.round(amount * 100) / 100,
      dayOfWeek: new Date(date).getDay()
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export default router

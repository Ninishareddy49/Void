import { Router } from 'express'
import { prisma } from '../lib/prisma'

const router = Router()

// GET /api/analytics - Get user analytics data
router.get('/', async (req, res) => {
  try {
    const userId = req.query.userId as string
    if (!userId) return res.status(400).json({ error: 'userId required' })

    // Get transactions for last 6 months
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

    const transactions = await prisma.transaction.findMany({
      where: { 
        userId,
        timestamp: { gte: sixMonthsAgo }
      },
      orderBy: { timestamp: 'asc' }
    })

    // Monthly spending breakdown
    const monthlyData: Record<string, { income: number; expense: number }> = {}
    transactions.forEach(t => {
      const month = t.timestamp.toISOString().slice(0, 7) // YYYY-MM
      if (!monthlyData[month]) monthlyData[month] = { income: 0, expense: 0 }
      const amount = Number(t.amount)
      if (t.type === 'CREDIT') {
        monthlyData[month].income += amount
      } else {
        monthlyData[month].expense += Math.abs(amount)
      }
    })

    // Category breakdown
    const categoryData: Record<string, number> = {}
    transactions.filter(t => t.type !== 'CREDIT').forEach(t => {
      categoryData[t.category] = (categoryData[t.category] || 0) + Math.abs(Number(t.amount))
    })

    // Top merchants
    const merchantData: Record<string, number> = {}
    transactions.filter(t => t.merchant).forEach(t => {
      merchantData[t.merchant!] = (merchantData[t.merchant!] || 0) + Math.abs(Number(t.amount))
    })
    const topMerchants = Object.entries(merchantData)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, amount]) => ({ name, amount }))

    // Summary stats
    const totalIncome = transactions.filter(t => t.type === 'CREDIT').reduce((s, t) => s + Number(t.amount), 0)
    const totalExpense = transactions.filter(t => t.type !== 'CREDIT').reduce((s, t) => s + Math.abs(Number(t.amount)), 0)
    const savings = totalIncome - totalExpense
    const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0

    res.json({
      monthlyTrend: Object.entries(monthlyData).map(([month, data]) => ({
        month,
        ...data
      })),
      categoryBreakdown: Object.entries(categoryData).map(([category, amount]) => ({
        category,
        amount
      })).sort((a, b) => b.amount - a.amount),
      topMerchants,
      summary: {
        totalIncome,
        totalExpense,
        savings,
        savingsRate,
        transactionCount: transactions.length
      }
    })
  } catch (error) {
    console.error('Failed to fetch analytics:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

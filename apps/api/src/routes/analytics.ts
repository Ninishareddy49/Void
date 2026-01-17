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

    // Categories to exclude from regular expense calculations (shown in Loans page)
    const loanCategories = ['Loan EMI', 'Insurance', 'Vehicle']
    
    // Category breakdown (excluding loan-related)
    const categoryData: Record<string, number> = {}
    transactions.filter(t => t.type !== 'CREDIT' && !loanCategories.includes(t.category)).forEach(t => {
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

    // Summary stats (excluding loan-related from expenses)
    const totalIncome = transactions.filter(t => t.type === 'CREDIT').reduce((s, t) => s + Number(t.amount), 0)
    const regularExpense = transactions.filter(t => t.type !== 'CREDIT' && !loanCategories.includes(t.category)).reduce((s, t) => s + Math.abs(Number(t.amount)), 0)
    const loanPayments = transactions.filter(t => loanCategories.includes(t.category)).reduce((s, t) => s + Math.abs(Number(t.amount)), 0)
    const totalExpense = regularExpense // Don't include loans in "expense" for savings calc
    const savings = totalIncome - regularExpense - loanPayments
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
        loanPayments,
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

// GET /api/analytics/money-flow - Get Sankey diagram data
router.get('/money-flow', async (req, res) => {
  try {
    const userId = req.query.userId as string
    const period = (req.query.period as string) || 'monthly'
    
    if (!userId) return res.status(400).json({ error: 'userId required' })

    // Calculate date range
    const now = new Date()
    let startDate: Date
    
    if (period === 'yearly') {
      startDate = new Date(now.getFullYear(), 0, 1)
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
    }

    const transactions = await prisma.transaction.findMany({
      where: { 
        userId,
        timestamp: { gte: startDate }
      }
    })

    // Aggregate income by source
    const incomeSources: Record<string, number> = {}
    const expenseCategories: Record<string, number> = {}
    
    // Categories to show separately as "Loans & Liabilities"
    const loanCategories = ['Loan EMI', 'Insurance', 'Vehicle']
    
    transactions.forEach(t => {
      const amount = Math.abs(Number(t.amount))
      
      if (t.type === 'CREDIT') {
        // Group income sources
        const source = t.merchant || 'Other Income'
        const normalizedSource = source.includes('Salary') ? 'Salary' 
          : source.includes('Freelance') ? 'Freelance'
          : source.includes('Investment') || source.includes('Dividend') ? 'Investments'
          : source.includes('Refund') ? 'Refunds'
          : 'Other Income'
        
        incomeSources[normalizedSource] = (incomeSources[normalizedSource] || 0) + amount
      } else if (loanCategories.includes(t.category)) {
        // Track loans separately
        expenseCategories['Loans & EMI'] = (expenseCategories['Loans & EMI'] || 0) + amount
      } else {
        // Group regular expenses by category
        const category = t.category || 'Other'
        expenseCategories[category] = (expenseCategories[category] || 0) + amount
      }
    })

    // Build Sankey nodes
    const nodes: { id: string; label: string; color: string }[] = []
    const links: { source: string; target: string; value: number }[] = []

    // Color palette
    const incomeColors: Record<string, string> = {
      'Salary': '#10b981',
      'Freelance': '#34d399',
      'Investments': '#6ee7b7',
      'Refunds': '#a7f3d0',
      'Other Income': '#d1fae5'
    }
    
    const expenseColors: Record<string, string> = {
      'Food & Dining': '#f97316',
      'Shopping': '#8b5cf6',
      'Transportation': '#3b82f6',
      'Entertainment': '#ec4899',
      'Utilities': '#6366f1',
      'Healthcare': '#14b8a6',
      'Groceries': '#84cc16',
      'UPI & Transfers': '#f59e0b',
      'Subscriptions': '#ef4444',
      'Other': '#71717a'
    }

    // Add income source nodes
    Object.entries(incomeSources).forEach(([source, amount]) => {
      if (amount > 0) {
        nodes.push({
          id: `income_${source.toLowerCase().replace(/\s/g, '_')}`,
          label: source,
          color: incomeColors[source] || '#10b981'
        })
      }
    })

    // Add central "Balance" node
    nodes.push({
      id: 'balance',
      label: 'Balance',
      color: '#0096FF'
    })

    // Add expense category nodes
    Object.entries(expenseCategories).forEach(([category, amount]) => {
      if (amount > 0) {
        nodes.push({
          id: `expense_${category.toLowerCase().replace(/\s/g, '_').replace(/&/g, 'and')}`,
          label: category,
          color: expenseColors[category] || '#71717a'
        })
      }
    })

    // Create links: Income -> Balance
    Object.entries(incomeSources).forEach(([source, amount]) => {
      if (amount > 0) {
        links.push({
          source: `income_${source.toLowerCase().replace(/\s/g, '_')}`,
          target: 'balance',
          value: Math.round(amount)
        })
      }
    })

    // Create links: Balance -> Expenses
    Object.entries(expenseCategories).forEach(([category, amount]) => {
      if (amount > 0) {
        links.push({
          source: 'balance',
          target: `expense_${category.toLowerCase().replace(/\s/g, '_').replace(/&/g, 'and')}`,
          value: Math.round(amount)
        })
      }
    })

    const totalIncome = Object.values(incomeSources).reduce((a, b) => a + b, 0)
    const totalExpense = Object.values(expenseCategories).reduce((a, b) => a + b, 0)

    res.json({
      nodes,
      links,
      summary: {
        totalIncome: Math.round(totalIncome),
        totalExpense: Math.round(totalExpense),
        savings: Math.round(totalIncome - totalExpense),
        period
      }
    })
  } catch (error) {
    console.error('Failed to fetch money flow:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

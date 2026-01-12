import { Router } from 'express'

const router = Router()

// ML Service URL
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000'

// GET /api/transactions - List transactions
router.get('/', async (req, res) => {
  try {
    const { userId, limit = 20, offset = 0 } = req.query
    
    // Try to fetch from ML service generated data
    // For now, return mock data (will be replaced with DB query)
    const mockTransactions = generateMockTransactions(Number(limit))
    
    res.json({
      transactions: mockTransactions,
      total: mockTransactions.length,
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
    const { userId, days = 30 } = req.query
    
    // Calculate stats (will be from real DB aggregations)
    const stats = {
      totalBalance: 24563.00,
      monthlyIncome: 8420.00,
      monthlyExpenses: 3847.00,
      netCashFlow: 4573.00,
      transactionCount: 142,
      fraudAlertsCount: 2,
      riskLevel: 'LOW',
      
      // Trend data
      incomeChange: 8.2,
      expenseChange: -5.4,
      
      // Category breakdown
      categoryBreakdown: {
        'Food & Dining': 856.50,
        'Shopping': 1245.00,
        'Transportation': 342.00,
        'Entertainment': 189.99,
        'Utilities': 412.00,
        'Subscriptions': 89.97
      },
      
      // Daily spending (for chart)
      dailySpending: generateDailySpending(Number(days))
    }
    
    res.json({ stats, userId, days: Number(days) })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

// POST /api/transactions/generate - Generate transactions via ML service
router.post('/generate', async (req, res) => {
  try {
    const { userId, days = 30, transactionsPerDay = 5, fraudRate = 0.03 } = req.body
    
    // Call ML service
    const response = await fetch(`${ML_SERVICE_URL}/api/generator/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId || crypto.randomUUID(),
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
    
    const result = await response.json()
    res.json(result)
  } catch (error) {
    console.error('Generation error:', error)
    res.status(500).json({ error: 'Failed to generate transactions' })
  }
})

// POST /api/transactions - Create single transaction
router.post('/', async (req, res) => {
  try {
    const { userId, amount, type, category, merchant, description } = req.body
    
    const newTransaction = {
      id: crypto.randomUUID(),
      userId,
      amount,
      type,
      category,
      merchant,
      description,
      timestamp: new Date().toISOString(),
      isFraud: false,
      fraudScore: Math.random() * 0.1,
      isGenerated: false
    }
    
    res.status(201).json({ transaction: newTransaction })
  } catch (error) {
    res.status(500).json({ error: 'Failed to create transaction' })
  }
})

// Helper functions
function generateMockTransactions(count: number) {
  const categories = ['Food & Dining', 'Shopping', 'Transportation', 'Entertainment', 'Utilities', 'Subscriptions']
  const merchants: Record<string, string[]> = {
    'Food & Dining': ['Starbucks', 'Uber Eats', 'Chipotle', 'McDonald\'s'],
    'Shopping': ['Amazon', 'Target', 'Apple Store', 'Nike'],
    'Transportation': ['Uber', 'Shell', 'Metro Transit'],
    'Entertainment': ['Netflix', 'Spotify', 'Steam'],
    'Utilities': ['Electric Company', 'Internet Provider'],
    'Subscriptions': ['Netflix', 'Spotify', 'ChatGPT Plus']
  }
  
  const transactions = []
  const now = new Date()
  
  for (let i = 0; i < count; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)]
    const merchantList = merchants[category]
    const isIncome = Math.random() < 0.1
    
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000 * Math.random())
    
    transactions.push({
      id: crypto.randomUUID(),
      userId: '1',
      amount: isIncome 
        ? Math.round((2000 + Math.random() * 3000) * 100) / 100
        : -Math.round((5 + Math.random() * 200) * 100) / 100,
      type: isIncome ? 'CREDIT' : 'DEBIT',
      category: isIncome ? 'Income' : category,
      merchant: isIncome 
        ? 'Salary Deposit' 
        : merchantList[Math.floor(Math.random() * merchantList.length)],
      timestamp: date.toISOString(),
      isFraud: Math.random() < 0.02,
      fraudScore: Math.random() * 0.15
    })
  }
  
  return transactions.sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )
}

function generateDailySpending(days: number) {
  const data = []
  const now = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    const dayOfWeek = date.getDay()
    
    // More spending on weekends
    const baseSpending = dayOfWeek === 0 || dayOfWeek === 6 ? 180 : 120
    const variance = (Math.random() - 0.5) * 80
    
    data.push({
      date: date.toISOString().split('T')[0],
      amount: Math.round((baseSpending + variance) * 100) / 100,
      dayOfWeek
    })
  }
  
  return data
}

export default router

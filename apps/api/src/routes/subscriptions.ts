import { Router } from 'express'
import { prisma } from '../lib/prisma'

const router = Router()

// GET /api/subscriptions - Get user subscriptions
router.get('/', async (req, res) => {
  try {
    const userId = req.query.userId as string
    if (!userId) return res.status(400).json({ error: 'userId required' })

    const subscriptions = await prisma.subscription.findMany({
      where: { userId },
      orderBy: { nextBillingDate: 'asc' }
    })

    // Calculate totals
    const activeSubscriptions = subscriptions.filter(s => s.isActive)
    const monthlyTotal = activeSubscriptions.reduce((sum, s) => {
      const amount = Number(s.amount)
      switch (s.frequency) {
        case 'WEEKLY': return sum + (amount * 4.33)
        case 'BIWEEKLY': return sum + (amount * 2.17)
        case 'MONTHLY': return sum + amount
        case 'QUARTERLY': return sum + (amount / 3)
        case 'YEARLY': return sum + (amount / 12)
        default: return sum + amount
      }
    }, 0)

    const yearlyTotal = monthlyTotal * 12

    // Group by category
    const byCategory: Record<string, number> = {}
    activeSubscriptions.forEach(s => {
      const monthly = Number(s.amount) * (s.frequency === 'YEARLY' ? 1/12 : s.frequency === 'QUARTERLY' ? 1/3 : 1)
      byCategory[s.category] = (byCategory[s.category] || 0) + monthly
    })

    res.json({
      subscriptions: subscriptions.map(s => ({
        ...s,
        amount: Number(s.amount)
      })),
      stats: {
        total: subscriptions.length,
        active: activeSubscriptions.length,
        monthlyTotal,
        yearlyTotal,
        byCategory
      }
    })
  } catch (error) {
    console.error('Failed to fetch subscriptions:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/subscriptions - Create a new subscription
router.post('/', async (req, res) => {
  try {
    const { userId, name, amount, frequency, category, nextBillingDate } = req.body
    
    // Basic validation
    if (!userId || !name || !amount) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const sub = await prisma.subscription.create({
      data: {
        userId,
        name,
        amount: Number(amount),
        frequency,
        category,
        nextBillingDate: new Date(nextBillingDate),
        isActive: true
      }
    })

    res.json(sub)
  } catch (error) {
    console.error('Failed to create subscription:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// PUT /api/subscriptions/:id - Update a subscription
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { name, amount, frequency, category, nextBillingDate, isActive } = req.body

    const sub = await prisma.subscription.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(amount && { amount: Number(amount) }),
        ...(frequency && { frequency }),
        ...(category && { category }),
        ...(nextBillingDate && { nextBillingDate: new Date(nextBillingDate) }),
        ...(isActive !== undefined && { isActive })
      }
    })

    res.json(sub)
  } catch (error) {
    console.error('Failed to update subscription:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// DELETE /api/subscriptions/:id - Delete a subscription
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    await prisma.subscription.delete({ where: { id } })
    res.json({ success: true })
  } catch (error) {
    console.error('Failed to delete subscription:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

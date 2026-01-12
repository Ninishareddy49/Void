import { Router } from 'express'
import prisma from '../lib/prisma'

const router = Router()

// GET /api/users - List all users
router.get('/', async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        _count: {
          select: {
            transactions: true,
            alerts: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    res.json({ users })
  } catch (error) {
    console.error('Error fetching users:', error)
    res.status(500).json({ error: 'Failed to fetch users' })
  }
})

// GET /api/users/:id - Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        transactions: {
          take: 10,
          orderBy: { timestamp: 'desc' }
        },
        creditScores: {
          take: 1,
          orderBy: { calculatedAt: 'desc' }
        },
        subscriptions: {
          where: { isActive: true }
        },
        alerts: {
          where: { isRead: false },
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      }
    })
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    res.json({ user })
  } catch (error) {
    console.error('Error fetching user:', error)
    res.status(500).json({ error: 'Failed to fetch user' })
  }
})

// POST /api/users - Create user
router.post('/', async (req, res) => {
  try {
    const { email, name, role = 'USER' } = req.body
    
    if (!email || !name) {
      return res.status(400).json({ error: 'Email and name are required' })
    }
    
    const user = await prisma.user.create({
      data: {
        email,
        name,
        role
      }
    })
    
    res.status(201).json({ user })
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Email already exists' })
    }
    console.error('Error creating user:', error)
    res.status(500).json({ error: 'Failed to create user' })
  }
})

// PUT /api/users/:id - Update user
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { name, avatarUrl } = req.body
    
    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(avatarUrl && { avatarUrl })
      }
    })
    
    res.json({ user })
  } catch (error) {
    console.error('Error updating user:', error)
    res.status(500).json({ error: 'Failed to update user' })
  }
})

// DELETE /api/users/:id - Delete user
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    await prisma.user.delete({ where: { id } })
    res.json({ success: true })
  } catch (error) {
    console.error('Error deleting user:', error)
    res.status(500).json({ error: 'Failed to delete user' })
  }
})

// POST /api/users/seed - Create demo user
router.post('/seed', async (_req, res) => {
  try {
    const demoUser = await prisma.user.upsert({
      where: { email: 'demo@void.io' },
      update: {},
      create: {
        email: 'demo@void.io',
        name: 'Demo User',
        role: 'USER'
      }
    })
    res.json({ user: demoUser, message: 'Demo user created/found' })
  } catch (error) {
    console.error('Error seeding user:', error)
    res.status(500).json({ error: 'Failed to seed user' })
  }
})

export default router

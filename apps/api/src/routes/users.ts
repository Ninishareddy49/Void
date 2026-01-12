import { Router } from 'express'

const router = Router()

// GET /api/users - List all users
router.get('/', async (_req, res) => {
  try {
    // TODO: Implement with Prisma after db:generate
    const mockUsers = [
      {
        id: '1',
        email: 'demo@visnova.io',
        name: 'Demo User',
        role: 'USER',
        createdAt: new Date().toISOString()
      }
    ]
    res.json({ users: mockUsers })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' })
  }
})

// GET /api/users/:id - Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    // TODO: Implement with Prisma
    const mockUser = {
      id,
      email: 'demo@visnova.io',
      name: 'Demo User',
      role: 'USER',
      createdAt: new Date().toISOString()
    }
    res.json({ user: mockUser })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' })
  }
})

// POST /api/users - Create user
router.post('/', async (req, res) => {
  try {
    const { email, name, role } = req.body
    // TODO: Implement with Prisma
    const newUser = {
      id: crypto.randomUUID(),
      email,
      name,
      role: role || 'USER',
      createdAt: new Date().toISOString()
    }
    res.status(201).json({ user: newUser })
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user' })
  }
})

export default router

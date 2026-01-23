import { Router } from 'express'
import prisma from '../lib/prisma'
import { Prisma } from '@prisma/client'

const router = Router()

// GET /api/alerts - List alerts
// Role-based access: ADMIN sees all, USER sees only their own
router.get('/', async (req, res) => {
  try {
    const { userId, type, severity, isRead, limit = '20', offset = '0', role, currentUserId } = req.query
    
    const where: Prisma.AlertWhereInput = {}
    
    // Security: If no context provided, return nothing
    if (!role && !currentUserId && !userId) {
       return res.json({ alerts: [], total: 0, limit: Number(limit), offset: Number(offset) })
    }
    
    // Role-based filtering
    if (role !== 'ADMIN' && currentUserId) {
      // Non-admin users can ONLY see their own alerts
      where.userId = currentUserId as string
    } else if (userId) {
      // Admin can optionally filter by specific userId
      where.userId = userId as string
    }
    // If role is ADMIN and no userId filter, show ALL alerts (fraud analyst view)
    
    if (type) where.type = type as any
    if (severity) where.severity = severity as any
    if (isRead !== undefined) where.isRead = isRead === 'true'
    
    const [alerts, total] = await Promise.all([
      prisma.alert.findMany({
        where,
        take: Number(limit),
        skip: Number(offset),
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true } }
        }
      }),
      prisma.alert.count({ where })
    ])
    
    res.json({ alerts, total, limit: Number(limit), offset: Number(offset) })
  } catch (error) {
    console.error('Error fetching alerts:', error)
    res.status(500).json({ error: 'Failed to fetch alerts' })
  }
})

// GET /api/alerts/stats - Alert statistics
router.get('/stats', async (req, res) => {
  try {
    const { userId } = req.query
    const where: Prisma.AlertWhereInput = {}
    if (userId) where.userId = userId as string
    
    const [total, unread, critical, high] = await Promise.all([
      prisma.alert.count({ where }),
      prisma.alert.count({ where: { ...where, isRead: false } }),
      prisma.alert.count({ where: { ...where, severity: 'CRITICAL', isRead: false } }),
      prisma.alert.count({ where: { ...where, severity: 'HIGH', isRead: false } })
    ])
    
    res.json({ total, unread, critical, high })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alert stats' })
  }
})

// PUT /api/alerts/:id/read - Mark alert as read
router.put('/:id/read', async (req, res) => {
  try {
    const { id } = req.params
    const alert = await prisma.alert.update({
      where: { id },
      data: { isRead: true }
    })
    res.json({ alert })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update alert' })
  }
})

// PUT /api/alerts/read-all - Mark all alerts as read
router.put('/read-all', async (req, res) => {
  try {
    const { userId } = req.body
    const where: Prisma.AlertWhereInput = { isRead: false }
    if (userId) where.userId = userId
    
    const result = await prisma.alert.updateMany({
      where,
      data: { isRead: true }
    })
    res.json({ updated: result.count })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update alerts' })
  }
})

// DELETE /api/alerts/:id - Delete alert
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    await prisma.alert.delete({ where: { id } })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete alert' })
  }
})

export default router

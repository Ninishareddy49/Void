/**
 * Admin Routes - Full database control for ADMIN users
 * Provides CRUD operations for Users, Transactions, and Alerts
 */
import { Router } from 'express';
import prisma from '../lib/prisma';

const router = Router();

// Middleware to check admin role (should be called with role query param)
const requireAdmin = (req: any, res: any, next: any) => {
  const role = req.query.role || req.body.role;
  if (role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// ============================================
// USERS
// ============================================

// GET /api/admin/users - List all users
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        _count: { select: { transactions: true, alerts: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ users, total: users.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// POST /api/admin/users - Create user
router.post('/users', requireAdmin, async (req, res) => {
  try {
    const { email, name, role = 'USER' } = req.body;
    const user = await prisma.user.create({
      data: { email, name, role }
    });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// DELETE /api/admin/users/:id - Delete user
router.delete('/users/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// ============================================
// TRANSACTIONS
// ============================================

// GET /api/admin/transactions - List all transactions
router.get('/transactions', requireAdmin, async (req, res) => {
  try {
    const { userId, limit = '50' } = req.query;
    const where = userId ? { userId: userId as string } : {};
    
    const transactions = await prisma.transaction.findMany({
      where,
      take: Number(limit),
      orderBy: { timestamp: 'desc' },
      include: {
        user: { select: { id: true, email: true, name: true } }
      }
    });
    res.json({ transactions, total: transactions.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// POST /api/admin/transactions - Create transaction
router.post('/transactions', requireAdmin, async (req, res) => {
  try {
    const { userId, type, amount, merchant, category, city, country, isFraud } = req.body;
    const transaction = await prisma.transaction.create({
      data: {
        userId,
        type: type || 'DEBIT',
        amount,
        merchant,
        category: category || 'Other',
        city: city || 'Mumbai',
        country: country || 'IN',
        isFraud: isFraud || false,
        description: `Payment to ${merchant}`
      }
    });
    res.json({ transaction });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

// DELETE /api/admin/transactions/:id - Delete transaction
router.delete('/transactions/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.transaction.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

// ============================================
// ALERTS
// ============================================

// GET /api/admin/alerts - List all alerts (admin view)
router.get('/alerts', requireAdmin, async (req, res) => {
  try {
    const { userId, limit = '50' } = req.query;
    const where = userId ? { userId: userId as string } : {};
    
    const alerts = await prisma.alert.findMany({
      where,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, name: true } }
      }
    });
    res.json({ alerts, total: alerts.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

// POST /api/admin/alerts - Create alert manually
router.post('/alerts', requireAdmin, async (req, res) => {
  try {
    const { userId, type, title, message, severity } = req.body;
    const alert = await prisma.alert.create({
      data: {
        userId,
        type: type || 'FRAUD_DETECTED',
        title: title || 'Suspicious Activity Detected',
        message: message || 'A suspicious transaction was flagged.',
        severity: severity || 'HIGH'
      }
    });
    res.json({ alert });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create alert' });
  }
});

// DELETE /api/admin/alerts/:id - Delete alert
router.delete('/alerts/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.alert.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete alert' });
  }
});

// ============================================
// BULK OPERATIONS
// ============================================

// DELETE /api/admin/cleanup - Clean all test data
router.delete('/cleanup', requireAdmin, async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (userId) {
      // Clean specific user's data
      const alertsDeleted = await prisma.alert.deleteMany({ where: { userId } });
      const txDeleted = await prisma.transaction.deleteMany({ where: { userId } });
      res.json({ 
        success: true, 
        deleted: { alerts: alertsDeleted.count, transactions: txDeleted.count }
      });
    } else {
      // Clean ALL alerts and transactions (dangerous!)
      const alertsDeleted = await prisma.alert.deleteMany();
      const txDeleted = await prisma.transaction.deleteMany();
      res.json({ 
        success: true, 
        deleted: { alerts: alertsDeleted.count, transactions: txDeleted.count }
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to cleanup data' });
  }
});

// POST /api/admin/seed/:userId - Manual seed for specific user
router.post('/seed/:userId', requireAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { transactions } = req.body;
    
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const created = [];
    for (const tx of transactions || []) {
      const transaction = await prisma.transaction.create({
        data: {
          userId,
          type: tx.type || 'DEBIT',
          amount: tx.amount,
          merchant: tx.merchant,
          category: tx.category || 'Other',
          city: tx.city || 'Mumbai',
          country: tx.country || 'IN',
          isFraud: tx.isFraud || false,
          description: `Payment to ${tx.merchant}`
        }
      });
      created.push(transaction);
    }

    res.json({ success: true, created: created.length, transactions: created });
  } catch (error) {
    res.status(500).json({ error: 'Failed to seed data' });
  }
});

export default router;

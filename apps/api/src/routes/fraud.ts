import express from 'express'
import { PrismaClient } from '@prisma/client'
import axios from 'axios'

const router = express.Router()
const prisma = new PrismaClient()
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000'

// --- Types ---

interface FraudCheckRequest {
  userId: string
  amount: number
  merchant: string
  category: string
  type: string
  timestamp?: string
}

// --- Middlewares ---

// --- Endpoints ---

// Mock Location Data
const LOCATIONS = [
  { city: 'New York', country: 'US', lat: 40.7128, lon: -74.0060 },
  { city: 'London', country: 'UK', lat: 51.5074, lon: -0.1278 },
  { city: 'Tokyo', country: 'JP', lat: 35.6762, lon: 139.6503 },
  { city: 'Mumbai', country: 'IN', lat: 19.0760, lon: 72.8777 },
  { city: 'Singapore', country: 'SG', lat: 1.3521, lon: 103.8198 },
  { city: 'Sydney', country: 'AU', lat: -33.8688, lon: 151.2093 },
  { city: 'Berlin', country: 'DE', lat: 52.5200, lon: 13.4050 },
  { city: 'Toronto', country: 'CA', lat: 43.6510, lon: -79.3470 },
  { city: 'Paris', country: 'FR', lat: 48.8566, lon: 2.3522 },
  { city: 'Dubai', country: 'AE', lat: 25.2048, lon: 55.2708 }
]

// 1. Core Fraud Check (Hybrid Engine)
router.post('/check', async (req, res) => {
  try {
    const { userId, amount, merchant, category, type, timestamp } = req.body as FraudCheckRequest

    // Simulate Location (Randomly pick one)
    const loc = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)]
    
    // Step 1: Fetch User Rules
    const rules = await prisma.fraudRule.findMany({
      where: { userId, isActive: true }
    })

    // Step 2: Apply BLOCK Rules (Pre-ML)
    // Step 2: Apply BLOCK Rules (Pre-ML) & Evaluate Smart Rules
    for (const rule of rules) {
      if (rule.isActive) {
        const condition = rule.condition as any
        let match = false

        // --- Standard Checks ---
        if (condition.field === 'amount') {
          if (condition.operator === 'gt' && amount > condition.value) match = true
          if (condition.operator === 'lt' && amount < condition.value) match = true
        }
        if (condition.field === 'category' && condition.operator === 'eq' && category === condition.value) match = true
        if (condition.field === 'merchant' && condition.operator === 'contains' && merchant.includes(condition.value)) match = true

        // --- SMART CHECKS (New) ---
        
        // 1. Velocity Check (Count txns in last hour)
        if (condition.field === 'velocity') {
           const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
           const count = await prisma.transaction.count({
             where: {
               userId,
               timestamp: { gte: oneHourAgo }
             }
           })
           // condition.value is the limit (e.g., 5)
           if (count > condition.value) match = true
        }

        // 2. New Merchant Check
        if (condition.field === 'isNewMerchant') {
          const previousTx = await prisma.transaction.findFirst({
            where: {
              userId,
              merchant: merchant,
              // If checking against a real pending tx, exclude it? 
              // For now, simple check: have we seen this merchant before?
            }
          })
          // If NO previous transaction exists, it is a new merchant
          if (!previousTx) match = true
        }

        if (match) {
          const isBlock = rule.action === 'BLOCK'
          
          if (isBlock) {
             return res.json({
              isFraud: true,
              riskLevel: 'CRITICAL',
              score: 1.0,
              reason: `Blocked by Smart Rule: ${rule.name}`,
              action: 'BLOCK'
            })
          }
        }
      }
    }

    // Step 3: Call ML Service
    let mlResult
    try {
      const mlResponse = await axios.post(`${ML_SERVICE_URL}/api/fraud/score`, {
        amount,
        merchant,
        category,
        type: type || 'DEBIT',
        timestamp: timestamp || new Date().toISOString()
      })
      mlResult = mlResponse.data
    } catch (err) {
      console.error('ML Service Error:', err)
      // Fallback if ML is down
      mlResult = { fraud_score: 0, is_fraud: false, risk_level: 'LOW', reasons: ['ML Service Unavailable'] }
    }

    // Step 4: Apply FLAG Rules (Post-ML Override)
    let finalScore = mlResult.fraud_score
    let finalRisk = mlResult.risk_level
    let finalReasons = mlResult.reasons || []

    for (const rule of rules) {
      if (rule.isActive && rule.action === 'FLAG') {
        const condition = rule.condition as any
        let match = false
        
        // Re-run checks for FLAG rules (Code duplication for simplicity, ideally refactor)
        if (condition.field === 'amount' && condition.operator === 'gt' && amount > condition.value) match = true
        if (condition.field === 'velocity') {
           const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
           const count = await prisma.transaction.count({ where: { userId, timestamp: { gte: oneHourAgo } } })
           if (count > condition.value) match = true
        }
         if (condition.field === 'isNewMerchant') {
          const previousTx = await prisma.transaction.findFirst({ where: { userId, merchant } })
          if (!previousTx) match = true
        }
        
        if (match) {
          finalRisk = 'HIGH'
          finalReasons.push(`Flagged by Smart Rule: ${rule.name}`)
          if (finalScore < 0.7) finalScore = 0.7
        }
      }
    }

    // Step 5: Persist Transaction (Required for Map & Velocity)
    await prisma.transaction.create({
      data: {
        userId,
        amount,
        merchant,
        category,
        type: type as any || 'DEBIT',
        isFraud: mlResult.is_fraud || finalRisk === 'HIGH' || finalRisk === 'CRITICAL',
        riskLevel: finalRisk,
        fraudScore: finalScore,
        fraudReason: finalReasons.join(', '),
        // Location Data (Persisting the simulated location)
        city: loc.city,
        country: loc.country,
        latitude: loc.lat,
        longitude: loc.lon
      }
    })

    res.json({
      isFraud: mlResult.is_fraud || finalRisk === 'HIGH' || finalRisk === 'CRITICAL',
      riskLevel: finalRisk,
      score: finalScore,
      reasons: finalReasons,
      action: finalRisk === 'CRITICAL' ? 'BLOCK' : 'ALLOW',
      location: loc
    })
    
  } catch (error) {
    console.error('Fraud Check Error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// 2. Manage Rules (unchanged)
router.get('/rules/:userId', async (req, res) => {
  try {
    const rules = await prisma.fraudRule.findMany({
      where: { userId: req.params.userId }
    })
    res.json(rules)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch rules' })
  }
})

router.post('/rules', async (req, res) => {
  try {
    const { userId, name, condition, action } = req.body
    
    // Check if rule with same name already exists (for Toggles)
    const existing = await prisma.fraudRule.findFirst({
        where: { userId, name }
    })
    
    if (existing) {
        // Update if exists
        const updated = await prisma.fraudRule.update({
            where: { id: existing.id },
            data: { condition, action, isActive: true }
        })
        return res.json(updated)
    }

    const rule = await prisma.fraudRule.create({
      data: { userId, name, condition, action, isActive: true }
    })
    res.json(rule)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create rule' })
  }
})

router.delete('/rules/:id', async (req, res) => {
  try {
    await prisma.fraudRule.delete({ where: { id: req.params.id } })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete rule' })
  }
})
// New Endpoint: Delete by Name (for Toggles)
router.delete('/rules/name/:userId/:name', async (req,res) => {
    try {
        await prisma.fraudRule.deleteMany({
            where: { userId: req.params.userId, name: req.params.name }
        })
        res.json({ success: true })
    } catch (e) {
        res.status(500).json({ error: 'Failed to delete rule' })    
    }
})

export default router

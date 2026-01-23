import express from 'express'
import { PrismaClient, Prisma, Severity } from '@prisma/client'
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

// Seed Data Endpoint
router.post('/seed', async (req, res) => {
    try {
        const { email } = req.body; 

        // 1. TOTAL WIPE: Delete ALL alerts to ensure no "bad data", "old suspects", or "self-fraud" remains.
        // This answers the user's request to remove "dheeraxgamerz" and "suspect_859" definitively.
        await prisma.alert.deleteMany({});

        // 2. Create Realistic "Suspects"
        // The user specifically asked for "arjun@visnova.com" and realistic emails
        const suspectProfiles = [
            { email: 'arjun@visnova.com', name: 'Arjun Sharma' },
            { email: 'rahul.verma@fintech.io', name: 'Rahul Verma' },
            { email: 'sarah.jenkins@corp_global.net', name: 'Sarah Jenkins' },
            { email: 'crypto_king99@gmail.com', name: 'Vikram Singh' },
            { email: 'bot_net_admin@darkweb.ru', name: 'Unknown Actor' }
        ];

        const suspects = [];
        for (const profile of suspectProfiles) {
            let user = await prisma.user.findUnique({ where: { email: profile.email } });
            if (!user) {
                user = await prisma.user.create({
                    data: {
                        email: profile.email,
                        name: profile.name,
                        role: 'USER',
                        avatarUrl: `https://i.pravatar.cc/150?u=${profile.email}`
                    }
                });
            }
            suspects.push(user);
        }

        // 2. Clear previous fraud data (Optional: maybe clear all fraud data for a fresh demo?)
        // await prisma.alert.deleteMany({ where: { type: 'FRAUD_DETECTED' } }); 
        
        // 3. Generate Mock Data Helpers
        const merchants = ['Uber', 'Amazon', 'Apple Store', 'Steam', 'Starbucks', 'Netflix', 'Airbnb', 'Crypto.com', 'Binance'];
        const getRandom = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];
        
        // Velocity Generator
        const generateVelocity = () => ({
            hourly: { count: Math.floor(Math.random() * 15) + 5, amount: Math.floor(Math.random() * 5000) + 1000, distinctMerchants: Math.floor(Math.random() * 4) + 1 },
            daily: { count: Math.floor(Math.random() * 50) + 20, amount: Math.floor(Math.random() * 20000) + 5000, distinctMerchants: Math.floor(Math.random() * 10) + 3 },
            weekly: { count: Math.floor(Math.random() * 200) + 50, amount: Math.floor(Math.random() * 100000) + 20000, distinctMerchants: Math.floor(Math.random() * 20) + 5 },
            trend: Array.from({ length: 20 }, () => Math.floor(Math.random() * 100))
        });

        // Network Graph Generator
        const generateNetwork = () => {
             const nodeCount = Math.floor(Math.random() * 5) + 3;
             return {
                 nodes: [
                     { id: 'root', type: 'user', label: 'User' },
                     ...Array.from({ length: nodeCount }).map((_, i) => ({
                         id: `n-${i}`,
                         type: ['device', 'ip', 'card', 'shipping'][Math.floor(Math.random() * 4)],
                         get label() {
                            switch(this.type) {
                                case 'device': return ['iPhone 13', 'Samsung S21', 'MacBook Pro', 'Windows PC'][Math.floor(Math.random() * 4)];
                                case 'ip': return `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
                                case 'card': return `**** ${Math.floor(Math.random() * 9000) + 1000}`;
                                case 'shipping': return 'Shipping Addr';
                                default: return 'Unknown Entity';
                            }
                         },
                         risk: Math.random() > 0.6
                     }))
                 ],
                 links: Array.from({ length: nodeCount }).map((_, i) => ({
                     source: 'root',
                     target: `n-${i}`,
                     strength: Math.random()
                 }))
             };
         };

        // 4. Create Alerts (High Risk) for Random Suspects
        const alertsToCreate = Array.from({ length: 20 }).map(() => {
            const predefinedUser = getRandom(suspects);
            const riskScore = Math.floor(Math.random() * 50) + 50; // 50-99
            const amount = Math.floor(Math.random() * 10000) + 500;
            const merchant = getRandom(merchants);
            
            return {
                userId: predefinedUser.id, // Assign to random suspect
                type: 'FRAUD_DETECTED' as const,
                title: `Suspicious activity at ${merchant}`,
                message: `High risk transaction of ₹${amount} detected.`,
                severity: riskScore > 85 ? Severity.CRITICAL : Severity.HIGH,
                riskScore,
                amount: new Prisma.Decimal(amount),
                merchant,
                metadata: {
                    velocityMatrix: generateVelocity(),
                    networkGraph: generateNetwork(),
                    velocity: Array.from({ length: 12 }, () => Math.floor(Math.random() * 10)) 
                }
            };
        });

        for (const data of alertsToCreate) {
             const tx = await prisma.transaction.create({
                 data: {
                     userId: data.userId,
                     amount: data.amount,
                     type: 'DEBIT',
                     category: 'Shopping',
                     merchant: data.merchant,
                     isFraud: true,
                     riskLevel: data.severity,
                     fraudScore: data.riskScore / 100,
                     fraudReason: 'Simulated Fraud Pattern',
                     city: ['Mumbai', 'Delhi', 'Bangalore', 'New York'][Math.floor(Math.random() * 4)], 
                     country: 'IN' 
                 }
             });

             const { userId: uid, ...alertData } = data;
             await prisma.alert.create({
                 data: {
                     ...alertData,
                     user: { connect: { id: uid } },
                     transaction: { connect: { id: tx.id } }
                 }
             });
        }

        res.json({ success: true, message: `Seeded ${alertsToCreate.length} alerts across ${suspects.length} random suspects.` });
    } catch (e) {
        console.error("Seed Error", e);
        res.status(500).json({ error: 'Failed to seed data' });
    }
});


export default router

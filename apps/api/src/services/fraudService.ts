import prisma from '../lib/prisma'

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000'

export interface FraudCheckResult {
  isFraud: boolean
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  score: number
  reasons: string[]
  action: 'BLOCK' | 'ALLOW' | 'FLAG'
}

export const fraudService = {
  /**
   * Check a transaction for fraud using Rules, Velocity Checks, and ML.
   */
  checkFraud: async (
    userId: string,
    amount: number,
    merchant: string,
    category: string,
    type: string,
    timestamp: string = new Date().toISOString()
  ): Promise<FraudCheckResult> => {
    const reasons: string[] = []
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW'
    let score = 0
    let action: 'BLOCK' | 'ALLOW' | 'FLAG' = 'ALLOW'

    // 1. Fetch User Rules
    const rules = await prisma.fraudRule.findMany({
      where: { userId, isActive: true }
    })
    
    // System Default Rules (if no specific rules exist, or just always run them as "Baseline")
    // We can interpret this as "Global Policy"
    const globalRules = [
        // Flag very high amounts automatically
        { name: 'Global High Value', condition: { field: 'amount', operator: 'gt', value: 1000000 }, action: 'FLAG' },
        // Flag suspicious merchants keywords
        { name: 'Global Suspicious Merchant', condition: { field: 'merchant', operator: 'contains', value: 'Suspicious' }, action: 'FLAG' }
    ]

    // Combined rules (User rules take precedence in logic usually, but here we just aggregate)
    // Actually, let's process User BLOCK rules first.
    
    // --- STEP 1: BLOCK RULES (User) ---
    for (const rule of rules) {
      if (rule.action === 'BLOCK' && await evaluateRule(rule, userId, amount, merchant, category, timestamp)) {
         return {
             isFraud: true,
             riskLevel: 'CRITICAL',
             score: 1.0,
             reasons: [`Blocked by Rule: ${rule.name}`],
             action: 'BLOCK'
         }
      }
    }

    // --- STEP 2: ML SERVICE ---
    
    interface MLServiceResponse {
      fraud_score?: number
      is_fraud?: boolean
      risk_level?: string
      reasons?: string[]
    }

    let mlResult: MLServiceResponse
    try {
      const mlResponse = await fetch(`${ML_SERVICE_URL}/api/fraud/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          merchant,
          category,
          type,
          timestamp
        })
      })
      
      if (!mlResponse.ok) {
        throw new Error(`ML Service returned ${mlResponse.status}`)
      }
      
      mlResult = (await mlResponse.json()) as MLServiceResponse
    } catch (err) {
      console.error('ML Service Error:', err)
      // Default fallback
      mlResult = { fraud_score: 0, is_fraud: false, risk_level: 'LOW', reasons: [] }
    }

    score = mlResult.fraud_score || 0
    if (mlResult.is_fraud) {
        riskLevel = 'HIGH'
        reasons.push('AI Detected Suspicious Pattern')
        if (mlResult.reasons) reasons.push(...mlResult.reasons)
    }

    // --- STEP 3: FLAG RULES (User + Global) ---
    // User Rules
    for (const rule of rules) {
        if (rule.action === 'FLAG' && await evaluateRule(rule, userId, amount, merchant, category, timestamp)) {
            if ((riskLevel as string) !== 'CRITICAL') riskLevel = 'HIGH'
            reasons.push(`Flagged by Rule: ${rule.name}`)
            score = Math.max(score, 0.8) // Ensure score reflects flag
        }
    }

    // Global Rules (Apply only if not blocked yet)
    // This ensures "56M" or "Suspicious Vendor" gets caught even without user setup
    for (const rule of globalRules) {
         if (await evaluateRule(rule as any, userId, amount, merchant, category, timestamp)) {
            if ((riskLevel as string) !== 'CRITICAL') riskLevel = 'HIGH'
            reasons.push(`System Alert: ${rule.name}`)
            score = Math.max(score, 0.75)
         }
    }

    // Final Decision
    // We cast riskLevel to string for comparison to avoid TS strict overlap errors if it thinks it's only one enum
    const currentRisk = riskLevel as string
    const isFraud = currentRisk === 'HIGH' || currentRisk === 'CRITICAL' || score > 0.7

    return {
        isFraud,
        riskLevel,
        score,
        reasons,
        action: isFraud ? 'FLAG' : 'ALLOW' // Block is returned early
    }
  }
}

// Helper to evaluate a single rule
async function evaluateRule(rule: any, userId: string, amount: number, merchant: string, category: string, timestamp: string): Promise<boolean> {
    const condition = rule.condition
    
    // Standard Fields
    if (condition.field === 'amount') {
        if (condition.operator === 'gt' && amount > condition.value) return true
        if (condition.operator === 'lt' && amount < condition.value) return true
    }
    if (condition.field === 'merchant') {
        if (condition.operator === 'contains' && merchant.toLowerCase().includes(condition.value.toLowerCase())) return true
        if (condition.operator === 'eq' && merchant === condition.value) return true
    }
    if (condition.field === 'category') {
        if (condition.operator === 'eq' && category === condition.value) return true
    }

    // Smart Checks (Async)
    if (condition.field === 'velocity') {
        // e.g., > 5 tx in last hour
        const oneHourAgo = new Date(new Date(timestamp).getTime() - 60 * 60 * 1000)
        const count = await prisma.transaction.count({
            where: {
                userId,
                timestamp: { gte: oneHourAgo }
            }
        })
        if (count > condition.value) return true
    }

    if (condition.field === 'isNewMerchant') {
        const previousTx = await prisma.transaction.findFirst({
            where: {
                userId,
                merchant: { equals: merchant, mode: 'insensitive' }
            }
        })
        if (!previousTx) return true
    }

    return false
}

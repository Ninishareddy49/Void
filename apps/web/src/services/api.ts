/**
 * API Service - Connects frontend to backend & ML services
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'
const ML_BASE = import.meta.env.VITE_ML_URL || 'http://localhost:8000'

// ============================================
// TYPES
// ============================================

export interface Transaction {
  id: string
  user_id: string
  amount: number
  type: 'CREDIT' | 'DEBIT' | 'SUBSCRIPTION'
  category: string
  merchant: string
  description?: string
  timestamp: string
  day_of_week: number
  hour_of_day: number
  is_fraud: boolean
  fraud_score: number
  fraud_reasons?: string[]
  is_recurring?: boolean
}

export interface UserProfile {
  id: string
  name: string
  email: string
  income_level: string
  spending_profile: string
  monthly_income: number
  preferred_categories: string[]
  risk_tolerance: number
}

export interface GeneratorConfig {
  user_id?: string
  days?: number
  transactions_per_day?: number
  fraud_rate?: number
  include_income?: boolean
  include_subscriptions?: boolean
  volatility?: number
  spending_profile?: 'frugal' | 'moderate' | 'lavish' | 'irregular'
  income_level?: 'low' | 'medium' | 'high' | 'very_high'
  stress_scenario?: boolean
}

export interface GeneratorResponse {
  transactions: Transaction[]
  stats: Record<string, unknown>
  user_profile: UserProfile
}

export interface TransactionStats {
  totalBalance: number
  monthlyIncome: number
  monthlyExpenses: number
  netCashFlow: number
  transactionCount: number
  fraudAlertsCount: number
  riskLevel: string
  incomeChange: number
  expenseChange: number
  categoryBreakdown: Record<string, number>
  dailySpending: Array<{ date: string; amount: number; dayOfWeek: number }>
}

export interface FraudPrediction {
  transaction_id: string
  is_fraud: boolean
  fraud_score: number
  risk_level: string
  explanation: string
  contributing_factors: Array<{ factor: string; description: string; impact: number }>
}

export interface CreditScoreResult {
  user_id: string
  score: number
  risk_tier: string
  explanation: string
  factors: Array<{ name: string; status: string; impact: string; description: string }>
  recommendations: string[]
}

// ============================================
// API FUNCTIONS
// ============================================

class ApiService {
  // -----------------------------------------
  // TRANSACTIONS
  // -----------------------------------------
  
  async getTransactions(userId?: string, limit = 20, offset = 0): Promise<{ transactions: Transaction[]; total: number }> {
    try {
      const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })
      if (userId) params.append('userId', userId)
      
      const response = await fetch(`${API_BASE}/api/transactions?${params}`)
      if (!response.ok) throw new Error('Failed to fetch transactions')
      return response.json()
    } catch (error) {
      console.error('getTransactions error:', error)
      throw error
    }
  }
  
  async getTransactionStats(userId?: string, days = 30): Promise<TransactionStats> {
    try {
      const params = new URLSearchParams({ days: String(days) })
      if (userId) params.append('userId', userId)
      
      const response = await fetch(`${API_BASE}/api/transactions/stats?${params}`)
      if (!response.ok) throw new Error('Failed to fetch stats')
      const data = await response.json()
      return data.stats
    } catch (error) {
      console.error('getTransactionStats error:', error)
      throw error
    }
  }
  
  // -----------------------------------------
  // ML SERVICE - GENERATOR
  // -----------------------------------------
  
  async generateTransactions(config: GeneratorConfig = {}): Promise<GeneratorResponse> {
    try {
      const response = await fetch(`${ML_BASE}/api/generator/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: config.user_id || crypto.randomUUID(),
          days: config.days || 30,
          transactions_per_day: config.transactions_per_day || 5,
          fraud_rate: config.fraud_rate || 0.03,
          include_income: config.include_income ?? true,
          include_subscriptions: config.include_subscriptions ?? true,
          volatility: config.volatility || 0.3,
          spending_profile: config.spending_profile || 'moderate',
          income_level: config.income_level || 'medium',
          stress_scenario: config.stress_scenario || false
        })
      })
      
      if (!response.ok) throw new Error('Failed to generate transactions')
      return response.json()
    } catch (error) {
      console.error('generateTransactions error:', error)
      throw error
    }
  }
  
  async getCategories(): Promise<{ categories: string[]; details: Record<string, unknown> }> {
    try {
      const response = await fetch(`${ML_BASE}/api/generator/categories`)
      if (!response.ok) throw new Error('Failed to fetch categories')
      return response.json()
    } catch (error) {
      console.error('getCategories error:', error)
      throw error
    }
  }
  
  async getProfileOptions(): Promise<{ spending_profiles: string[]; income_levels: string[]; descriptions: Record<string, unknown> }> {
    try {
      const response = await fetch(`${ML_BASE}/api/generator/profiles`)
      if (!response.ok) throw new Error('Failed to fetch profiles')
      return response.json()
    } catch (error) {
      console.error('getProfileOptions error:', error)
      throw error
    }
  }
  
  // -----------------------------------------
  // ML SERVICE - FRAUD DETECTION
  // -----------------------------------------
  
  async analyzeFraud(transactions: Transaction[]): Promise<{ predictions: FraudPrediction[]; summary: Record<string, unknown> }> {
    try {
      const response = await fetch(`${ML_BASE}/api/fraud/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transactions.map(t => ({
          id: t.id,
          amount: t.amount,
          type: t.type,
          category: t.category,
          merchant: t.merchant,
          timestamp: t.timestamp,
          user_id: t.user_id
        })))
      })
      
      if (!response.ok) throw new Error('Failed to analyze fraud')
      return response.json()
    } catch (error) {
      console.error('analyzeFraud error:', error)
      throw error
    }
  }
  
  async getFraudStats(): Promise<Record<string, number>> {
    try {
      const response = await fetch(`${ML_BASE}/api/fraud/stats`)
      if (!response.ok) throw new Error('Failed to fetch fraud stats')
      return response.json()
    } catch (error) {
      console.error('getFraudStats error:', error)
      throw error
    }
  }
  
  // -----------------------------------------
  // ML SERVICE - CREDIT SCORING
  // -----------------------------------------
  
  async calculateCreditScore(profile: {
    user_id: string
    monthly_income: number
    monthly_expenses: number
    total_transactions?: number
    fraud_incidents?: number
    account_age_months?: number
    subscription_count?: number
    subscription_total?: number
  }): Promise<CreditScoreResult> {
    try {
      const response = await fetch(`${ML_BASE}/api/credit/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      })
      
      if (!response.ok) throw new Error('Failed to calculate credit score')
      return response.json()
    } catch (error) {
      console.error('calculateCreditScore error:', error)
      throw error
    }
  }
  
  async getCreditTiers(): Promise<{ tiers: Array<{ name: string; range: string; description: string }> }> {
    try {
      const response = await fetch(`${ML_BASE}/api/credit/tiers`)
      if (!response.ok) throw new Error('Failed to fetch credit tiers')
      return response.json()
    } catch (error) {
      console.error('getCreditTiers error:', error)
      throw error
    }
  }
  
  // -----------------------------------------
  // HEALTH CHECKS
  // -----------------------------------------
  
  async checkApiHealth(): Promise<{ status: string; service: string }> {
    const response = await fetch(`${API_BASE}/health`)
    return response.json()
  }
  
  async checkMlHealth(): Promise<{ status: string; service: string; models: Record<string, string> }> {
    const response = await fetch(`${ML_BASE}/health`)
    return response.json()
  }
}

export const api = new ApiService()
export default api

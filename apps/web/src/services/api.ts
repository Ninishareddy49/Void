/**
 * API Service - Connects frontend to backend & ML services
 */

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'
export const ML_BASE = import.meta.env.VITE_ML_URL || 'http://localhost:8000'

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
  userId: string
  score: number
  riskTier: string
  explanation: string
  factors: Array<{ name: string; status: string; impact: string; description: string }>
  recommendations: string[]
}

export interface AuthResponse {
  token: string
  user: {
    id: string
    name: string
    email: string
    role: string
  }
}

// ============================================
// API FUNCTIONS
// ============================================

class ApiService {
  private token: string | null = localStorage.getItem('auth_token')

  setToken(token: string | null) {
    this.token = token
    if (token) localStorage.setItem('auth_token', token)
    else localStorage.removeItem('auth_token')
  }

  private getHeaders() {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`
    return headers
  }

  // -----------------------------------------
  // AUTH
  // -----------------------------------------

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error || 'Login failed')
    }
    const data = await response.json()
    this.setToken(data.token)
    return data
  }

  async register(email: string, password: string, name: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    })
    if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error || 'Registration failed')
    }
    const data = await response.json()
    this.setToken(data.token)
    return data
  }

  async getMe(): Promise<AuthResponse['user']> {
    if (!this.token) throw new Error('No token')
    const response = await fetch(`${API_BASE}/api/auth/me`, {
      headers: this.getHeaders() // Should include token
    })
    if (!response.ok) throw new Error('Failed to fetch user')
    const data = await response.json()
    return data.user
  }

  async logout() {
    this.setToken(null)
  }

  // -----------------------------------------
  // TRANSACTIONS
  // -----------------------------------------
  
  async getTransactions(userId?: string, limit = 20, offset = 0): Promise<{ transactions: Transaction[]; total: number }> {
    try {
      const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })
      if (userId) params.append('userId', userId)
      
      const response = await fetch(`${API_BASE}/api/transactions?${params}`, {
        headers: this.getHeaders()
      })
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
      
      const response = await fetch(`${API_BASE}/api/transactions/stats?${params}`, {
        headers: this.getHeaders()
      })
      if (!response.ok) throw new Error('Failed to fetch stats')
      const data = await response.json()
      return data.stats
    } catch (error) {
      // Return mock stats if needed, or rethrow
      console.error('getTransactionStats error:', error)
      throw error
    }
  }

  async createTransaction(data: Partial<Transaction>): Promise<any> {
    const response = await fetch(`${API_BASE}/api/transactions`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to create transaction')
    return response.json()
  }
  
  // -----------------------------------------
  // ML SERVICE - GENERATOR
  // -----------------------------------------
  
  async generateTransactions(config: GeneratorConfig = {}): Promise<GeneratorResponse> {
    try {
      // Call BACKEND (which calls ML Service and saves to DB)
      // Map config keys to what backend expects if different
      const response = await fetch(`${API_BASE}/api/transactions/generate`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
           userId: config.user_id, // Backend expects userId
           days: config.days,
           transactionsPerDay: config.transactions_per_day,
           fraudRate: config.fraud_rate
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
      // Use fallback list
      return { categories: ['Food', 'Shopping', 'Travel', 'Utilities', 'Entertainment', 'Health', 'Education', 'Uncategorized'], details: {} }
    }
  }
  
  async getProfileOptions(): Promise<{ spending_profiles: string[]; income_levels: string[]; descriptions: Record<string, unknown> }> {
    try {
      const response = await fetch(`${ML_BASE}/api/generator/profiles`)
      if (!response.ok) throw new Error('Failed to fetch profiles')
      return response.json()
    } catch (error) {
      console.error('getProfileOptions error:', error)
      return { spending_profiles: ['frugal', 'moderate', 'lavish'], income_levels: ['low', 'medium', 'high'], descriptions: {} }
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
      return {}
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

  // Orchestrated Backend Calls
  async getCreditScore(userId: string): Promise<CreditScoreResult> {
    try {
      const response = await fetch(`${API_BASE}/api/credit-score?userId=${userId}`, {
        headers: this.getHeaders()
      })
      if (!response.ok) throw new Error('Failed to fetch credit score')
      return response.json()
    } catch (error) {
      console.error('getCreditScore error:', error)
      throw error
    }
  }

  async refreshCreditScore(userId: string): Promise<CreditScoreResult> {
    try {
      const response = await fetch(`${API_BASE}/api/credit-score/calculate`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ userId })
      })
      if (!response.ok) throw new Error('Failed to refresh credit score')
      return response.json()
    } catch (error) {
      console.error('refreshCreditScore error:', error)
      throw error
    }
  }

  async getCreditHistory(userId: string): Promise<Array<{ score: number; calculatedAt: string; riskTier: string }>> {
    try {
      const response = await fetch(`${API_BASE}/api/credit-score/history?userId=${userId}`, {
        headers: this.getHeaders()
      })
      if (!response.ok) throw new Error('Failed to fetch credit history')
      return response.json()
    } catch (error) {
      console.error('getCreditHistory error:', error)
      return []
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
  // FRAUD RULES
  // -----------------------------------------

  async getFraudRules(userId: string): Promise<any[]> {
    const response = await fetch(`${API_BASE}/api/fraud/rules/${userId}`, {
      headers: this.getHeaders()
    })
    if (!response.ok) throw new Error('Failed to fetch rules')
    return response.json()
  }

  async createFraudRule(rule: any): Promise<any> {
    const response = await fetch(`${API_BASE}/api/fraud/rules`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(rule)
    })
    if (!response.ok) throw new Error('Failed to create rule')
    return response.json()
  }

  async deleteFraudRule(ruleId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/fraud/rules/${ruleId}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    })
    if (!response.ok) throw new Error('Failed to delete rule')
  }

  async deleteFraudRuleByName(userId: string, name: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/fraud/rules/name/${userId}/${name}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    })
    if (!response.ok) throw new Error('Failed to delete rule')
  }

  // -----------------------------------------
  // SUBSCRIPTIONS
  // -----------------------------------------

  async getSubscriptions(userId: string): Promise<any> {
    const response = await fetch(`${API_BASE}/api/subscriptions?userId=${userId}`, {
      headers: this.getHeaders()
    })
    if (!response.ok) throw new Error('Failed to fetch subscriptions')
    return response.json()
  }

  async createSubscription(data: any): Promise<any> {
    const response = await fetch(`${API_BASE}/api/subscriptions`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to create subscription')
    return response.json()
  }

  async updateSubscription(id: string, data: any): Promise<any> {
    const response = await fetch(`${API_BASE}/api/subscriptions/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to update subscription')
    return response.json()
  }

  async deleteSubscription(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/subscriptions/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    })
    if (!response.ok) throw new Error('Failed to delete subscription')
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

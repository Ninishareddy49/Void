/**
 * useTransactions - Hook for managing transaction data
 */
import { useState, useCallback } from 'react'
import { api } from '../services/api'
import type { Transaction, GeneratorConfig, GeneratorResponse, TransactionStats } from '../services/api'

interface UseTransactionsState {
  transactions: Transaction[]
  stats: TransactionStats | null
  userProfile: GeneratorResponse['user_profile'] | null
  isLoading: boolean
  error: string | null
}

export function useTransactions() {
  const [state, setState] = useState<UseTransactionsState>({
    transactions: [],
    stats: null,
    userProfile: null,
    isLoading: false,
    error: null
  })
  
  const generateTransactions = useCallback(async (config: GeneratorConfig = {}) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))
    
    try {
      const result = await api.generateTransactions(config)
      
      setState({
        transactions: result.transactions,
        stats: null, // Will be calculated from transactions
        userProfile: result.user_profile,
        isLoading: false,
        error: null
      })
      
      return result
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate transactions'
      setState(prev => ({ ...prev, isLoading: false, error: message }))
      throw error
    }
  }, [])
  
  const fetchStats = useCallback(async (userId?: string, days = 30) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))
    
    try {
      const stats = await api.getTransactionStats(userId, days)
      setState(prev => ({ ...prev, stats, isLoading: false }))
      return stats
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch stats'
      setState(prev => ({ ...prev, isLoading: false, error: message }))
      throw error
    }
  }, [])
  
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }))
  }, [])
  
  return {
    ...state,
    generateTransactions,
    fetchStats,
    clearError
  }
}

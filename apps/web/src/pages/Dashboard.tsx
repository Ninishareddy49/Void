import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'
import { 
  TrendingUp, 
  TrendingDown, 
  RefreshCw,
  Loader2,
  AlertTriangle,
  Sparkles,
  Shield,
  Zap,
  Receipt,
  BarChart3,
  LineChart,
  AreaChart as AreaChartIcon,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { api, type Transaction } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  LineChart as RechartsLineChart,
  Line,
  ReferenceLine
} from 'recharts'

// Format currency
const formatINR = (amount: number): string => {
  if (Math.abs(amount) >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
  if (Math.abs(amount) >= 1000) return `₹${(amount / 1000).toFixed(1)}K`
  return `₹${amount.toFixed(0)}`
}

const formatINRFull = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}

const chamferMd = { clipPath: 'polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 14px), 0 14px)' }
const chamferSm = { clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)' }

const CATEGORY_COLORS = ['#0096FF', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e', '#06b6d4']

// API response uses camelCase (from Prisma), we convert to snake_case for internal use
interface ApiTransaction {
  id: string
  userId: string
  amount: number
  type: string
  category: string | null
  merchant: string | null
  timestamp: string
  isFraud: boolean
  fraudScore: number
}

export function Dashboard() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month')
  const [chartType, setChartType] = useState<'bar' | 'line' | 'area'>('bar')

  // Filter transactions by time range
  const filteredTransactions = useMemo(() => {
    const now = new Date()
    const cutoff = new Date()
    if (timeRange === 'week') cutoff.setDate(now.getDate() - 7)
    else if (timeRange === 'month') cutoff.setDate(now.getDate() - 30)
    else cutoff.setFullYear(now.getFullYear() - 1)
    return allTransactions.filter(t => new Date(t.timestamp) >= cutoff)
  }, [allTransactions, timeRange])

  // Stats - FIXED: No hardcoded starting balance
  const stats = useMemo(() => {
    if (filteredTransactions.length === 0) return null
    
    const income = filteredTransactions.filter(t => t.type === 'CREDIT')
    const expenses = filteredTransactions.filter(t => t.type === 'DEBIT' || t.type === 'SUBSCRIPTION')
    
    const totalIncome = income.reduce((sum, t) => sum + Math.abs(t.amount), 0)
    const totalExpenses = expenses.reduce((sum, t) => sum + Math.abs(t.amount), 0)
    const netCashFlow = totalIncome - totalExpenses
    
    const categoryBreakdown: Record<string, number> = {}
    expenses.forEach(t => {
      const cat = t.category || 'Other'
      categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + Math.abs(t.amount)
    })
    
    const fraudCount = filteredTransactions.filter(t => t.is_fraud).length
    const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365
    
    // Calculate balance as: Total Income - Total Expenses (realistic, no hardcoded base)
    // This represents actual savings/debt from transactions
    const currentBalance = netCashFlow
    
    // Financial Health Score (0-100)
    // Based on: savings rate, spending consistency, fraud alerts
    const savingsRate = totalIncome > 0 ? (netCashFlow / totalIncome) * 100 : 0
    const avgDailySpend = totalExpenses / days
    const avgDailyIncome = totalIncome / days
    const burnRate = avgDailyIncome > 0 ? avgDailySpend / avgDailyIncome : 1
    
    // Health score calculation
    let healthScore = 100
    if (savingsRate < 0) healthScore -= 40 // Negative savings = bad
    else if (savingsRate < 10) healthScore -= 20
    else if (savingsRate < 20) healthScore -= 10
    
    if (burnRate > 1) healthScore -= 30 // Spending more than earning
    else if (burnRate > 0.8) healthScore -= 15
    else if (burnRate > 0.6) healthScore -= 5
    
    if (fraudCount > 0) healthScore -= fraudCount * 5
    
    healthScore = Math.max(0, Math.min(100, healthScore))
    
    // Risk level based on health score
    const riskLevel = healthScore >= 70 ? 'LOW' : healthScore >= 40 ? 'MEDIUM' : 'HIGH'
    
    // Days until balance hits zero (if spending exceeds income)
    const dailyNetBurn = avgDailySpend - avgDailyIncome
    const daysUntilZero = dailyNetBurn > 0 && currentBalance > 0 
      ? Math.floor(currentBalance / dailyNetBurn)
      : null
    
    return {
      totalBalance: currentBalance,
      totalIncome, 
      totalExpenses, 
      netCashFlow, 
      fraudCount,
      transactionCount: filteredTransactions.length,
      categoryBreakdown,
      avgDailySpend,
      avgDailyIncome,
      savingsRate,
      healthScore,
      riskLevel,
      daysUntilZero,
      burnRate,
      incomeCount: income.length,
      expenseCount: expenses.length
    }
  }, [filteredTransactions, timeRange])

  // Balance trend - FIXED: Cumulative running balance including opening balance
  const balanceTrendData = useMemo(() => {
    if (allTransactions.length === 0) return []
    
    // 1. Determine Window Start Date
    const now = new Date()
    const limit = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 90
    const startDate = new Date()
    startDate.setDate(now.getDate() - limit)
    
    // 2. Calculate Opening Balance (Sum of all txns BEFORE start date)
    let runningBalance = 0
    // Sort ALL transactions chronologically
    const sortedAll = [...allTransactions].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    
    // Split into prior and current window
    const priorTxns = sortedAll.filter(t => new Date(t.timestamp) < startDate)
    const windowTxns = sortedAll.filter(t => new Date(t.timestamp) >= startDate)
    
    // Calculate opening balance
    priorTxns.forEach(t => {
      runningBalance += t.type === 'CREDIT' ? Math.abs(t.amount) : -Math.abs(t.amount)
    })
    
    const dailyData: Record<string, { date: string; balance: number; expenses: number; income: number }> = {}
    
    // Initialize days in window with opening balance (to prevent gaps)
    for (let i = 0; i <= limit; i++) {
        const d = new Date(startDate)
        d.setDate(d.getDate() + i)
        const dateStr = d.toISOString().split('T')[0]
        dailyData[dateStr] = { date: dateStr, balance: runningBalance, expenses: 0, income: 0 }
    }

    // Process window transactions
    windowTxns.forEach(tx => {
      const dateStr = tx.timestamp.split('T')[0]
      if (!dailyData[dateStr]) { // Should exist from loop, but safe fallback
        dailyData[dateStr] = { date: dateStr, balance: runningBalance, expenses: 0, income: 0 }
      }
      
      if (tx.type === 'CREDIT') {
        dailyData[dateStr].income += Math.abs(tx.amount)
        runningBalance += Math.abs(tx.amount)
      } else {
        dailyData[dateStr].expenses += Math.abs(tx.amount)
        runningBalance -= Math.abs(tx.amount)
      }
      // Update balance for this day (and carry forward logic handled by sorted order implicitly if we re-loop, 
      // but here we need to ensure subsequent days get updated if we only process txns. 
      // Better approach: Calculate daily net change, then cumulative sum)
    })

    // Re-calculate running balance day-by-day to ensure carry-forward correctness
    const sortedDays = Object.values(dailyData).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    
    let currentRun = calculateOpeningBalance(priorTxns) // Helper or re-calc
    
    function calculateOpeningBalance(txns: Transaction[]) {
        return txns.reduce((acc, t) => acc + (t.type === 'CREDIT' ? Math.abs(t.amount) : -Math.abs(t.amount)), 0)
    }
    currentRun = calculateOpeningBalance(priorTxns)

    const finalData = sortedDays.map(day => {
        currentRun += day.income - day.expenses
        return { ...day, balance: currentRun }
    })
    
    return finalData
  }, [allTransactions, timeRange])

  // Daily spending data
  const dailySpendingData = useMemo(() => {
    if (filteredTransactions.length === 0) return []
    
    const dailyData: Record<string, { date: string; amount: number; count: number }> = {}
    
    filteredTransactions.filter(t => t.type !== 'CREDIT').forEach(tx => {
      const dateStr = tx.timestamp.split('T')[0]
      if (!dailyData[dateStr]) dailyData[dateStr] = { date: dateStr, amount: 0, count: 0 }
      dailyData[dateStr].amount += Math.abs(tx.amount)
      dailyData[dateStr].count++
    })
    
    const result = Object.values(dailyData).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    const limit = timeRange === 'week' ? 7 : timeRange === 'month' ? 14 : 30
    return result.slice(-limit)
  }, [filteredTransactions, timeRange])

  // Category data
  const categoryData = useMemo(() => {
    if (!stats) return []
    return Object.entries(stats.categoryBreakdown)
      .map(([name, value], idx) => ({ name, value, fill: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
  }, [stats])

  // Fetch transactions
  const loadTransactions = useCallback(async () => {
    if (!user?.id) return
    setIsLoading(true)
    setError(null)
    try {
      const result = await api.getTransactions(user.id, 500, 0)
      const txns: Transaction[] = (result.transactions as unknown as ApiTransaction[]).map((t) => ({
        id: t.id, user_id: t.userId, amount: Number(t.amount),
        type: t.type as 'CREDIT' | 'DEBIT' | 'SUBSCRIPTION', category: t.category || 'Other',
        merchant: t.merchant || 'Unknown', timestamp: t.timestamp,
        day_of_week: new Date(t.timestamp).getDay(),
        hour_of_day: new Date(t.timestamp).getHours(),
        is_fraud: t.isFraud || false, fraud_score: t.fraudScore || 0
      }))
      setAllTransactions(txns)
    } catch (err) {
      console.error('Failed to load transactions:', err)
      setError('Failed to load transactions')
    } finally {
      setIsLoading(false)
    }
  }, [user?.id])

  // Generate transactions
  const generateTransactions = async () => {
    if (!user?.id) return
    setIsGenerating(true)
    setError(null)
    try {
      const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 90
      await api.generateTransactions({ user_id: user.id, days, transactions_per_day: 4, fraud_rate: 0.02 })
      await loadTransactions()
    } catch (err) {
      console.error('Failed to generate:', err)
      setError('ML service unavailable')
    } finally {
      setIsGenerating(false)
    }
  }

  useEffect(() => { loadTransactions() }, [loadTransactions])

  const incomePercent = stats ? (stats.totalIncome / (stats.totalIncome + stats.totalExpenses || 1)) * 100 : 50
  const expensePercent = stats ? (stats.totalExpenses / (stats.totalIncome + stats.totalExpenses || 1)) * 100 : 50

  // Get health score color
  const getHealthColor = (score: number) => {
    if (score >= 70) return '#10b981'
    if (score >= 40) return '#f59e0b'
    return '#f43f5e'
  }

  // Render spending chart
  const renderSpendingChart = () => {
    const commonProps = { data: dailySpendingData, margin: { top: 10, right: 10, left: 0, bottom: 5 } }
    
    if (chartType === 'bar') {
      return (
        <BarChart {...commonProps}>
          <XAxis dataKey="date" tickFormatter={(d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric' })}
            stroke="transparent" tick={{ fill: colors.textMuted, fontSize: 10 }} tickLine={false} />
          <YAxis tickFormatter={formatINR} stroke="transparent" tick={{ fill: colors.textMuted, fontSize: 10 }} tickLine={false} width={50} />
          <Tooltip formatter={(v: number) => [formatINRFull(v), 'Spent']}
            contentStyle={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: '8px' }}
            labelFormatter={(d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
          <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
            {dailySpendingData.map((_, idx) => (
              <Cell key={idx} fill={idx === dailySpendingData.length - 1 ? '#f43f5e' : `${colors.accent}80`} />
            ))}
          </Bar>
        </BarChart>
      )
    } else if (chartType === 'line') {
      return (
        <RechartsLineChart {...commonProps}>
          <XAxis dataKey="date" tickFormatter={(d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric' })}
            stroke="transparent" tick={{ fill: colors.textMuted, fontSize: 10 }} tickLine={false} />
          <YAxis tickFormatter={formatINR} stroke="transparent" tick={{ fill: colors.textMuted, fontSize: 10 }} tickLine={false} width={50} />
          <Tooltip formatter={(v: number) => [formatINRFull(v), 'Spent']}
            contentStyle={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: '8px' }} />
          <Line type="monotone" dataKey="amount" stroke="#f43f5e" strokeWidth={2} dot={{ fill: '#f43f5e', r: 4 }} />
        </RechartsLineChart>
      )
    } else {
      return (
        <AreaChart {...commonProps}>
          <defs>
            <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" tickFormatter={(d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric' })}
            stroke="transparent" tick={{ fill: colors.textMuted, fontSize: 10 }} tickLine={false} />
          <YAxis tickFormatter={formatINR} stroke="transparent" tick={{ fill: colors.textMuted, fontSize: 10 }} tickLine={false} width={50} />
          <Tooltip formatter={(v: number) => [formatINRFull(v), 'Spent']}
            contentStyle={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: '8px' }} />
          <Area type="monotone" dataKey="amount" stroke="#f43f5e" strokeWidth={2} fill="url(#spendGrad)" />
        </AreaChart>
      )
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: colors.textPrimary, marginBottom: '4px' }}>
            Hey, <span style={{ color: colors.accent }}>{user?.name?.split(' ')[0] || 'there'}</span> 👋
          </h1>
          <p style={{ color: colors.textMuted, fontSize: '14px' }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '4px', padding: '4px', background: colors.bgCard, border: `1px solid ${colors.border}`, ...chamferSm }}>
            {(['week', 'month', 'year'] as const).map((range) => (
              <motion.button key={range} onClick={() => setTimeRange(range)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                style={{ padding: '8px 16px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', border: 'none',
                  background: timeRange === range ? colors.accent : 'transparent',
                  color: timeRange === range ? '#fff' : colors.textMuted, ...chamferSm }}>
                {range === 'week' ? '7D' : range === 'month' ? '30D' : '1Y'}
              </motion.button>
            ))}
          </div>
          
          {['admin', 'ADMIN'].includes(user?.role || '') && (
            <motion.button onClick={generateTransactions} disabled={isGenerating} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
                background: `linear-gradient(135deg, ${colors.accent}, #0077CC)`, border: 'none', color: '#fff',
                cursor: isGenerating ? 'wait' : 'pointer', fontSize: '13px', fontWeight: 600, ...chamferSm }}>
              {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span>Generate</span>
            </motion.button>
          )}
          
          <motion.button onClick={loadTransactions} disabled={isLoading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            style={{ padding: '10px', background: colors.bgCard, border: `1px solid ${colors.border}`, color: colors.textSecondary, cursor: 'pointer', ...chamferSm }}>
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
          </motion.button>
        </div>
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', ...chamferSm }}>
            <AlertTriangle size={18} color="#fbbf24" />
            <span style={{ color: '#fde68a', fontSize: '14px' }}>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {!isLoading && allTransactions.length === 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, padding: '80px 40px', textAlign: 'center', ...chamferMd }}>
          <div style={{ width: '80px', height: '80px', margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: colors.accentGlow, borderRadius: '50%' }}>
            <Sparkles size={36} color={colors.accent} />
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>Let's get started</h2>
          <p style={{ color: colors.textMuted, fontSize: '15px', marginBottom: '24px' }}>Generate your first batch of transactions</p>
          <motion.button onClick={generateTransactions} disabled={isGenerating} whileHover={{ scale: 1.02 }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 28px',
              background: `linear-gradient(135deg, ${colors.accent}, #0077CC)`, border: 'none', color: '#fff',
              cursor: 'pointer', fontSize: '15px', fontWeight: 600, ...chamferSm }}>
            {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            <span>Generate Transactions</span>
          </motion.button>
        </motion.div>
      )}

      {/* Main Dashboard */}
      {stats && (
        <>
          {/* ROW 1: Circular Widget + Balance Trend */}
          <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '20px' }}>
            {/* Circular Balance + Health Score */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, padding: '24px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', ...chamferMd }}>
              
              {/* Health Score Badge */}
              <div style={{ 
                display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', marginBottom: '16px',
                background: `${getHealthColor(stats.healthScore)}15`, 
                border: `1px solid ${getHealthColor(stats.healthScore)}30`,
                borderRadius: '20px'
              }}>
                {stats.healthScore >= 70 ? <CheckCircle size={14} color={getHealthColor(stats.healthScore)} /> :
                  <AlertCircle size={14} color={getHealthColor(stats.healthScore)} />}
                <span style={{ fontSize: '12px', fontWeight: 600, color: getHealthColor(stats.healthScore) }}>
                  {stats.riskLevel === 'LOW' ? 'Healthy' : stats.riskLevel === 'MEDIUM' ? 'Caution' : 'At Risk'} • {stats.healthScore}/100
                </span>
              </div>
              
              <div style={{ position: 'relative', width: '160px', height: '160px', marginBottom: '16px' }}>
                <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="80" cy="80" r="68" fill="none" stroke={colors.border} strokeWidth="8" />
                  <circle cx="80" cy="80" r="68" fill="none" stroke="#10b981" strokeWidth="8"
                    strokeDasharray={`${incomePercent * 4.27} 427`} strokeLinecap="round"
                    style={{ filter: 'drop-shadow(0 0 4px rgba(16,185,129,0.5))' }} />
                  <circle cx="80" cy="80" r="55" fill="none" stroke={colors.border} strokeWidth="6" />
                  <circle cx="80" cy="80" r="55" fill="none" stroke="#f43f5e" strokeWidth="6"
                    strokeDasharray={`${expensePercent * 3.45} 345`} strokeLinecap="round"
                    style={{ filter: 'drop-shadow(0 0 4px rgba(244,63,94,0.5))' }} />
                </svg>
                
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <p style={{ fontSize: '9px', color: colors.textMuted }}>Net</p>
                  <motion.p key={stats.netCashFlow} initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                    style={{ fontSize: '18px', fontWeight: 700, color: stats.netCashFlow >= 0 ? '#10b981' : '#f43f5e' }}>
                    {stats.netCashFlow >= 0 ? '+' : ''}{formatINR(stats.netCashFlow)}
                  </motion.p>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
                    <span style={{ fontSize: '9px', color: colors.textMuted }}>Income</span>
                  </div>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#10b981' }}>{formatINR(stats.totalIncome)}</p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#f43f5e' }} />
                    <span style={{ fontSize: '9px', color: colors.textMuted }}>Expenses</span>
                  </div>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#f43f5e' }}>{formatINR(stats.totalExpenses)}</p>
                </div>
              </div>
              
              {/* Warning if overspending */}
              {stats.daysUntilZero !== null && stats.daysUntilZero < 30 && (
                <div style={{ width: '100%', padding: '10px', background: 'rgba(244,63,94,0.1)',
                  border: '1px solid rgba(244,63,94,0.2)', textAlign: 'center', ...chamferSm }}>
                  <span style={{ fontSize: '11px', color: '#f43f5e' }}>
                    ⚠️ At current rate, balance hits ₹0 in {stats.daysUntilZero} days
                  </span>
                </div>
              )}
              
              {stats.burnRate <= 1 && (
                <div style={{ width: '100%', padding: '10px', background: 'rgba(16,185,129,0.1)',
                  border: '1px solid rgba(16,185,129,0.2)', textAlign: 'center', ...chamferSm }}>
                  <span style={{ fontSize: '11px', color: '#10b981' }}>
                    ✓ Spending is under control ({((1 - stats.burnRate) * 100).toFixed(0)}% saved)
                  </span>
                </div>
              )}
            </motion.div>

            {/* Balance Trend */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, padding: '24px', ...chamferMd }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary }}>Balance & Expenses</h3>
                  <p style={{ fontSize: '11px', color: colors.textMuted, marginTop: '2px' }}>
                    Daily trend • Balance below ₹0 = Risk Zone
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.accent }} />
                    <span style={{ fontSize: '10px', color: colors.textMuted }}>Balance</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f43f5e' }} />
                    <span style={{ fontSize: '10px', color: colors.textMuted }}>Expenses</span>
                  </div>
                </div>
              </div>
              
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={balanceTrendData} margin={{ top: 5, right: 50, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={colors.accent} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={colors.accent} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tickFormatter={(d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    stroke="transparent" tick={{ fill: colors.textMuted, fontSize: 10 }} tickLine={false} />
                  <YAxis yAxisId="left" tickFormatter={formatINR} stroke="transparent" tick={{ fill: colors.textMuted, fontSize: 10 }} tickLine={false} width={55} />
                  <YAxis yAxisId="right" orientation="right" tickFormatter={formatINR} stroke="transparent" tick={{ fill: '#f43f5e', fontSize: 10 }} tickLine={false} width={50} />
                  <Tooltip 
                    formatter={(v: number, name: string) => [formatINRFull(v), name === 'balance' ? 'Balance' : 'Expenses']}
                    contentStyle={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: '8px' }}
                    labelFormatter={(d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })} />
                  <ReferenceLine yAxisId="left" y={0} stroke="#f43f5e" strokeDasharray="5 5" />
                  <Area yAxisId="left" type="monotone" dataKey="balance" stroke={colors.accent} strokeWidth={2} fill="url(#balGrad)" />
                  <Area yAxisId="right" type="monotone" dataKey="expenses" stroke="#f43f5e" strokeWidth={2} fill="url(#expGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* ROW 2: Spending Chart + Pie Chart */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px' }}>
            {/* Customizable Spending Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, padding: '24px', ...chamferMd }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary }}>Daily Spending</h3>
                  <p style={{ fontSize: '11px', color: colors.textMuted, marginTop: '2px' }}>
                    Total: {formatINRFull(stats.totalExpenses)} • Avg: {formatINR(stats.avgDailySpend)}/day
                  </p>
                </div>
                
                <div style={{ display: 'flex', gap: '4px', padding: '3px', background: colors.glassOverlay, border: `1px solid ${colors.border}`, borderRadius: '8px' }}>
                  {[
                    { type: 'bar' as const, icon: BarChart3 },
                    { type: 'line' as const, icon: LineChart },
                    { type: 'area' as const, icon: AreaChartIcon }
                  ].map(({ type, icon: Icon }) => (
                    <motion.button key={type} onClick={() => setChartType(type)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      style={{ padding: '6px 10px', border: 'none', cursor: 'pointer', borderRadius: '6px',
                        background: chartType === type ? colors.accent : 'transparent',
                        color: chartType === type ? '#fff' : colors.textMuted }}>
                      <Icon size={14} />
                    </motion.button>
                  ))}
                </div>
              </div>
              
              <ResponsiveContainer width="100%" height={200}>
                {renderSpendingChart()}
              </ResponsiveContainer>
            </motion.div>

            {/* Pie Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, padding: '24px', ...chamferMd }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary, marginBottom: '16px' }}>Categories</h3>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <ResponsiveContainer width={130} height={130}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={3} dataKey="value">
                      {categoryData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatINRFull(v)}
                      contentStyle={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: '8px', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
                
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {categoryData.slice(0, 5).map((cat) => (
                    <div key={cat.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: 6, height: 6, borderRadius: '2px', background: cat.fill }} />
                        <span style={{ fontSize: '11px', color: colors.textSecondary }}>{cat.name}</span>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: colors.textPrimary }}>{formatINR(cat.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* ROW 3: Full Width Stats */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '16px' }}>
            
            {[
              { icon: Zap, label: 'Avg/Day', value: formatINR(stats.avgDailySpend), color: colors.accent },
              { icon: Receipt, label: 'Transactions', value: stats.transactionCount.toString(), color: colors.accent },
              { icon: TrendingUp, label: 'Income Txns', value: stats.incomeCount.toString(), color: '#10b981' },
              { icon: TrendingDown, label: 'Expense Txns', value: stats.expenseCount.toString(), color: '#f43f5e' },
              { icon: Sparkles, label: 'Savings Rate', value: `${stats.savingsRate.toFixed(0)}%`, color: stats.savingsRate >= 0 ? '#10b981' : '#f43f5e' },
              { icon: Shield, label: 'Fraud Alerts', value: stats.fraudCount.toString(), color: stats.fraudCount > 0 ? '#f43f5e' : '#10b981' }
            ].map((stat, idx) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + idx * 0.05 }}
                style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, padding: '16px', ...chamferSm }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <stat.icon size={14} color={stat.color} />
                  <span style={{ fontSize: '11px', color: colors.textMuted }}>{stat.label}</span>
                </div>
                <p style={{ fontSize: '18px', fontWeight: 700, color: colors.textPrimary }}>{stat.value}</p>
              </motion.div>
            ))}
          </motion.div>
        </>
      )}

      <style>{`
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useTheme, type ThemeColors } from '../context/ThemeContext'
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Loader2,
  AlertTriangle,
  Activity,
  CreditCard,
  PieChart
} from 'lucide-react'
import { CashFlowChart, CategoryChart, SpendingTrendChart } from '../components/charts'
import { api, type Transaction, type GeneratorResponse } from '../services/api'

interface DashboardStats {
  totalBalance: number
  monthlyIncome: number
  monthlyExpenses: number
  netCashFlow: number
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
  fraudCount: number
  categoryBreakdown: Record<string, number>
}

const chamferMd: React.CSSProperties = {
  clipPath: 'polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 14px), 0 14px)'
}

const chamferSm: React.CSSProperties = {
  clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)'
}

export function Dashboard() {
  const { colors } = useTheme()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [userProfile, setUserProfile] = useState<GeneratorResponse['user_profile'] | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month')

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const result = await api.generateTransactions({
        user_id: 'demo-user',
        days: timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365,
        transactions_per_day: 5,
        fraud_rate: 0.02,
        spending_profile: 'moderate',
        income_level: 'medium'
      })

      setTransactions(result.transactions)
      setUserProfile(result.user_profile)
      const calculatedStats = calculateStats(result.transactions, result.stats as Record<string, unknown>)
      setStats(calculatedStats)
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
      setError('ML service unavailable. Showing mock data.')
      setStats(getMockStats())
      setTransactions(getMockTransactions())
    } finally {
      setIsLoading(false)
    }
  }, [timeRange])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  const calculateStats = (txs: Transaction[], mlStats: Record<string, unknown>): DashboardStats => {
    const income = txs.filter(t => t.type === 'CREDIT')
    const expenses = txs.filter(t => t.type === 'DEBIT' || t.type === 'SUBSCRIPTION')
    const totalIncome = income.reduce((sum, t) => sum + t.amount, 0)
    const totalExpenses = Math.abs(expenses.reduce((sum, t) => sum + t.amount, 0))
    
    const categoryBreakdown: Record<string, number> = {}
    expenses.forEach(t => {
      if (!categoryBreakdown[t.category]) categoryBreakdown[t.category] = 0
      categoryBreakdown[t.category] += Math.abs(t.amount)
    })

    const fraudCount = mlStats.fraud_count as number || 0
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW'
    if (fraudCount > 3) riskLevel = 'HIGH'
    else if (fraudCount > 1) riskLevel = 'MEDIUM'

    return {
      totalBalance: 24563.00 + totalIncome - totalExpenses,
      monthlyIncome: totalIncome,
      monthlyExpenses: totalExpenses,
      netCashFlow: totalIncome - totalExpenses,
      riskLevel,
      fraudCount,
      categoryBreakdown
    }
  }

  const getMockStats = (): DashboardStats => ({
    totalBalance: 24563.00, monthlyIncome: 8420.00, monthlyExpenses: 3847.00, netCashFlow: 4573.00,
    riskLevel: 'LOW', fraudCount: 0,
    categoryBreakdown: { 'Food & Dining': 856.50, 'Shopping': 1245.00, 'Transportation': 342.00, 'Entertainment': 189.99, 'Utilities': 412.00 }
  })

  const getMockTransactions = (): Transaction[] => []

  const getCashFlowData = () => {
    const dailyData: Record<string, { income: number; expenses: number }> = {}
    transactions.forEach(tx => {
      const date = tx.timestamp.split('T')[0]
      if (!dailyData[date]) dailyData[date] = { income: 0, expenses: 0 }
      if (tx.type === 'CREDIT') dailyData[date].income += tx.amount
      else dailyData[date].expenses += Math.abs(tx.amount)
    })
    return Object.entries(dailyData).map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-14)
  }

  const getCategoryData = () => {
    if (!stats) return []
    return Object.entries(stats.categoryBreakdown).map(([name, value]) => ({ name, value, color: '' }))
      .sort((a, b) => b.value - a.value).slice(0, 6)
  }

  const getSpendingTrendData = () => {
    const dailySpending: Record<string, { amount: number; dayOfWeek: number }> = {}
    transactions.filter(t => t.type !== 'CREDIT').forEach(tx => {
      const date = tx.timestamp.split('T')[0]
      if (!dailySpending[date]) dailySpending[date] = { amount: 0, dayOfWeek: tx.day_of_week || 0 }
      dailySpending[date].amount += Math.abs(tx.amount)
    })
    return Object.entries(dailySpending).map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-7)
  }

  const recentTransactions = transactions.slice(0, 5)

  // Dynamic card style based on theme
  const cardStyle: React.CSSProperties = {
    backgroundColor: colors.bgCard,
    border: `1px solid ${colors.border}`,
    padding: '24px',
    ...chamferMd
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: colors.textPrimary, marginBottom: '4px' }}>
            Welcome back, <span style={{ color: colors.accent, fontWeight: 700 }}>{userProfile?.name || 'User'}</span>
          </h1>
          <p style={{ color: colors.textMuted, fontSize: '14px' }}>Here's your financial overview for today</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <button
            onClick={loadDashboardData}
            disabled={isLoading}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '12px 20px',
              background: colors.glassOverlay,
              border: `1px solid ${colors.borderLight}`,
              color: colors.textSecondary,
              cursor: 'pointer',
              fontSize: '14px', fontWeight: 500,
              ...chamferSm
            }}
          >
            {isLoading ? <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} /> : <RefreshCw style={{ width: 16, height: 16 }} />}
            <span>Refresh</span>
          </button>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Last updated</p>
            <p style={{ fontSize: '14px', color: colors.textSecondary, fontWeight: 500 }}>Just now</p>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 24px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', ...chamferSm }}>
          <AlertTriangle style={{ width: 20, height: 20, color: '#fbbf24' }} />
          <span style={{ color: '#fde68a', fontSize: '14px' }}>{error}</span>
        </div>
      )}

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
        <StatCard colors={colors} icon={<Wallet style={{ width: 20, height: 20 }} />} label="Total Balance"
          value={stats ? `$${stats.totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '--'}
          change={{ value: 12.5, isPositive: true }} iconColor="accent" isLoading={isLoading} />
        <StatCard colors={colors} icon={<TrendingUp style={{ width: 20, height: 20 }} />} label="Monthly Income"
          value={stats ? `$${stats.monthlyIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '--'}
          change={{ value: 8.2, isPositive: true }} iconColor="success" isLoading={isLoading} />
        <StatCard colors={colors} icon={<CreditCard style={{ width: 20, height: 20 }} />} label="Monthly Expenses"
          value={stats ? `$${stats.monthlyExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '--'}
          change={{ value: 5.4, isPositive: false }} iconColor="danger" isLoading={isLoading} />
        <StatCard colors={colors} icon={<Activity style={{ width: 20, height: 20 }} />} label="Risk Level" value={stats?.riskLevel || '--'}
          subValue={stats?.fraudCount ? `${stats.fraudCount} alerts` : 'No alerts'}
          iconColor={stats?.riskLevel === 'HIGH' ? 'danger' : stats?.riskLevel === 'MEDIUM' ? 'warning' : 'success'} isLoading={isLoading} />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: colors.textPrimary }}>Cash Flow Overview</h2>
              <p style={{ fontSize: '12px', color: colors.textMuted, marginTop: '4px' }}>Income vs Expenses over time</p>
            </div>
            <div style={{ display: 'flex', gap: '4px', padding: '4px', background: colors.glassOverlay, border: `1px solid ${colors.border}`, ...chamferSm }}>
              {(['week', 'month', 'year'] as const).map((range) => (
                <button key={range} onClick={() => setTimeRange(range)}
                  style={{
                    padding: '8px 16px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', border: 'none',
                    background: timeRange === range ? colors.accentGlow : 'transparent',
                    color: timeRange === range ? colors.accent : colors.textMuted,
                    ...chamferSm
                  }}>
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {isLoading ? <LoadingPlaceholder height={240} colors={colors} /> : <CashFlowChart data={getCashFlowData()} height={240} />}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', background: colors.accentGlow, color: colors.accent, ...chamferSm }}>
              <PieChart style={{ width: 20, height: 20 }} />
            </div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: colors.textPrimary }}>Spending by Category</h2>
          </div>
          {isLoading ? <LoadingPlaceholder height={240} colors={colors} /> : <CategoryChart data={getCategoryData()} height={240} />}
        </motion.div>
      </div>

      {/* Second Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={cardStyle}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: colors.textPrimary, marginBottom: '24px' }}>Credit Score</h2>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: 140, height: 140 }}>
              <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                <circle cx="70" cy="70" r="60" fill="none" stroke={colors.border} strokeWidth="10" />
                <circle cx="70" cy="70" r="60" fill="none" stroke="url(#creditGrad)" strokeWidth="10" strokeLinecap="square"
                  strokeDasharray={`${(750 / 850) * 377} 377`} />
                <defs>
                  <linearGradient id="creditGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={colors.accent} /><stop offset="100%" stopColor={colors.success} />
                  </linearGradient>
                </defs>
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '36px', fontWeight: 700, color: colors.textPrimary }}>750</span>
                <span style={{ fontSize: '12px', color: colors.success, fontWeight: 500 }}>Excellent</span>
              </div>
            </div>
            <div style={{ marginTop: '24px', width: '100%' }}>
              <CreditFactor colors={colors} label="Payment History" value="Excellent" valueColor={colors.success} />
              <CreditFactor colors={colors} label="Credit Utilization" value="Good" valueColor={colors.accent} />
              <CreditFactor colors={colors} label="Account Age" value="5 years" valueColor={colors.textSecondary} />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={cardStyle}>
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: colors.textPrimary }}>Daily Spending Trend</h2>
            <p style={{ fontSize: '12px', color: colors.textMuted, marginTop: '4px' }}>Last 7 days of spending activity</p>
          </div>
          {isLoading ? <LoadingPlaceholder height={180} colors={colors} /> : <SpendingTrendChart data={getSpendingTrendData()} height={180} />}
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: colors.textPrimary }}>Recent Transactions</h2>
            <p style={{ fontSize: '12px', color: colors.textMuted, marginTop: '4px' }}>Your latest financial activity</p>
          </div>
          <button style={{ background: 'none', border: 'none', color: colors.accent, fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
            View All ({transactions.length})
          </button>
        </div>
        {isLoading ? <LoadingPlaceholder height={160} colors={colors} /> : recentTransactions.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recentTransactions.map((tx) => <TransactionRow key={tx.id} transaction={tx} colors={colors} />)}
          </div>
        ) : (
          <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: colors.textMuted, fontSize: '14px' }}>No transactions to display</p>
          </div>
        )}
      </motion.div>
    </div>
  )
}

// ============================================
// SUB-COMPONENTS WITH THEME COLORS
// ============================================

function StatCard({ colors, icon, label, value, change, subValue, iconColor, isLoading }: {
  colors: ThemeColors; icon: React.ReactNode; label: string; value: string
  change?: { value: number; isPositive: boolean }; subValue?: string; iconColor: string; isLoading?: boolean
}) {
  const colorMap: Record<string, { bg: string; text: string }> = {
    accent: { bg: colors.accentGlow, text: colors.accent },
    success: { bg: `${colors.success}20`, text: colors.success },
    danger: { bg: `${colors.danger}20`, text: colors.danger },
    warning: { bg: `${colors.warning}20`, text: colors.warning },
  }
  const iconColors = colorMap[iconColor] || colorMap.accent

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      style={{
        backgroundColor: colors.bgCard,
        border: `1px solid ${colors.border}`,
        padding: '24px',
        ...chamferMd
      }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{
          width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: iconColors.bg, color: iconColors.text,
          ...chamferSm
        }}>
          {icon}
        </div>
        {change && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '12px', fontWeight: 600, color: change.isPositive ? colors.success : colors.danger }}>
            {change.isPositive ? <ArrowUpRight style={{ width: 16, height: 16 }} /> : <ArrowDownRight style={{ width: 16, height: 16 }} />}
            {change.value}%
          </div>
        )}
      </div>
      <p style={{ color: colors.textMuted, fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>{label}</p>
      {isLoading ? (
        <div style={{ height: 32, width: 120, background: colors.glassOverlay }} />
      ) : (
        <p style={{ fontSize: '24px', fontWeight: 700, color: colors.textPrimary }}>{value}</p>
      )}
      {subValue && <p style={{ fontSize: '12px', color: colors.textMuted, marginTop: '8px' }}>{subValue}</p>}
    </motion.div>
  )
}

function CreditFactor({ colors, label, value, valueColor }: { colors: ThemeColors; label: string; value: string; valueColor: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', padding: '12px 0', borderBottom: `1px solid ${colors.border}` }}>
      <span style={{ color: colors.textSecondary }}>{label}</span>
      <span style={{ fontWeight: 500, color: valueColor }}>{value}</span>
    </div>
  )
}

function TransactionRow({ transaction, colors }: { transaction: Transaction; colors: ThemeColors }) {
  const isIncome = transaction.type === 'CREDIT'
  const isFraud = transaction.is_fraud
  
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 20px',
      background: isFraud ? `${colors.danger}10` : colors.glassOverlay,
      border: `1px solid ${isFraud ? `${colors.danger}30` : colors.border}`,
      clipPath: 'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{
          width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: isFraud ? `${colors.danger}20` : isIncome ? `${colors.success}15` : colors.glassOverlay,
          color: isFraud ? colors.danger : isIncome ? colors.success : colors.textSecondary,
          clipPath: 'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)'
        }}>
          {isIncome ? <TrendingUp style={{ width: 18, height: 18 }} /> : <TrendingDown style={{ width: 18, height: 18 }} />}
        </div>
        <div>
          <p style={{ fontWeight: 500, color: colors.textPrimary, fontSize: '14px' }}>{transaction.merchant}</p>
          <p style={{ color: colors.textMuted, fontSize: '12px', marginTop: '2px' }}>{transaction.category}</p>
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <p style={{ fontWeight: 600, fontSize: '14px', color: isFraud ? colors.danger : isIncome ? colors.success : colors.textPrimary }}>
          {isIncome ? '+' : '-'}${Math.abs(transaction.amount).toFixed(2)}
        </p>
        <p style={{ color: colors.textMuted, fontSize: '12px', marginTop: '2px' }}>
          {new Date(transaction.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </p>
      </div>
    </div>
  )
}

function LoadingPlaceholder({ height, colors }: { height: number; colors: ThemeColors }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height, background: colors.glassOverlay,
      clipPath: 'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)'
    }}>
      <Loader2 style={{ width: 24, height: 24, color: colors.accent, animation: 'spin 1s linear infinite' }} />
    </div>
  )
}

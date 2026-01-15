import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, BarChart3, PieChart, RefreshCw, Loader2, DollarSign, Wallet } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

interface MonthlyTrend {
  month: string
  income: number
  expense: number
}

interface CategoryBreakdown {
  category: string
  amount: number
}

interface TopMerchant {
  name: string
  amount: number
}

interface Summary {
  totalIncome: number
  totalExpense: number
  savings: number
  savingsRate: number
  transactionCount: number
}

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#f97316',
  Shopping: '#8b5cf6',
  Transport: '#3b82f6',
  Entertainment: '#ec4899',
  Utilities: '#06b6d4',
  Healthcare: '#10b981',
  Education: '#f59e0b',
  Other: '#6b7280'
}

export default function Analytics() {
  const { colors, theme } = useTheme()
  const { user } = useAuth()
  const isDark = theme === 'dark'

  const [loading, setLoading] = useState(true)
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyTrend[]>([])
  const [categoryBreakdown, setCategoryBreakdown] = useState<CategoryBreakdown[]>([])
  const [topMerchants, setTopMerchants] = useState<TopMerchant[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)

  const fetchData = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/analytics?userId=${user.id}`)
      const data = await response.json()
      setMonthlyTrend(data.monthlyTrend || [])
      setCategoryBreakdown(data.categoryBreakdown || [])
      setTopMerchants(data.topMerchants || [])
      setSummary(data.summary || null)
    } catch (err) {
      console.error('Failed to fetch analytics:', err)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const cardStyle: React.CSSProperties = {
    background: colors.bgCard,
    border: `1px solid ${colors.border}`,
    borderRadius: 12,
    padding: 20,
  }

  const maxExpense = Math.max(...monthlyTrend.map(m => m.expense), 1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ padding: 24, maxWidth: 1400, margin: '0 auto' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary, display: 'flex', alignItems: 'center', gap: 12 }}>
            Analytics <BarChart3 size={28} color={colors.accent} />
          </h1>
          <p style={{ color: colors.textMuted }}>Insights into your spending patterns</p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 20px', background: colors.glassOverlay,
            border: `1px solid ${colors.border}`, borderRadius: 8,
            color: colors.textSecondary, cursor: loading ? 'wait' : 'pointer',
          }}
        >
          <RefreshCw size={18} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
          <Loader2 size={40} color={colors.accent} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : (
        <>
          {/* Stats Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
            <div style={cardStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <TrendingUp size={18} color="#10b981" />
                <span style={{ color: colors.textMuted, fontSize: 13 }}>Total Income</span>
              </div>
              <p style={{ fontSize: 24, fontWeight: 700, color: '#10b981' }}>₹{(summary?.totalIncome || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div style={cardStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <TrendingDown size={18} color="#ef4444" />
                <span style={{ color: colors.textMuted, fontSize: 13 }}>Total Expense</span>
              </div>
              <p style={{ fontSize: 24, fontWeight: 700, color: '#ef4444' }}>₹{(summary?.totalExpense || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div style={cardStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Wallet size={18} color={colors.accent} />
                <span style={{ color: colors.textMuted, fontSize: 13 }}>Net Savings</span>
              </div>
              <p style={{ fontSize: 24, fontWeight: 700, color: (summary?.savings || 0) >= 0 ? '#10b981' : '#ef4444' }}>
                ₹{Math.abs(summary?.savings || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div style={cardStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <DollarSign size={18} color={colors.accent} />
                <span style={{ color: colors.textMuted, fontSize: 13 }}>Savings Rate</span>
              </div>
              <p style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>{(summary?.savingsRate || 0).toFixed(1)}%</p>
            </div>
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 24 }}>
            {/* Monthly Trend */}
            <div style={cardStyle}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <BarChart3 size={18} /> Monthly Spending
              </h3>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 180 }}>
                {monthlyTrend.map((month) => {
                  const height = (month.expense / maxExpense) * 150
                  return (
                    <div key={month.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height }}
                        transition={{ duration: 0.5 }}
                        style={{
                          width: '100%', maxWidth: 40,
                          background: `linear-gradient(180deg, ${colors.accent} 0%, ${colors.accentLight} 100%)`,
                          borderRadius: '4px 4px 0 0',
                        }}
                      />
                      <span style={{ fontSize: 10, color: colors.textMuted, marginTop: 8 }}>
                        {new Date(month.month + '-01').toLocaleDateString('en', { month: 'short' })}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Category Breakdown */}
            <div style={cardStyle}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <PieChart size={18} /> By Category
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {categoryBreakdown.slice(0, 6).map((cat) => {
                  const total = categoryBreakdown.reduce((s, c) => s + c.amount, 0)
                  const percent = total > 0 ? (cat.amount / total) * 100 : 0
                  return (
                    <div key={cat.category}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 13, color: colors.textSecondary }}>{cat.category}</span>
                        <span style={{ fontSize: 12, color: colors.textMuted }}>{percent.toFixed(0)}%</span>
                      </div>
                      <div style={{ height: 6, background: isDark ? '#333' : '#e5e7eb', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${percent}%`, background: CATEGORY_COLORS[cat.category] || colors.accent, borderRadius: 3 }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Top Merchants */}
          <div style={cardStyle}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 16 }}>Top Merchants</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 }}>
              {topMerchants.map((m, idx) => (
                <div key={m.name} style={{ textAlign: 'center', padding: 16, background: isDark ? '#1a1a1a' : '#f9fafb', borderRadius: 10 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12, margin: '0 auto 12px',
                    background: `linear-gradient(135deg, ${colors.accent}30, ${colors.accent}10)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: colors.accent, fontWeight: 700, fontSize: 18
                  }}>
                    #{idx + 1}
                  </div>
                  <p style={{ fontWeight: 600, color: colors.textPrimary, fontSize: 13, marginBottom: 4 }}>{m.name}</p>
                  <p style={{ color: colors.textMuted, fontSize: 12 }}>₹{m.amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </motion.div>
  )
}

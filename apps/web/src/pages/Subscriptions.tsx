import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Receipt, Calendar, TrendingUp, RefreshCw, Loader2, CheckCircle, XCircle } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

interface Subscription {
  id: string
  name: string
  amount: number
  frequency: string
  category: string
  nextBillingDate: string
  isActive: boolean
}

interface Stats {
  total: number
  active: number
  monthlyTotal: number
  yearlyTotal: number
  byCategory: Record<string, number>
}

const FREQUENCY_LABELS: Record<string, string> = {
  WEEKLY: 'Weekly',
  BIWEEKLY: 'Bi-weekly',
  MONTHLY: 'Monthly',
  QUARTERLY: 'Quarterly',
  YEARLY: 'Yearly'
}

const CATEGORY_COLORS: Record<string, string> = {
  Entertainment: '#8b5cf6',
  Productivity: '#3b82f6',
  Music: '#ec4899',
  Cloud: '#06b6d4',
  Fitness: '#10b981',
  News: '#f59e0b',
  Other: '#6b7280'
}

export default function Subscriptions() {
  const { colors, theme } = useTheme()
  const { user } = useAuth()
  const isDark = theme === 'dark'

  const [loading, setLoading] = useState(true)
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [stats, setStats] = useState<Stats | null>(null)

  const fetchData = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      const response = await fetch(`http://localhost:3001/api/subscriptions?userId=${user.id}`)
      const data = await response.json()
      setSubscriptions(data.subscriptions || [])
      setStats(data.stats || null)
    } catch (err) {
      console.error('Failed to fetch subscriptions:', err)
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

  const upcomingBills = subscriptions
    .filter(s => s.isActive)
    .sort((a, b) => new Date(a.nextBillingDate).getTime() - new Date(b.nextBillingDate).getTime())
    .slice(0, 5)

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
            Subscriptions <Receipt size={28} color={colors.accent} />
          </h1>
          <p style={{ color: colors.textMuted }}>Manage your recurring payments</p>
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
      ) : subscriptions.length === 0 ? (
        <div style={{ ...cardStyle, textAlign: 'center', padding: 60 }}>
          <Receipt size={48} color={colors.textMuted} style={{ marginBottom: 16 }} />
          <h3 style={{ color: colors.textPrimary, marginBottom: 8 }}>No Subscriptions</h3>
          <p style={{ color: colors.textMuted }}>Your recurring subscriptions will appear here.</p>
        </div>
      ) : (
        <>
          {/* Stats Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
            <div style={cardStyle}>
              <p style={{ color: colors.textMuted, fontSize: 13, marginBottom: 4 }}>Active</p>
              <p style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary }}>{stats?.active || 0}</p>
            </div>
            <div style={cardStyle}>
              <p style={{ color: colors.textMuted, fontSize: 13, marginBottom: 4 }}>Monthly Cost</p>
              <p style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary }}>₹{(stats?.monthlyTotal || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div style={cardStyle}>
              <p style={{ color: colors.textMuted, fontSize: 13, marginBottom: 4 }}>Yearly Cost</p>
              <p style={{ fontSize: 28, fontWeight: 700, color: colors.accent }}>₹{(stats?.yearlyTotal || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div style={cardStyle}>
              <p style={{ color: colors.textMuted, fontSize: 13, marginBottom: 4 }}>Total Services</p>
              <p style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary }}>{stats?.total || 0}</p>
            </div>
          </div>

          {/* Main Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
            {/* Subscriptions List */}
            <div style={cardStyle}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Receipt size={18} /> All Subscriptions
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {subscriptions.map(sub => (
                  <div
                    key={sub.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      padding: 16, background: isDark ? '#1a1a1a' : '#f9fafb',
                      borderRadius: 10, border: `1px solid ${colors.border}`
                    }}
                  >
                    <div style={{
                      width: 40, height: 40, borderRadius: 8,
                      background: CATEGORY_COLORS[sub.category] || colors.accent,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 700, fontSize: 14
                    }}>
                      {sub.name.charAt(0)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 600, color: colors.textPrimary }}>{sub.name}</span>
                        {sub.isActive ? (
                          <CheckCircle size={14} color="#10b981" />
                        ) : (
                          <XCircle size={14} color="#ef4444" />
                        )}
                      </div>
                      <span style={{ fontSize: 12, color: colors.textMuted }}>{sub.category} • {FREQUENCY_LABELS[sub.frequency]}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontWeight: 600, color: colors.textPrimary }}>₹{sub.amount.toLocaleString('en-IN')}</p>
                      <p style={{ fontSize: 11, color: colors.textMuted }}>Next: {new Date(sub.nextBillingDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Upcoming Bills */}
              <div style={cardStyle}>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calendar size={18} /> Upcoming Bills
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {upcomingBills.map(sub => {
                    const daysUntil = Math.ceil((new Date(sub.nextBillingDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                    return (
                      <div key={sub.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: colors.textSecondary, fontSize: 13 }}>{sub.name}</span>
                        <span style={{ fontSize: 12, color: daysUntil <= 3 ? '#ef4444' : colors.textMuted }}>
                          {daysUntil <= 0 ? 'Today' : `${daysUntil} days`}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Category Breakdown */}
              <div style={cardStyle}>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <TrendingUp size={18} /> By Category
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {stats && Object.entries(stats.byCategory).map(([category, amount]) => {
                    const percent = stats.monthlyTotal > 0 ? (amount / stats.monthlyTotal) * 100 : 0
                    return (
                      <div key={category}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span style={{ fontSize: 13, color: colors.textSecondary }}>{category}</span>
                          <span style={{ fontSize: 13, color: colors.textPrimary, fontWeight: 500 }}>₹{amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                        </div>
                        <div style={{ height: 6, background: isDark ? '#333' : '#e5e7eb', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${percent}%`, background: CATEGORY_COLORS[category] || colors.accent, borderRadius: 3 }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </motion.div>
  )
}

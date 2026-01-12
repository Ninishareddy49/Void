import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Loader2,
  ChevronRight,
  Info
} from 'lucide-react'
import { useTheme, type ThemeColors } from '../context/ThemeContext'
import { api, type Transaction } from '../services/api'

interface FraudAlert {
  id: string
  transaction: Transaction
  fraud_score: number
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  reasons: string[]
  status: 'pending' | 'reviewed' | 'dismissed'
  timestamp: string
}

const chamferSm: React.CSSProperties = {
  clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)'
}

const chamferMd: React.CSSProperties = {
  clipPath: 'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)'
}

const chamferLg: React.CSSProperties = {
  clipPath: 'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)'
}

const getMockAlerts = (): FraudAlert[] => [
  {
    id: 'alert-1',
    transaction: { id: 'txn-1', user_id: 'demo', amount: -5000, merchant: 'Unknown ATM', category: 'Cash', type: 'DEBIT', timestamp: new Date().toISOString(), is_fraud: true, fraud_score: 0.92, day_of_week: 1 },
    fraud_score: 0.92,
    risk_level: 'CRITICAL',
    reasons: ['Unusual transaction amount (5x avg)', 'Transaction at 3 AM', 'New ATM location'],
    status: 'pending',
    timestamp: new Date().toISOString()
  },
  {
    id: 'alert-2', 
    transaction: { id: 'txn-2', user_id: 'demo', amount: -2500, merchant: 'Crypto Exchange', category: 'Crypto', type: 'DEBIT', timestamp: new Date().toISOString(), is_fraud: true, fraud_score: 0.78, day_of_week: 3 },
    fraud_score: 0.78,
    risk_level: 'HIGH',
    reasons: ['High-risk merchant category', 'First crypto transaction'],
    status: 'pending',
    timestamp: new Date().toISOString()
  }
]

export function FraudAlerts() {
  const { colors } = useTheme()
  const [alerts, setAlerts] = useState<FraudAlert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null)
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed'>('all')

  const loadAlerts = useCallback(async () => {
    setIsLoading(true)
    try {
      const result = await api.generateTransactions({
        user_id: 'demo-user',
        days: 30,
        transactions_per_day: 5,
        fraud_rate: 0.15,
        spending_profile: 'moderate',
        income_level: 'medium'
      })

      const scoredAlerts: FraudAlert[] = []
      
      for (const txn of result.transactions) {
        try {
          const response = await fetch('http://localhost:8000/api/fraud/score', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: Math.abs(txn.amount),
              merchant: txn.merchant,
              category: txn.category,
              timestamp: txn.timestamp,
              type: txn.type
            })
          })
          
          if (response.ok) {
            const score = await response.json()
            if (score.fraud_score > 0.4 || txn.is_fraud) {
              scoredAlerts.push({
                id: txn.id,
                transaction: txn,
                fraud_score: score.fraud_score,
                risk_level: score.risk_level,
                reasons: score.reasons,
                status: 'pending',
                timestamp: txn.timestamp
              })
            }
          }
        } catch {
          if (txn.is_fraud) {
            scoredAlerts.push({
              id: txn.id,
              transaction: txn,
              fraud_score: 0.85,
              risk_level: 'HIGH',
              reasons: ['Flagged by transaction generator'],
              status: 'pending',
              timestamp: txn.timestamp
            })
          }
        }
      }

      scoredAlerts.sort((a, b) => b.fraud_score - a.fraud_score)
      setAlerts(scoredAlerts.slice(0, 20))
    } catch (error) {
      console.error('Failed to load alerts:', error)
      setAlerts(getMockAlerts())
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    loadAlerts()
  }, [loadAlerts])

  const handleDismiss = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'dismissed' as const } : a))
    setSelectedAlert(null)
  }

  const handleReview = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'reviewed' as const } : a))
    setSelectedAlert(null)
  }

  const filteredAlerts = alerts.filter(a => {
    if (filter === 'pending') return a.status === 'pending'
    if (filter === 'reviewed') return a.status !== 'pending'
    return true
  })

  const stats = {
    total: alerts.length,
    pending: alerts.filter(a => a.status === 'pending').length,
    critical: alerts.filter(a => a.risk_level === 'CRITICAL').length,
    high: alerts.filter(a => a.risk_level === 'HIGH').length
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: colors.textPrimary, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Shield style={{ width: 28, height: 28, color: colors.accent }} />
            Fraud Alerts
          </h1>
          <p style={{ color: colors.textMuted, fontSize: '14px' }}>Monitor and review suspicious transactions</p>
        </div>
        <button
          onClick={loadAlerts}
          disabled={isLoading}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '12px 20px',
            background: colors.glassOverlay,
            border: `1px solid ${colors.borderLight}`,
            color: colors.textSecondary,
            cursor: 'pointer', fontSize: '14px', fontWeight: 500,
            ...chamferSm
          }}
        >
          {isLoading ? <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} /> : <RefreshCw style={{ width: 16, height: 16 }} />}
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
        <StatCard label="Total Alerts" value={stats.total} icon={<AlertTriangle />} color={colors.accent} colors={colors} />
        <StatCard label="Pending Review" value={stats.pending} icon={<Clock />} color={colors.warning} colors={colors} />
        <StatCard label="Critical Risk" value={stats.critical} icon={<XCircle />} color={colors.danger} colors={colors} />
        <StatCard label="High Risk" value={stats.high} icon={<AlertTriangle />} color="#f97316" colors={colors} />
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', padding: '4px', background: colors.glassOverlay, border: `1px solid ${colors.border}`, width: 'fit-content', ...chamferSm }}>
        {(['all', 'pending', 'reviewed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '10px 20px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', border: 'none',
              background: filter === f ? colors.accentGlow : 'transparent',
              color: filter === f ? colors.accent : colors.textMuted,
              textTransform: 'capitalize',
              ...chamferSm
            }}
          >
            {f} {f === 'pending' && stats.pending > 0 && `(${stats.pending})`}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedAlert ? '1fr 400px' : '1fr', gap: '24px' }}>
        {/* Alerts List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, background: colors.bgCard, border: `1px solid ${colors.border}`, ...chamferLg }}>
              <Loader2 style={{ width: 32, height: 32, color: colors.accent, animation: 'spin 1s linear infinite' }} />
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 200, background: colors.bgCard, border: `1px solid ${colors.border}`, ...chamferLg }}>
              <CheckCircle style={{ width: 48, height: 48, color: colors.success, marginBottom: '16px' }} />
              <p style={{ color: colors.textSecondary, fontSize: '16px' }}>No alerts to review</p>
            </div>
          ) : (
            filteredAlerts.map((alert, idx) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                isSelected={selectedAlert?.id === alert.id}
                onClick={() => setSelectedAlert(alert)}
                colors={colors}
                delay={idx * 0.05}
              />
            ))
          )}
        </div>

        {/* Detail Panel */}
        {selectedAlert && (
          <AlertDetailPanel
            alert={selectedAlert}
            colors={colors}
            onDismiss={() => handleDismiss(selectedAlert.id)}
            onReview={() => handleReview(selectedAlert.id)}
            onClose={() => setSelectedAlert(null)}
          />
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, color, colors }: { label: string; value: number; icon: React.ReactNode; color: string; colors: ThemeColors }) {
  return (
    <div style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, padding: '20px', ...chamferMd }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${color}20`, color, ...chamferSm }}>
          {icon}
        </div>
      </div>
      <p style={{ color: colors.textMuted, fontSize: '13px', marginBottom: '4px' }}>{label}</p>
      <p style={{ fontSize: '28px', fontWeight: 700, color: colors.textPrimary }}>{value}</p>
    </div>
  )
}

function AlertCard({ alert, isSelected, onClick, colors, delay }: { alert: FraudAlert; isSelected: boolean; onClick: () => void; colors: ThemeColors; delay: number }) {
  const riskColors: Record<string, string> = {
    CRITICAL: colors.danger,
    HIGH: '#f97316',
    MEDIUM: colors.warning,
    LOW: colors.success
  }
  const riskColor = riskColors[alert.risk_level]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: '16px',
        padding: '20px', cursor: 'pointer',
        background: isSelected ? colors.accentGlow : colors.bgCard,
        border: `1px solid ${isSelected ? colors.accent : colors.border}`,
        ...chamferMd
      }}
    >
      <div style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${riskColor}20`, color: riskColor, ...chamferSm }}>
        {alert.transaction.amount < 0 ? <TrendingDown style={{ width: 20, height: 20 }} /> : <TrendingUp style={{ width: 20, height: 20 }} />}
      </div>
      
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <p style={{ fontWeight: 600, color: colors.textPrimary, fontSize: '15px' }}>{alert.transaction.merchant}</p>
          <span style={{ padding: '2px 8px', fontSize: '10px', fontWeight: 700, background: `${riskColor}20`, color: riskColor, textTransform: 'uppercase', ...chamferSm }}>
            {alert.risk_level}
          </span>
          {alert.status !== 'pending' && (
            <span style={{ padding: '2px 8px', fontSize: '10px', fontWeight: 600, background: colors.glassOverlay, color: colors.textMuted, textTransform: 'capitalize' }}>
              {alert.status}
            </span>
          )}
        </div>
        <p style={{ color: colors.textMuted, fontSize: '13px' }}>{alert.reasons[0]}</p>
      </div>

      <div style={{ textAlign: 'right' }}>
        <p style={{ fontWeight: 600, fontSize: '16px', color: colors.danger }}>${Math.abs(alert.transaction.amount).toLocaleString()}</p>
        <p style={{ fontSize: '12px', color: colors.textMuted }}>Score: {(alert.fraud_score * 100).toFixed(0)}%</p>
      </div>

      <ChevronRight style={{ width: 20, height: 20, color: colors.textMuted }} />
    </motion.div>
  )
}

function AlertDetailPanel({ alert, colors, onDismiss, onReview, onClose }: { alert: FraudAlert; colors: ThemeColors; onDismiss: () => void; onReview: () => void; onClose: () => void }) {
  const riskColors: Record<string, string> = {
    CRITICAL: colors.danger,
    HIGH: '#f97316',
    MEDIUM: colors.warning,
    LOW: colors.success
  }
  const riskColor = riskColors[alert.risk_level]

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, padding: '24px', ...chamferLg }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 600, color: colors.textPrimary }}>Alert Details</h3>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer', fontSize: '20px' }}>×</button>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '24px', padding: '24px', background: `${riskColor}10`, border: `1px solid ${riskColor}30`, ...chamferMd }}>
        <p style={{ fontSize: '48px', fontWeight: 700, color: riskColor }}>{(alert.fraud_score * 100).toFixed(0)}%</p>
        <p style={{ color: riskColor, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{alert.risk_level} Risk</p>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: 600, color: colors.textSecondary, marginBottom: '12px' }}>Transaction</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <DetailRow label="Merchant" value={alert.transaction.merchant} colors={colors} />
          <DetailRow label="Amount" value={`$${Math.abs(alert.transaction.amount).toLocaleString()}`} colors={colors} />
          <DetailRow label="Category" value={alert.transaction.category} colors={colors} />
          <DetailRow label="Time" value={new Date(alert.timestamp).toLocaleString()} colors={colors} />
        </div>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: 600, color: colors.textSecondary, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Info style={{ width: 16, height: 16 }} />
          Why Flagged
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {alert.reasons.map((reason, idx) => (
            <div key={`reason-${idx}`} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '12px', background: colors.glassOverlay, ...chamferSm }}>
              <AlertTriangle style={{ width: 16, height: 16, color: riskColor, flexShrink: 0, marginTop: '2px' }} />
              <p style={{ fontSize: '13px', color: colors.textSecondary }}>{reason}</p>
            </div>
          ))}
        </div>
      </div>

      {alert.status === 'pending' && (
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={onReview} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px', background: `linear-gradient(135deg, ${colors.accent}, #0891b2)`, border: 'none', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: '14px', ...chamferSm }}>
            <CheckCircle style={{ width: 18, height: 18 }} />
            Mark Reviewed
          </button>
          <button onClick={onDismiss} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px', background: colors.glassOverlay, border: `1px solid ${colors.border}`, color: colors.textSecondary, fontWeight: 600, cursor: 'pointer', fontSize: '14px', ...chamferSm }}>
            <XCircle style={{ width: 18, height: 18 }} />
            Dismiss
          </button>
        </div>
      )}
    </motion.div>
  )
}

function DetailRow({ label, value, colors }: { label: string; value: string; colors: ThemeColors }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${colors.border}` }}>
      <span style={{ color: colors.textMuted, fontSize: '13px' }}>{label}</span>
      <span style={{ color: colors.textPrimary, fontSize: '13px', fontWeight: 500 }}>{value}</span>
    </div>
  )
}

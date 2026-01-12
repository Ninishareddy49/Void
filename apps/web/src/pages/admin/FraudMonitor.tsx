import { useEffect, useState } from 'react'
import { ShieldAlert, AlertTriangle, Search } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { api, type Transaction } from '../../services/api'
import { format } from 'date-fns'

export function FraudMonitor() {
  const { colors } = useTheme()
  const [data, setData] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'high_risk' | 'medium_risk'>('all')

  const fetchTransactions = async () => {
    setIsLoading(true)
    try {
      // Fetch recent transactions (limit 100 for now)
      // Ideally we'd filter by isFraud=true on backend
      const response = await api.getTransactions(undefined, 100)
      
      
      // Filter for fraud only or sort by fraud score
      // Map API camelCase to snake_case
      type RawTransaction = Transaction & { isFraud?: boolean; fraudScore?: number }
      const fraudulent = (response.transactions as unknown as RawTransaction[])
        .map(t => ({
             ...t,
             is_fraud: t.isFraud ?? t.is_fraud,
             fraud_score: t.fraudScore ?? t.fraud_score ?? 0
        }))
        .filter(t => t.is_fraud || t.fraud_score > 0.5)
        .sort((a, b) => b.fraud_score - a.fraud_score)
        
      setData(fraudulent)
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  const getRiskLevel = (score: number) => {
    if (score > 0.8) return { label: 'CRITICAL', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' }
    if (score > 0.5) return { label: 'HIGH', color: '#f97316', bg: 'rgba(249, 115, 22, 0.1)' }
    return { label: 'MEDIUM', color: '#eab308', bg: 'rgba(234, 179, 8, 0.1)' }
  }

  const renderTableBody = () => {
    if (isLoading) {
      return (
        <tr><td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: colors.textSecondary }}>Loading incidents...</td></tr>
      )
    }

    if (data.length === 0) {
      return (
        <tr><td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: colors.textSecondary }}>No fraud incidents detected.</td></tr>
      )
    }

    return data.map(tx => {
      const risk = getRiskLevel(tx.fraud_score)
      return (
        <tr key={tx.id} style={{ borderBottom: `1px solid ${colors.border}` }}>
          <td style={{ padding: '16px 24px' }}>
            <span style={{ 
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700,
              color: risk.color, background: risk.bg 
            }}>
              <AlertTriangle size={12} />
              {risk.label}
            </span>
          </td>
          <td style={{ padding: '16px 24px', fontWeight: 600, color: colors.textPrimary }}>
            {(tx.fraud_score * 100).toFixed(0)}%
          </td>
          <td style={{ padding: '16px 24px' }}>
            <div style={{ color: colors.textSecondary, fontFamily: 'monospace', fontSize: '12px' }}>{tx.id.slice(0, 8)}...</div>
            <div style={{ fontSize: '13px', color: colors.textMuted }}>{tx.category}</div>
          </td>
          <td style={{ padding: '16px 24px', fontWeight: 600, color: colors.textPrimary }}>
            {tx.merchant}
          </td>
          <td style={{ padding: '16px 24px', fontWeight: 600, color: colors.textPrimary }}>
            ₹{Math.abs(tx.amount).toFixed(2)}
          </td>
          <td style={{ padding: '16px 24px', color: colors.textSecondary, fontSize: '14px' }}>
            {format(new Date(tx.timestamp), 'MMM d, HH:mm')}
          </td>
          <td style={{ padding: '16px 24px' }}>
            <button style={{ padding: '6px 12px', borderRadius: '6px', border: `1px solid ${colors.border}`, background: 'transparent', color: colors.textPrimary, fontSize: '12px', cursor: 'pointer' }}>
              Review
            </button>
          </td>
        </tr>
      )
    })
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShieldAlert style={{ color: '#f43f5e' }} />
            Fraud Monitor
          </h1>
          <p style={{ color: colors.textSecondary }}>Real-time monitoring of suspicious activities.</p>
        </div>
        <button 
          onClick={fetchTransactions}
          style={{
            padding: '10px 16px', borderRadius: '8px', border: `1px solid ${colors.border}`,
            background: colors.bgSecondary, color: colors.textPrimary, cursor: 'pointer'
          }}
        >
          Refresh
        </button>
      </div>

      <div style={{ background: colors.glassOverlay, border: `1px solid ${colors.border}`, borderRadius: '24px', overflow: 'hidden' }}>
        <div style={{ padding: '20px', borderBottom: `1px solid ${colors.border}`, display: 'flex', gap: '16px' }}>
          <div style={{ position: 'relative', width: '300px' }}>
            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', color: colors.textMuted }} />
            <input 
              placeholder="Search transaction ID..." 
              style={{
                width: '100%', padding: '10px 10px 10px 36px', borderRadius: '8px', border: `1px solid ${colors.border}`,
                background: colors.bgPrimary, color: colors.textPrimary, outline: 'none'
              }} 
            />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setFilter('all')}
              style={{
                padding: '8px 16px', borderRadius: '8px', border: `1px solid ${filter === 'all' ? colors.accent : colors.border}`,
                background: filter === 'all' ? `${colors.accent}10` : 'transparent', 
                color: filter === 'all' ? colors.accent : colors.textSecondary,
                fontSize: '14px', fontWeight: 500, cursor: 'pointer'
              }}
            >
              All Alerts
            </button>
            <button 
              onClick={() => setFilter('high_risk')}
              style={{
                padding: '8px 16px', borderRadius: '8px', border: `1px solid ${filter === 'high_risk' ? '#ef4444' : colors.border}`,
                background: filter === 'high_risk' ? '#ef444410' : 'transparent',
                color: filter === 'high_risk' ? '#ef4444' : colors.textSecondary,
                fontSize: '14px', fontWeight: 500, cursor: 'pointer'
              }}
            >
              High Risk
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${colors.border}`, color: colors.textMuted, fontSize: '12px', textTransform: 'uppercase' }}>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Risk Level</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Score</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Transaction</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Merchant</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Amount</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {renderTableBody()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

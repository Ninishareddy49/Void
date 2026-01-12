import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { ShieldCheck, TrendingUp, RefreshCw, Info, Loader2 } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

// Types for credit score data
interface CreditFactor {
  name: string
  status: string
  impact: string
  description: string
}

interface CreditData {
  score: number
  riskTier: string
  explanation: string
  factors: CreditFactor[]
  recommendations: string[]
}

// Score Gauge Component
function ScoreGauge({ score, isDark }: { score: number; isDark: boolean }) {
  const radius = 120
  const stroke = 15
  const normalizedScore = Math.max(0, Math.min(1, (score - 300) / 550))
  const circumference = 2 * Math.PI * radius
  const arcLength = circumference * 0.75
  const offset = arcLength - (normalizedScore * arcLength)

  const getColor = (s: number) => {
    if (s >= 750) return '#10b981'
    if (s >= 700) return '#3b82f6'
    if (s >= 600) return '#f59e0b'
    return '#ef4444'
  }

  const scoreColor = getColor(score)

  return (
    <div style={{ position: 'relative', width: 300, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="300" height="300" style={{ transform: 'rotate(135deg)' }}>
        <circle
          cx="150"
          cy="150"
          r={radius}
          fill="none"
          stroke={isDark ? '#333' : '#e5e7eb'}
          strokeWidth={stroke}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        <motion.circle
          cx="150"
          cy="150"
          r={radius}
          fill="none"
          stroke={scoreColor}
          strokeWidth={stroke}
          strokeDasharray={`${arcLength} ${circumference}`}
          initial={{ strokeDashoffset: arcLength }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${scoreColor}80)` }}
        />
      </svg>
      <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <motion.span
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          style={{ fontSize: 48, fontWeight: 800, color: scoreColor }}
        >
          {score}
        </motion.span>
        <span style={{ fontSize: 14, color: isDark ? '#a1a1aa' : '#6b7280' }}>out of 850</span>
      </div>
    </div>
  )
}

export default function CreditScore() {
  const { colors, theme } = useTheme()
  const { user } = useAuth()
  const isDark = theme === 'dark'

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [data, setData] = useState<CreditData | null>(null)

  const fetchScore = useCallback(async (refresh = false) => {
    if (!user?.id) return
    setLoading(true)
    setError('')
    try {
      const result = refresh
        ? await api.refreshCreditScore(user.id)
        : await api.getCreditScore(user.id)
      
      // Normalize the response (handle both camelCase and snake_case)
      setData({
        score: result.score || 650,
        riskTier: result.riskTier || 'FAIR',
        explanation: result.explanation || 'Your credit score is based on your transaction history.',
        factors: result.factors || [],
        recommendations: result.recommendations || []
      })
    } catch (err) {
      console.error('Credit score fetch error:', err)
      setError('Failed to load credit score. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    fetchScore()
  }, [fetchScore])

  // Badge colors based on risk tier
  const getBadgeColors = (tier: string) => {
    const t = tier?.toUpperCase() || ''
    if (t.includes('EXCELLENT')) return { bg: '#d1fae5', text: '#059669' }
    if (t.includes('GOOD')) return { bg: '#dbeafe', text: '#2563eb' }
    if (t.includes('FAIR')) return { bg: '#fef3c7', text: '#d97706' }
    return { bg: '#fee2e2', text: '#dc2626' }
  }

  const badgeColors = data ? getBadgeColors(data.riskTier) : { bg: '#e5e7eb', text: '#6b7280' }

  const cardStyle: React.CSSProperties = {
    background: colors.bgCard,
    border: `1px solid ${colors.border}`,
    borderRadius: 16,
    padding: 24,
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary, display: 'flex', alignItems: 'center', gap: 12 }}>
            Credit Score <ShieldCheck size={28} color={colors.accent} />
          </h1>
          <p style={{ color: colors.textMuted }}>AI-powered behavioral credit assessment</p>
        </div>
        <button
          onClick={() => fetchScore(true)}
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 20px',
            background: colors.glassOverlay,
            border: `1px solid ${colors.border}`,
            borderRadius: 8,
            color: colors.textSecondary,
            cursor: loading ? 'wait' : 'pointer',
          }}
        >
          <RefreshCw size={18} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
          Recalculate
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div style={{ padding: 16, background: '#fee2e2', color: '#dc2626', borderRadius: 8, marginBottom: 24 }}>
          {error}
        </div>
      )}

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: loading ? '1fr' : 'minmax(320px, 1fr) 2fr', gap: 24 }}>
        
        {/* Score Card */}
        <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {loading ? (
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Loader2 size={40} color={colors.accent} style={{ animation: 'spin 1s linear infinite' }} />
            </div>
          ) : data ? (
            <>
              <ScoreGauge score={data.score} isDark={isDark} />
              <div style={{ marginTop: -32, textAlign: 'center' }}>
                <span style={{
                  padding: '6px 16px',
                  borderRadius: 20,
                  background: badgeColors.bg,
                  color: badgeColors.text,
                  fontWeight: 700,
                  fontSize: 14,
                }}>
                  {data.riskTier.replace(/_/g, ' ')}
                </span>
                <p style={{ marginTop: 16, color: colors.textSecondary, fontSize: 15, lineHeight: 1.5 }}>
                  {data.explanation}
                </p>
              </div>
            </>
          ) : null}
        </div>

        {/* Right Column: Factors & Recommendations */}
        {!loading && data && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            
            {/* Impact Factors */}
            <div style={cardStyle}>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: colors.textPrimary, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp size={20} /> Impact Factors
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.factors.length > 0 ? data.factors.map((factor, idx) => (
                  <motion.div
                    key={factor.name || idx}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      padding: 12, background: colors.bgElevated, borderRadius: 12,
                    }}
                  >
                    <div style={{
                      width: 40, height: 40, borderRadius: 10,
                      background: factor.impact?.startsWith('+') ? '#d1fae5' : '#fee2e2',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: factor.impact?.startsWith('+') ? '#059669' : '#dc2626',
                      fontWeight: 700, fontSize: 14,
                    }}>
                      {factor.impact || '–'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: 0, fontSize: 15, color: colors.textPrimary, fontWeight: 600 }}>{factor.name}</h4>
                      <p style={{ margin: 0, fontSize: 13, color: colors.textMuted }}>{factor.description}</p>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: factor.status === 'Excellent' ? '#10b981' : colors.textSecondary }}>
                      {factor.status}
                    </span>
                  </motion.div>
                )) : (
                  <p style={{ color: colors.textMuted }}>No factors available.</p>
                )}
              </div>
            </div>

            {/* Recommendations */}
            <div style={cardStyle}>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: colors.textPrimary, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Info size={20} /> AI Recommendations
              </h3>
              <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.recommendations.length > 0 ? data.recommendations.map((rec, idx) => (
                  <li key={idx} style={{ color: colors.textSecondary, fontSize: 14, lineHeight: 1.5 }}>
                    {rec}
                  </li>
                )) : (
                  <li style={{ color: colors.textMuted }}>No recommendations at this time.</li>
                )}
              </ul>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

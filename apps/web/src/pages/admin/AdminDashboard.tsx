import { useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Activity, ShieldAlert, DollarSign, Play, Cpu, Loader2 } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export function AdminDashboard() {
  const { colors } = useTheme()

  const stats = [
    { label: 'Total Users', value: '24', change: '+12%', icon: Users },
    { label: 'Total Transactions', value: '1,429', change: '+23%', icon: Activity },
    { label: 'Fraud Alerts', value: '12', change: '+5%', icon: ShieldAlert, alert: true },
    { label: 'System Volume', value: '₹2.4M', change: '+18%', icon: DollarSign },
  ]

  return (
    <div style={{ paddingBottom: '40px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>
          Admin Overview
        </h1>
        <p style={{ color: colors.textSecondary }}>System performance and user statistics</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '40px' }}>
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              style={{
                background: colors.glassOverlay,
                border: `1px solid ${colors.border}`,
                borderRadius: '24px',
                padding: '24px',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '12px',
                  background: stat.alert ? 'rgba(244, 63, 94, 0.1)' : 'rgba(0, 150, 255, 0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: stat.alert ? '#f43f5e' : '#0096FF'
                }}>
                  <Icon size={20} />
                </div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 8px', borderRadius: '12px' }}>
                  {stat.change}
                </span>
              </div>
              <h3 style={{ fontSize: '24px', fontWeight: 700, color: colors.textPrimary, marginBottom: '4px' }}>
                {stat.value}
              </h3>
              <p style={{ fontSize: '14px', color: colors.textMuted }}>{stat.label}</p>
            </motion.div>
          )
        })}
      </div>

      {/* System Tools Section */}
      <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.textPrimary, marginBottom: '16px' }}>
        System Diagnostics
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
        <GeminiHealthWidget colors={colors} />
        {/* Placeholder for database health */}
        <div style={{
          background: colors.glassOverlay,
          border: `1px solid ${colors.border}`,
          borderRadius: '24px',
          padding: '24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: colors.textMuted
        }}>
          Database Health (Coming Soon)
        </div>
      </div>
    </div>
  )
}

function GeminiHealthWidget({ colors }: { colors: any }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [result, setResult] = useState<{ latency: number; response: string } | null>(null)

  const runTest = async () => {
    setStatus('loading')
    setResult(null)
    try {
      const start = Date.now()
      const res = await fetch('http://127.0.0.1:3001/health/test-ai', { method: 'POST' })
      const data = await res.json()
      
      if (data.status === 'ok') {
        setStatus('success')
        setResult({ latency: data.latency, response: data.response })
      } else {
        throw new Error(data.message)
      }
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }

  return (
    <div style={{
      background: colors.glassOverlay,
      border: `1px solid ${colors.border}`,
      borderRadius: '24px',
      padding: '24px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{
            padding: '10px', borderRadius: '12px',
            background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6'
          }}>
            <Cpu size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: colors.textPrimary, margin: 0 }}>Gemini AI Engine</h3>
            <p style={{ fontSize: '12px', color: colors.textMuted, margin: 0 }}>Connectivity & Control</p>
          </div>
        </div>
        
        {/* Master Switch */}
        <AiMasterSwitch colors={colors} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={runTest}
          disabled={status === 'loading'}
          style={{
            background: colors.textPrimary,
            color: colors.bgPrimary,
            border: 'none',
            padding: '10px 20px',
            borderRadius: '12px',
            fontSize: '14px', fontWeight: 600,
            cursor: status === 'loading' ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', gap: '8px',
            opacity: status === 'loading' ? 0.7 : 1
          }}
        >
          {status === 'loading' ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} />}
          Run Diagnostics
        </button>

        {result && (
          <div style={{ display: 'flex', gap: '16px' }}>
             <div style={{ display: 'flex', flexDirection: 'column' }}>
               <span style={{ fontSize: '10px', textTransform: 'uppercase', color: colors.textMuted, fontWeight: 700 }}>Latency</span>
               <span style={{ fontSize: '14px', fontWeight: 600, color: colors.textPrimary }}>{result.latency}ms</span>
             </div>
             <div style={{ display: 'flex', flexDirection: 'column' }}>
               <span style={{ fontSize: '10px', textTransform: 'uppercase', color: colors.textMuted, fontWeight: 700 }}>Response</span>
               <span style={{ fontSize: '14px', fontWeight: 600, color: colors.textPrimary }}>"{result.response}"</span>
             </div>
          </div>
        )}
      </div>
    </div>
  )
}

function AiMasterSwitch({ colors }: { colors: any }) {
  const [enabled, setEnabled] = useState(true)
  const [loading, setLoading] = useState(false)

  const toggle = async () => {
    setLoading(true)
    try {
      // Optimistic update
      const newState = !enabled
      setEnabled(newState)
      
      await fetch('http://127.0.0.1:3001/health/toggle-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: newState })
      })
    } catch (err) {
      console.error(err)
      setEnabled(!enabled) // Revert
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '6px 12px', borderRadius: '20px',
        border: `1px solid ${enabled ? '#10b981' : colors.border}`,
        background: enabled ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
        cursor: 'pointer', transition: 'all 0.2s'
      }}
    >
      <div style={{
        width: '8px', height: '8px', borderRadius: '50%',
        background: enabled ? '#10b981' : colors.textMuted
      }} />
      <span style={{ fontSize: '12px', fontWeight: 600, color: enabled ? '#10b981' : colors.textMuted }}>
        {enabled ? 'AI ENABLED' : 'AI DISABLED'}
      </span>
    </button>
  )
}

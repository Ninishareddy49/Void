import { motion } from 'framer-motion'
import { Users, Activity, ShieldAlert, DollarSign } from 'lucide-react'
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

      {/* Placeholder for more content */}
      <div style={{
        background: colors.glassOverlay,
        border: `1px solid ${colors.border}`,
        borderRadius: '24px',
        padding: '32px',
        textAlign: 'center',
        color: colors.textMuted
      }}>
        <p>More detailed analytics and system logs coming soon.</p>
      </div>
    </div>
  )
}

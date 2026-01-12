import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  TrendingUp,
  Shield,
  CreditCard,
  PiggyBank,
  Receipt,
  Settings,
  HelpCircle,
  Sparkles,
  ChevronRight,
  LogOut
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

const chamferSm = {
  clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)'
}

const navigationItems = [
  { 
    section: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: TrendingUp, label: 'Analytics', path: '/dashboard/analytics', badge: 'Soon' },
    ]
  },
  {
    section: 'Financial',
    items: [
      { icon: Shield, label: 'Fraud Alerts', path: '/dashboard/fraud' }, // ENABLED NOW
      { icon: CreditCard, label: 'Credit Score', path: '/dashboard/credit', badge: 'Soon' },
      { icon: PiggyBank, label: 'Investments', path: '/dashboard/investments', badge: 'Soon' },
      { icon: Receipt, label: 'Subscriptions', path: '/dashboard/subscriptions', badge: 'Soon' },
    ]
  }
]

const bottomItems = [
  { icon: Settings, label: 'Settings', path: '/settings' },
  { icon: HelpCircle, label: 'Help & Support', path: '/help' },
]

export function Sidebar() {
  const location = useLocation()
  const { colors, theme } = useTheme()

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0, width: '280px',
      backgroundColor: colors.bgSecondary, borderRight: `1px solid ${colors.border}`,
      display: 'flex', flexDirection: 'column', zIndex: 50
    }}>
      {/* Logo */}
      <div style={{ height: '80px', padding: '0 32px', display: 'flex', alignItems: 'center', borderBottom: `1px solid ${colors.border}` }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '16px', textDecoration: 'none' }}>
          <div style={{
            width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `linear-gradient(135deg, ${colors.accentLight}, ${colors.accent})`,
            boxShadow: theme === 'dark' ? `0 8px 24px ${colors.accentGlow}` : 'none',
            clipPath: 'polygon(10px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px), 0 10px)'
          }}>
            <Sparkles style={{ width: 24, height: 24, color: 'white' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 700, color: colors.textPrimary, letterSpacing: '-0.02em' }}>Visnova</h1>
            <p style={{ fontSize: '10px', color: colors.textMuted, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.1em' }}>FinTech Platform</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '32px 20px', overflowY: 'auto' }}>
        {navigationItems.map((group, groupIdx) => (
          <div key={group.section} style={{ marginBottom: groupIdx < navigationItems.length - 1 ? '32px' : 0 }}>
            <h3 style={{ padding: '0 16px', marginBottom: '16px', fontSize: '10px', fontWeight: 700, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.2em' }}>
              {group.section}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {group.items.map((item, index) => {
                const isActive = location.pathname === item.path
                const Icon = item.icon
                const hasBadge = !!item.badge
                
                return (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 + 0.1 }}
                  >
                    <Link
                      to={hasBadge ? '#' : item.path}
                      style={{
                        position: 'relative', display: 'flex', alignItems: 'center', gap: '16px',
                        padding: '14px 16px', textDecoration: 'none',
                        background: isActive ? colors.accentGlow : 'transparent',
                        color: isActive ? colors.accent : colors.textSecondary,
                        opacity: hasBadge ? 0.5 : 1,
                        cursor: hasBadge ? 'not-allowed' : 'pointer',
                        ...chamferSm
                      }}
                    >
                      {isActive && <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: '3px', height: '24px', background: colors.accent }} />}
                      <div style={{
                        width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: isActive ? `${colors.accent}30` : colors.glassOverlay,
                        color: isActive ? colors.accent : colors.textMuted,
                        clipPath: 'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)'
                      }}>
                        <Icon style={{ width: 20, height: 20 }} />
                      </div>
                      <span style={{ flex: 1, fontWeight: 500, fontSize: '14px' }}>{item.label}</span>
                      {hasBadge && (
                        <span style={{ padding: '4px 8px', fontSize: '9px', fontWeight: 700, background: colors.glassOverlay, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {item.badge}
                        </span>
                      )}
                      {isActive && <ChevronRight style={{ width: 16, height: 16, color: `${colors.accent}99` }} />}
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Divider */}
      <div style={{ margin: '0 24px', height: '1px', background: `linear-gradient(90deg, transparent, ${colors.borderLight}, transparent)` }} />

      {/* Bottom Section */}
      <div style={{ padding: '16px 20px' }}>
        {bottomItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex', alignItems: 'center', gap: '16px',
                padding: '14px 16px', marginBottom: '8px', textDecoration: 'none',
                color: colors.textMuted,
                ...chamferSm
              }}
            >
              <Icon style={{ width: 20, height: 20 }} />
              <span style={{ fontWeight: 500, fontSize: '14px' }}>{item.label}</span>
            </Link>
          )
        })}
      </div>

      {/* User Profile */}
      <div style={{ padding: '20px', borderTop: `1px solid ${colors.border}` }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '16px',
          padding: '16px', background: colors.glassOverlay, cursor: 'pointer',
          clipPath: 'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)'
        }}>
          <div style={{
            width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `linear-gradient(135deg, ${colors.accentLight}, ${colors.accent})`,
            color: 'white', fontWeight: 700, fontSize: '16px',
            boxShadow: theme === 'dark' ? `0 4px 16px ${colors.accentGlow}` : 'none',
            clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)'
          }}>
            D
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontWeight: 600, color: colors.textPrimary, fontSize: '14px' }}>Demo User</p>
            <p style={{ fontSize: '12px', color: colors.textMuted }}>user@visnova.io</p>
          </div>
          <button style={{ padding: '8px', background: 'transparent', border: 'none', color: colors.textMuted, cursor: 'pointer' }}>
            <LogOut style={{ width: 16, height: 16 }} />
          </button>
        </div>
      </div>
    </aside>
  )
}

import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Zap,
  ShieldAlert,
  Users,
  LogOut,
  ChevronRight,
  Database,
  type LucideIcon
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'

const chamferSm = {
  clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)'
}

interface NavigationItem {
  icon: LucideIcon;
  label: string;
  path: string;
  badge?: string;
}

const navigationItems: { section: string; items: NavigationItem[] }[] = [
  { 
    section: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    ]
  },
  {
    section: 'Tools',
    items: [
      { icon: Zap, label: 'Generator', path: '/admin/generator' },
      { icon: ShieldAlert, label: 'Fraud Monitor', path: '/admin/fraud' },
    ]
  },
  {
    section: 'Management',
    items: [
      { icon: Users, label: 'Users', path: '/admin/users', badge: 'Soon' },
      { icon: Database, label: 'System Data', path: '/admin/data', badge: 'Soon' },
    ]
  }
]

export function AdminSidebar() {
  const location = useLocation()
  const { colors, theme } = useTheme()
  const { logout } = useAuth()

  // Use a distinct accent color for Admin (e.g., Red/Pink/Rose)
  const adminColors = {
    ...colors,
    accent: '#f43f5e', // Rose-500
    accentLight: '#fb7185', // Rose-400
    accentGlow: 'rgba(244, 63, 94, 0.15)',
  }

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0, width: '280px',
      backgroundColor: adminColors.bgSecondary, borderRight: `1px solid ${adminColors.border}`,
      display: 'flex', flexDirection: 'column', zIndex: 50
    }}>
      {/* Logo */}
      <div style={{ height: '80px', padding: '0 32px', display: 'flex', alignItems: 'center', borderBottom: `1px solid ${adminColors.border}` }}>
        <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '16px', textDecoration: 'none' }}>
          <div style={{
            width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `linear-gradient(135deg, ${adminColors.accentLight}, ${adminColors.accent})`,
            boxShadow: theme === 'dark' ? `0 8px 24px ${adminColors.accentGlow}` : 'none',
            clipPath: 'polygon(10px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px), 0 10px)'
          }}>
            <ShieldAlert style={{ width: 24, height: 24, color: 'white' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 700, color: adminColors.textPrimary, letterSpacing: '-0.02em' }}>Admin</h1>
            <p style={{ fontSize: '10px', color: adminColors.textMuted, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Portal</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '32px 20px', overflowY: 'auto' }}>
        {navigationItems.map((group, groupIdx) => (
          <div key={group.section} style={{ marginBottom: groupIdx < navigationItems.length - 1 ? '32px' : 0 }}>
            <h3 style={{ padding: '0 16px', marginBottom: '16px', fontSize: '10px', fontWeight: 700, color: adminColors.textMuted, textTransform: 'uppercase', letterSpacing: '0.2em' }}>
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
                        background: isActive ? adminColors.accentGlow : 'transparent',
                        color: isActive ? adminColors.accent : adminColors.textSecondary,
                        opacity: hasBadge ? 0.5 : 1,
                        cursor: hasBadge ? 'not-allowed' : 'pointer',
                        ...chamferSm
                      }}
                    >
                      {isActive && <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: '3px', height: '24px', background: adminColors.accent }} />}
                      <div style={{
                        width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: isActive ? `${adminColors.accent}30` : adminColors.glassOverlay,
                        color: isActive ? adminColors.accent : adminColors.textMuted,
                        clipPath: 'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)'
                      }}>
                        <Icon style={{ width: 20, height: 20 }} />
                      </div>
                      <span style={{ flex: 1, fontWeight: 500, fontSize: '14px' }}>{item.label}</span>
                      {hasBadge && (
                        <span style={{ padding: '4px 8px', fontSize: '9px', fontWeight: 700, background: adminColors.glassOverlay, color: adminColors.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {item.badge}
                        </span>
                      )}
                      {isActive && <ChevronRight style={{ width: 16, height: 16, color: `${adminColors.accent}99` }} />}
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Info / Logout - using regular colors for consistency */}
      <div style={{ padding: '20px', borderTop: `1px solid ${adminColors.border}` }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '16px',
          padding: '16px', background: adminColors.glassOverlay,
          clipPath: 'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)'
        }}>
          <div style={{
            width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `linear-gradient(135deg, ${adminColors.accentLight}, ${adminColors.accent})`,
            color: 'white', fontWeight: 700, fontSize: '16px',
            boxShadow: theme === 'dark' ? `0 4px 16px ${adminColors.accentGlow}` : 'none',
            clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)'
          }}>
            A
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontWeight: 600, color: adminColors.textPrimary, fontSize: '14px' }}>Admin User</p>
            <Link to="/dashboard" style={{ fontSize: '12px', color: adminColors.accent, textDecoration: 'none' }}>Back to App</Link>
          </div>
          <button 
            onClick={logout}
            style={{ padding: '8px', background: 'transparent', border: 'none', color: adminColors.textMuted, cursor: 'pointer' }}
          >
            <LogOut style={{ width: 16, height: 16 }} />
          </button>
        </div>
      </div>
    </aside>
  )
}

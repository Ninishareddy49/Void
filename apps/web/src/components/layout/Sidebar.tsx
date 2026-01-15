import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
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
  LogOut,
  MessageCircle,
  ChevronDown,
  Plus,
  Droplets,
  Clock,
  Newspaper
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'

const navigationItems = [
  { 
    section: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: TrendingUp, label: 'Analytics', path: '/dashboard/analytics' },
    ]
  },
  {
    section: 'Financial',
    items: [
      { icon: Shield, label: 'Fraud Alerts', path: '/dashboard/fraud' },
      { icon: CreditCard, label: 'Credit Score', path: '/dashboard/credit' },
      { icon: PiggyBank, label: 'Investments', path: '/dashboard/investments' },
      { icon: Receipt, label: 'Subscriptions', path: '/dashboard/subscriptions' },
    ]
  },
  {
    section: 'Insights',
    items: [
      { icon: Newspaper, label: 'News Hub', path: '/dashboard/news' },
      { icon: Droplets, label: 'Money Flow', path: '/dashboard/money-flow' },
      { icon: Clock, label: 'What-If Machine', path: '/dashboard/what-if' },
    ]
  }
]

const bottomItems = [
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
  { icon: HelpCircle, label: 'Help', path: '/help' },
]

interface ChatSession {
  id: string
  title: string
  updatedAt: string
}

export function Sidebar() {
  const location = useLocation()
  const { colors } = useTheme()
  const { user, logout } = useAuth()
  
  const [isAiExpanded, setIsAiExpanded] = useState(true)
  const [sessions, setSessions] = useState<ChatSession[]>([])

  const fetchSessions = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/chat/sessions?userId=${user?.id}`)
      if (response.ok) {
        const data = await response.json()
        setSessions(data)
      }
    } catch (error) {
      console.error('Failed to fetch chat sessions:', error)
    }
  }

  useEffect(() => {
    if (user?.id) {
      fetchSessions()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0, width: '240px',
      backgroundColor: colors.bgSecondary, borderRight: `1px solid ${colors.border}`,
      display: 'flex', flexDirection: 'column', zIndex: 50
    }}>
      {/* Logo - Compact */}
      <div style={{ height: '56px', padding: '0 16px', display: 'flex', alignItems: 'center', borderBottom: `1px solid ${colors.border}` }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
          <div style={{
            width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `linear-gradient(135deg, ${colors.accentLight}, ${colors.accent})`,
            borderRadius: 8,
          }}>
            <Sparkles style={{ width: 18, height: 18, color: 'white' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '16px', fontWeight: 700, color: colors.textPrimary }}>Void</h1>
            <p style={{ fontSize: '9px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>FinTech</p>
          </div>
        </Link>
      </div>

      {/* Navigation - Compact */}
      <nav style={{ flex: 1, padding: '12px 12px', overflowY: 'auto' }}>
        
        {/* Void AI Section with Dropdown */}
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ padding: '0 8px', marginBottom: '8px', fontSize: '10px', fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Assistant
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <button
              onClick={() => setIsAiExpanded(!isAiExpanded)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '8px 10px', width: '100%',
                background: location.pathname.includes('/ai-chat') ? colors.accentGlow : 'transparent',
                border: 'none', borderRadius: 6,
                color: location.pathname.includes('/ai-chat') ? colors.accent : colors.textSecondary,
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <MessageCircle style={{ width: 18, height: 18 }} />
              <span style={{ flex: 1, fontWeight: 600, fontSize: '13px' }}>Void AI</span>
              <ChevronDown 
                style={{ 
                  width: 14, height: 14, 
                  transform: isAiExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                  transition: 'transform 0.2s'
                }} 
              />
            </button>

            <AnimatePresence>
              {isAiExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  style={{ overflow: 'hidden', paddingLeft: 12 }}
                >
                  <Link
                    to="/dashboard/ai-chat"
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 10px',
                      textDecoration: 'none',
                      color: colors.accent,
                      fontSize: '12px',
                      fontWeight: 500,
                      marginBottom: 4
                    }}
                  >
                    <Plus size={14} />
                    New Chat
                  </Link>

                  {sessions.slice(0, 5).map(session => (
                    <Link
                      key={session.id}
                      to={`/dashboard/ai-chat?sessionId=${session.id}`}
                      style={{
                        display: 'block',
                        padding: '6px 10px',
                        textDecoration: 'none',
                        color: location.search.includes(session.id) ? colors.textPrimary : colors.textMuted,
                        fontSize: '12px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        borderRadius: 4,
                        background: location.search.includes(session.id) ? colors.bgElevated : 'transparent'
                      }}
                    >
                      {session.title}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {navigationItems.map((group, groupIdx) => (
          <div key={group.section} style={{ marginBottom: groupIdx < navigationItems.length - 1 ? '16px' : 0 }}>
            <h3 style={{ padding: '0 8px', marginBottom: '8px', fontSize: '10px', fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {group.section}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {group.items.map((item) => {
                const isActive = location.pathname === item.path
                const Icon = item.icon
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '8px 10px', textDecoration: 'none', borderRadius: 6,
                      background: isActive ? colors.accentGlow : 'transparent',
                      color: isActive ? colors.accent : colors.textSecondary,
                      transition: 'background 0.15s',
                    }}
                  >
                    <Icon style={{ width: 18, height: 18, flexShrink: 0 }} />
                    <span style={{ flex: 1, fontWeight: 500, fontSize: '13px' }}>{item.label}</span>
                    {isActive && <ChevronRight style={{ width: 14, height: 14, color: colors.accent }} />}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Items - Compact */}
      <div style={{ padding: '8px 12px', borderTop: `1px solid ${colors.border}` }}>
        {bottomItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '8px 10px', marginBottom: '2px', textDecoration: 'none',
                color: colors.textMuted, borderRadius: 6,
              }}
            >
              <Icon style={{ width: 16, height: 16 }} />
              <span style={{ fontWeight: 500, fontSize: '13px' }}>{item.label}</span>
            </Link>
          )
        })}
      </div>

      {/* User Profile - Compact */}
      <div style={{ padding: '12px', borderTop: `1px solid ${colors.border}` }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '10px', background: colors.glassOverlay, borderRadius: 8,
        }}>
          <div style={{
            width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `linear-gradient(135deg, ${colors.accentLight}, ${colors.accent})`,
            color: 'white', fontWeight: 700, fontSize: '13px', borderRadius: 6,
          }}>
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontWeight: 600, color: colors.textPrimary, fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || 'User'}</p>
            <p style={{ fontSize: '11px', color: colors.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email || 'user@void.io'}</p>
          </div>
          <button 
            onClick={logout}
            title="Logout"
            style={{ padding: '6px', background: 'transparent', border: 'none', color: colors.textMuted, cursor: 'pointer', borderRadius: 4 }}
          >
            <LogOut style={{ width: 14, height: 14 }} />
          </button>
        </div>
      </div>
    </aside>
  )
}

import { Search, Bell, Plus, Moon, Sun, Command, Menu } from 'lucide-react'
import { motion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'

const chamferSm = {
  clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)'
}

interface HeaderProps {
  isMobile?: boolean
  onMenuClick?: () => void
}

export function Header({ isMobile = false, onMenuClick }: HeaderProps) {
  const { colors, isDark, toggleTheme } = useTheme()

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'sticky', top: 0, zIndex: 40,
        height: isMobile ? '60px' : '80px', 
        padding: isMobile ? '0 16px' : '0 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: '12px',
        backgroundColor: colors.glassBg, backdropFilter: 'blur(24px)',
        borderBottom: `1px solid ${colors.border}`
      }}
    >
      {/* Left: Menu + Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
        {/* Hamburger Menu (Mobile/Tablet) */}
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            style={{
              width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: colors.glassOverlay, border: `1px solid ${colors.border}`,
              color: colors.textSecondary, cursor: 'pointer',
              ...chamferSm
            }}
          >
            <Menu size={20} />
          </button>
        )}

        {/* Search */}
        <div style={{ position: 'relative', flex: 1, maxWidth: isMobile ? '100%' : '400px' }}>
          <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: colors.textMuted }}>
            <Search style={{ width: 18, height: 18 }} />
          </div>
          <input
            type="text"
            placeholder={isMobile ? "Search..." : "Search transactions, accounts..."}
            style={{
              width: '100%', height: isMobile ? '40px' : '48px', paddingLeft: '48px', paddingRight: isMobile ? '16px' : '80px',
              background: colors.glassOverlay, border: `1px solid ${colors.border}`,
              color: colors.textPrimary, fontSize: '14px', outline: 'none',
              ...chamferSm
            }}
          />
          {!isMobile && (
            <div style={{
              position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)',
              display: 'flex', alignItems: 'center', gap: '4px',
              padding: '4px 8px', background: colors.glassOverlay,
              color: colors.textMuted, fontSize: '10px', fontWeight: 500,
              clipPath: 'polygon(4px 0, calc(100% - 4px) 0, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 0 calc(100% - 4px), 0 4px)'
            }}>
              <Command style={{ width: 12, height: 12 }} />
              <span>K</span>
            </div>
          )}
        </div>
      </div>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '12px' }}>
        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          style={{
            width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: colors.glassOverlay, border: `1px solid ${colors.border}`, 
            color: colors.textSecondary, cursor: 'pointer',
            ...chamferSm
          }}
          title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
          {isDark ? <Sun style={{ width: 20, height: 20 }} /> : <Moon style={{ width: 20, height: 20 }} />}
        </button>

        {/* Notifications */}
        <button style={{
          position: 'relative', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'transparent', border: 'none', color: colors.textMuted, cursor: 'pointer',
          ...chamferSm
        }}>
          <Bell style={{ width: 20, height: 20 }} />
          <span style={{
            position: 'absolute', top: '8px', right: '8px', width: '10px', height: '10px',
            background: colors.accent, border: `2px solid ${colors.bgPrimary}`, borderRadius: '50%'
          }} />
        </button>

        {/* Divider & New Transaction (Desktop only) */}
        {!isMobile && (
          <>
            <div style={{ width: '1px', height: '32px', margin: '0 12px', background: colors.borderLight }} />
            <button style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              height: '48px', padding: '0 24px',
              background: `linear-gradient(135deg, ${colors.accent}, ${isDark ? '#0891b2' : '#0e7490'})`,
              border: 'none', color: 'white', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              ...chamferSm
            }}>
              <Plus style={{ width: 18, height: 18 }} />
              <span>New Transaction</span>
            </button>
          </>
        )}
      </div>
    </motion.header>
  )
}

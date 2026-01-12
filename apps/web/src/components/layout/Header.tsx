import { Search, Bell, Plus, Moon, Sun, Command } from 'lucide-react'
import { motion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'

const chamferSm = {
  clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)'
}

export function Header() {
  const { colors, theme, toggleTheme } = useTheme()

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'sticky', top: 0, zIndex: 40,
        height: '80px', padding: '0 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        backgroundColor: colors.glassBg, backdropFilter: 'blur(24px)',
        borderBottom: `1px solid ${colors.border}`
      }}
    >
      {/* Search */}
      <div style={{ position: 'relative', width: '400px' }}>
        <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: colors.textMuted }}>
          <Search style={{ width: 18, height: 18 }} />
        </div>
        <input
          type="text"
          placeholder="Search transactions, accounts..."
          style={{
            width: '100%', height: '48px', paddingLeft: '48px', paddingRight: '80px',
            background: colors.glassOverlay, border: `1px solid ${colors.border}`,
            color: colors.textPrimary, fontSize: '14px', outline: 'none',
            ...chamferSm
          }}
        />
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
      </div>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          style={{
            width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: colors.glassOverlay, border: `1px solid ${colors.border}`, 
            color: colors.textSecondary, cursor: 'pointer',
            ...chamferSm
          }}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun style={{ width: 20, height: 20 }} /> : <Moon style={{ width: 20, height: 20 }} />}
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

        {/* Divider */}
        <div style={{ width: '1px', height: '32px', margin: '0 12px', background: colors.borderLight }} />

        {/* New Transaction */}
        <button style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          height: '48px', padding: '0 24px',
          background: `linear-gradient(135deg, ${colors.accent}, ${theme === 'dark' ? '#0891b2' : '#0e7490'})`,
          border: 'none', color: 'white', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
          ...chamferSm
        }}>
          <Plus style={{ width: 18, height: 18 }} />
          <span>New Transaction</span>
        </button>
      </div>
    </motion.header>
  )
}

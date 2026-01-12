import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { useTheme } from '../../context/ThemeContext'

export function Layout() {
  const { colors, theme } = useTheme()

  return (
    <div style={{ minHeight: '100vh', backgroundColor: colors.bgPrimary }}>
      {/* Background ambient glow */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
        {theme === 'dark' ? (
          <>
            <div style={{
              position: 'absolute', top: 0, right: 0, width: '60%', height: '60%',
              background: `radial-gradient(ellipse at top right, ${colors.accentGlow} 0%, transparent 60%)`,
              filter: 'blur(100px)'
            }} />
            <div style={{
              position: 'absolute', bottom: 0, left: '25%', width: '50%', height: '50%',
              background: `radial-gradient(ellipse at bottom, ${colors.accentGlow} 0%, transparent 60%)`,
              filter: 'blur(80px)', opacity: 0.6
            }} />
          </>
        ) : (
          <div style={{
            position: 'absolute', top: 0, right: 0, width: '100%', height: '100%',
            background: `linear-gradient(135deg, ${colors.bgPrimary} 0%, ${colors.bgSecondary} 100%)`
          }} />
        )}
      </div>

      {/* Sidebar - Fixed position on left */}
      <Sidebar />
      
      {/* Main Content - Proper spacing from sidebar */}
      <div style={{ marginLeft: '240px', minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 10 }}>
        {/* Header */}
        <Header />
        
        {/* Main Content Area with generous padding */}
        <main style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

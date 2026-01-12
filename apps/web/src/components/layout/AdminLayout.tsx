import { Outlet } from 'react-router-dom'
import { AdminSidebar } from './AdminSidebar'
import { Header } from './Header'
import { useTheme } from '../../context/ThemeContext'

export function AdminLayout() {
  const { colors, theme } = useTheme()

  return (
    <div style={{ minHeight: '100vh', backgroundColor: colors.bgPrimary }}>
      {/* Background ambient glow - Red/Rose for Admin */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
        {theme === 'dark' ? (
          <>
            <div style={{
              position: 'absolute', top: 0, right: 0, width: '60%', height: '60%',
              background: `radial-gradient(ellipse at top right, rgba(244, 63, 94, 0.15) 0%, transparent 60%)`, // Rose glow
              filter: 'blur(100px)'
            }} />
            <div style={{
              position: 'absolute', bottom: 0, left: '25%', width: '50%', height: '50%',
              background: `radial-gradient(ellipse at bottom, rgba(244, 63, 94, 0.1) 0%, transparent 60%)`,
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

      {/* Admin Sidebar */}
      <AdminSidebar />
      
      {/* Main Content */}
      <div style={{ marginLeft: '280px', minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 10 }}>
        {/* Reuse Header but maybe we should make an AdminHeader later. For now standard header is fine */}
        <Header />
        
        {/* Main Content Area */}
        <main style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

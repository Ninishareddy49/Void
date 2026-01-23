import { useState, createContext, useContext } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { useTheme } from '../../context/ThemeContext'
import { useIsMobile, useIsTablet } from '../../hooks/useMediaQuery'

// Sidebar context for controlling open/close state
interface SidebarContextType {
  isOpen: boolean
  toggle: () => void
  close: () => void
}

const SidebarContext = createContext<SidebarContextType>({ isOpen: false, toggle: () => {}, close: () => {} })
export const useSidebar = () => useContext(SidebarContext)

export function Layout() {
  const { colors, isDark } = useTheme()
  const isMobile = useIsMobile()
  const isTablet = useIsTablet()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen)
  const closeSidebar = () => setSidebarOpen(false)

  // Pages that need full-width layout without padding
  const isFullWidthPage = location.pathname.includes('/fraud')

  // Determine sidebar width and main content margin
  const sidebarWidth = isMobile ? 0 : isTablet ? 60 : 240
  const showOverlay = isMobile && sidebarOpen


  return (
    <SidebarContext.Provider value={{ isOpen: sidebarOpen, toggle: toggleSidebar, close: closeSidebar }}>
      <div style={{ minHeight: '100vh', backgroundColor: colors.bgPrimary }}>
        {/* Background ambient glow */}
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
          {isDark ? (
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

        {/* Mobile overlay */}
        {showOverlay && (
          <div 
            onClick={closeSidebar}
            style={{ 
              position: 'fixed', inset: 0, 
              background: 'rgba(0,0,0,0.5)', 
              zIndex: 45,
              backdropFilter: 'blur(4px)'
            }} 
          />
        )}

        {/* Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen} 
          isMobile={isMobile} 
          isTablet={isTablet}
          onClose={closeSidebar} 
        />
        
        {/* Main Content */}
        <div style={{ 
          marginLeft: isMobile ? 0 : sidebarWidth, 
          minHeight: '100vh', 
          display: 'flex', 
          flexDirection: 'column', 
          position: 'relative', 
          zIndex: 10,
          transition: 'margin-left 0.3s ease'
        }}>
          {/* Header */}
          <Header isMobile={isMobile} onMenuClick={toggleSidebar} />
          
          {/* Main Content Area */}
          <main style={{ 
            flex: 1, 
            padding: isFullWidthPage ? 0 : (isMobile ? '16px' : isTablet ? '24px' : '40px'), 
            overflowY: 'auto' 
          }}>
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarContext.Provider>
  )
}

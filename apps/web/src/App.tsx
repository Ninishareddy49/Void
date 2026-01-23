import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { Layout } from './components/layout/Layout'
import { Dashboard } from './pages/Dashboard'
import { FraudWorkspace } from './pages/fraud/FraudWorkspace'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { AdminLayout } from './components/layout/AdminLayout'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { TransactionGenerator } from './pages/admin/TransactionGenerator'
import { FraudMonitor } from './pages/admin/FraudMonitor'
import Investments from './pages/Investments'
import MoneyFlow from './pages/MoneyFlow'
import WhatIf from './pages/WhatIf'
import AIChat from './pages/AIChat'
import Settings from './pages/Settings'
import News from './pages/News'
import { FinancialTerminal } from './pages/FinancialTerminal'
import { Loader2 } from 'lucide-react'

// Protected Route Component
function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  
  if (isLoading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#09090b', color: '#0096FF' }}>
        <Loader2 style={{ animation: 'spin 1s linear infinite', width: 32, height: 32 }} />
      </div>
    )
  }
  
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

// Admin Route Component
function AdminRoute() {
  const { user, isLoading } = useAuth()
  
  if (isLoading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#09090b', color: '#0096FF' }}>
        <Loader2 style={{ animation: 'spin 1s linear infinite', width: 32, height: 32 }} />
      </div>
    )
  }
  
  if (!user) return <Navigate to="/login" replace />
  
  // Check for admin role (case insensitive)
  if (!['admin', 'ADMIN'].includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }
  
  return <Outlet />
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <Routes>
            {/* Root redirects to login */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Layout />}>
                <Route index element={<Dashboard />} />
                <Route path="fraud" element={<FraudWorkspace />} />
                <Route path="investments" element={<Investments />} />
                <Route path="money-flow" element={<MoneyFlow />} />
                <Route path="what-if" element={<WhatIf />} />
                <Route path="ai-chat" element={<AIChat />} />
                <Route path="news" element={<News />} />
                <Route path="terminal" element={<FinancialTerminal />} />
                <Route path="settings" element={<Settings />} />
                {/* Redirect old routes to Dashboard */}
                <Route path="analytics" element={<Navigate to="/dashboard" replace />} />
                <Route path="credit" element={<Navigate to="/dashboard" replace />} />
                <Route path="subscriptions" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Route>

            {/* Admin Portal Routes - Protected by AdminRoute */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="generator" element={<TransactionGenerator />} />
                <Route path="fraud" element={<FraudMonitor />} />
              </Route>
            </Route>
          </Routes>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App

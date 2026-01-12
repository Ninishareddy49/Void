import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { Layout } from './components/layout/Layout'
import { Dashboard } from './pages/Dashboard'
import { LandingPage } from './pages/LandingPage'
import { FraudAlerts } from './pages/FraudAlerts'

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="fraud" element={<FraudAlerts />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  )
}

export default App

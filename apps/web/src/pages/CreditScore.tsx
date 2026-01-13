import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ShieldCheck, TrendingUp, RefreshCw, Info, Loader2, 
  CreditCard, Wallet, Calendar, AlertTriangle, Sparkles,
  ArrowRight
} from 'lucide-react'
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid
} from 'recharts'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

// --- VISUAL COMPONENTS ---

function PremiumGauge({ score, isDark }: { score: number; isDark: boolean }) {
  // Score normalization (300-850)
  const normalized = Math.max(0, Math.min(1, (score - 300) / 550))
  const circumference = 2 * Math.PI * 120
  const arcLength = circumference * 0.75 // 270 degrees
  const offset = arcLength - (normalized * arcLength)
  
  const getColor = (s: number) => {
    if (s >= 800) return '#10b981' // Emerald
    if (s >= 740) return '#3b82f6' // Blue
    if (s >= 670) return '#f59e0b' // Amber
    if (s >= 580) return '#f97316' // Orange
    return '#ef4444' // Red
  }
  
  const color = getColor(score)
  
  return (
    <div style={{ position: 'relative', width: 300, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Background Arc */}
      <svg width="300" height="300" style={{ transform: 'rotate(135deg)', overflow: 'visible' }}>
        <defs>
          <radialGradient id="gaugeGradient">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>
        
        {/* Track */}
        <circle cx="150" cy="150" r="120" fill="none" stroke={isDark ? '#333' : '#e5e7eb'} 
          strokeWidth="20" strokeLinecap="round" strokeDasharray={`${arcLength} ${circumference}`} />
          
        {/* Active Value Arc */}
        <motion.circle 
          cx="150" cy="150" r="120" fill="none" stroke={color}
          strokeWidth="20" strokeLinecap="round" 
          strokeDasharray={`${arcLength} ${circumference}`}
          initial={{ strokeDashoffset: arcLength }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 10px ${color}60)` }}
        />
        
        {/* Glow Effect inside */}
        <motion.circle 
          cx="150" cy="150" r="100" fill="url(#gaugeGradient)"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        />
      </svg>
      
      {/* Center Text */}
      <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', marginTop: 16 }}>
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
          style={{ fontSize: 60, fontWeight: 900, letterSpacing: '-2px', color }}
        >
          {score}
        </motion.div>
        <div style={{ fontSize: 14, fontWeight: 500, marginTop: 4, textTransform: 'uppercase', letterSpacing: '2px', opacity: 0.6, color: isDark ? '#fff' : '#000' }}>
          Excellent
        </div>
      </div>
    </div>
  )
}

function TrendChart({ data, color, isDark }: { data: any[], color: string, isDark: boolean }) {
  if (!data || data.length === 0) return null
  
  return (
    <div style={{ height: 200, width: '100%', marginTop: 20 }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={isDark ? '#333' : '#eee'} strokeDasharray="3 3" />
          <XAxis 
            dataKey="date" 
            axisLine={false} tickLine={false} 
            tick={{ fill: isDark ? '#666' : '#999', fontSize: 10 }} 
            minTickGap={30}
          />
          <YAxis 
            domain={[300, 850]} hide 
          />
          <Tooltip 
            contentStyle={{ 
              background: isDark ? '#18181b' : '#fff', 
              border: '1px solid ' + (isDark ? '#333' : '#eee'),
              borderRadius: 8,
              fontSize: 12
            }}
          />
          <Area 
            type="monotone" 
            dataKey="score" 
            stroke={color} 
            strokeWidth={3}
            fill="url(#scoreGradient)" 
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function FactorCard({ factor, colors, delay }: { factor: any, colors: any, delay: number }) {
  const isPositive = factor.impact === 'High' || factor.impact === 'Medium' // Simplified logic
  const impactColor = factor.status === 'Excellent' ? colors.success : 
                     factor.status === 'Good' ? colors.accent :
                     factor.status === 'Fair' ? colors.warning : colors.error

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      style={{
        background: colors.bgElevated,
        border: `1px solid ${colors.border}`,
        borderRadius: 16,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 12
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ padding: 8, borderRadius: 8, background: impactColor + '15', color: impactColor }}>
          {factor.icon}
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, padding: '4px 8px', borderRadius: 6, background: colors.bgCard, border: `1px solid ${colors.border}`, color: impactColor }}>
          {factor.status}
        </span>
      </div>
      
      <div>
        <h4 style={{ fontWeight: 600, color: colors.textPrimary, marginBottom: 4, margin: 0 }}>{factor.name}</h4>
        <p style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 1.4, margin: 0 }}>{factor.description}</p>
      </div>
      
      <div style={{ marginTop: 'auto', paddingTop: 8 }}>
         {/* Mini progress bar visual */}
         <div style={{ height: 6, width: '100%', borderRadius: 999, background: colors.border, overflow: 'hidden' }}>
           <div 
             style={{ 
               height: '100%',
               borderRadius: 999,
               width: factor.score ? `${factor.score}%` : '70%', 
               background: impactColor 
             }} 
            />
         </div>
      </div>
    </motion.div>
  )
}

// --- MAIN PAGE COMPONENT ---

export default function CreditScorePage() {
  const { theme, colors } = useTheme()
  const { user } = useAuth()
  const navigate = useNavigate()
  const isDark = theme === 'dark'
  
  const [data, setData] = useState<any>(null)
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [simulatedScore, setSimulatedScore] = useState<number | null>(null)
  
  // Simulation State
  const [simDebtPayoff, setSimDebtPayoff] = useState(0)
  const [simNewCard, setSimNewCard] = useState(false)
  
  const fetchData = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      const [scoreData, historyData] = await Promise.all([
        api.getCreditScore(user.id),
        api.getCreditHistory(user.id)
      ])
      
      setData({
        ...scoreData,
        // Mocking factors for demo UI if not fully populated
        factors: [
          { name: 'Payment History', status: 'Excellent', description: '100% on-time payments', icon: <Calendar size={18} />, score: 98 },
          { name: 'Credit Utilization', status: 'Good', description: 'Using 24% of available credit', icon: <Wallet size={18} />, score: 76 },
          { name: 'Credit Age', status: 'Fair', description: 'Average age: 2.1 years', icon: <TrendingUp size={18} />, score: 45 },
          { name: 'Total Accounts', status: 'Good', description: '5 Active accounts', icon: <CreditCard size={18} />, score: 80 },
          { name: 'Hard Inquiries', status: 'Excellent', description: '0 Inquiries in last 6mo', icon: <ShieldCheck size={18} />, score: 100 },
          { name: 'Derogatory Marks', status: 'Excellent', description: 'No negative records', icon: <AlertTriangle size={18} />, score: 100 },
        ]
      })
      
      setHistory(historyData.map(h => ({
        date: new Date(h.calculatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: h.score
      })))
      
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Simulation Logic
  useEffect(() => {
    if (!data) return
    let diff = 0
    if (simDebtPayoff > 1000) diff += 15
    if (simDebtPayoff > 5000) diff += 25
    if (simNewCard) diff -= 10
    
    setSimulatedScore(Math.min(850, data.score + diff))
  }, [simDebtPayoff, simNewCard, data])

  const handleAskAI = () => {
    navigate(`/dashboard/ai-chat?initialMessage=Analyze my credit score of ${data?.score} and give me a specific plan to improve it based on my payment history and utilization.`)
  }

  const currentScore = simulatedScore ?? data?.score ?? 0

  if (loading) return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
      <Loader2 size={40} color={colors.accent} style={{ animation: 'spin 1s linear infinite' }} />
    </div>
  )

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ padding: 24, maxWidth: 1280, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32 }}
    >
      
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary, display: 'flex', alignItems: 'center', gap: 12 }}>
            Credit Command Center <ShieldCheck color="#10b981" onClick={fetchData} style={{ cursor: 'pointer' }}/>
          </h1>
          <p style={{ color: colors.textSecondary, marginTop: 4 }}>Real-time monitoring and simulation engine</p>
        </div>
        <button 
          onClick={fetchData}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 8,
            border: `1px solid ${colors.border}`, color: colors.textSecondary, background: 'transparent', cursor: 'pointer'
          }}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* MAIN GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 32 }}>
        
        {/* LEFT COLUMN: HERO GAUGE & SIMULATOR */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Main Score Card */}
          <div style={{ 
            background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 24, padding: 32, gap: 16,
            display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', overflow: 'hidden'
          }}>
            
            <PremiumGauge score={currentScore} isDark={isDark} />
            
            <div style={{ width: '100%', marginTop: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8, color: colors.textSecondary }}>
                <span>History (6mo)</span>
                <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <TrendingUp size={14} /> +24 pts
                </span>
              </div>
              <TrendChart data={history} color={colors.accent} isDark={isDark} />
            </div>

            {/* AI Call to Action */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAskAI}
              style={{
                marginTop: 24, width: '100%', padding: 16, borderRadius: 12, border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                fontSize: 16, fontWeight: 700, color: 'white',
                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.25)'
              }}
            >
              <Sparkles size={20} /> Ask Void Intelligence
            </motion.button>
          </div>

          {/* Simulator Panel */}
          <div style={{ 
            background: colors.bgElevated, border: `1px solid ${colors.border}`, borderRadius: 24, padding: 24 
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: colors.textPrimary }}>
              <TrendingUp size={20} color="#6366f1" /> Score Simulator
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8 }}>
                  <span style={{ color: colors.textSecondary }}>Pay Credit Debt</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 600, color: colors.accent }}>₹{simDebtPayoff.toLocaleString()}</span>
                </div>
                <input 
                  type="range" min="0" max="10000" step="500"
                  value={simDebtPayoff}
                  onChange={(e) => setSimDebtPayoff(Number(e.target.value))}
                  style={{ width: '100%', height: 8, borderRadius: 4, background: isDark ? '#333' : '#e5e7eb', cursor: 'grab', accentColor: colors.accent }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, color: colors.textSecondary }}>Open New Card</span>
                <button 
                  onClick={() => setSimNewCard(!simNewCard)}
                  style={{
                    width: 48, height: 28, borderRadius: 14, border: 'none', cursor: 'pointer',
                    background: simNewCard ? '#6366f1' : '#4b5563', position: 'relative', transition: 'background 0.2s'
                  }}
                >
                  <div style={{
                    position: 'absolute', top: 4, left: simNewCard ? 24 : 4, width: 20, height: 20, 
                    borderRadius: '50%', background: 'white', transition: 'left 0.2s'
                  }} />
                </button>
              </div>

              {simulatedScore !== data?.score && (
                <div style={{ 
                  padding: 12, borderRadius: 8, background: 'rgba(99, 102, 241, 0.1)', 
                  color: '#6366f1', fontSize: 14, fontWeight: 600, textAlign: 'center' 
                }}>
                  Projected Impact: {simulatedScore > data.score ? '+' : ''}{simulatedScore - data.score} Points
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: FACTORS & DETAILS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, gridColumn: 'span 2' }}>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: colors.textPrimary, margin: 0 }}>Impact Factors</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            {data?.factors.map((factor: any, idx: number) => (
              <FactorCard key={idx} factor={factor} colors={colors} delay={idx * 0.1} />
            ))}
          </div>

          {/* Recommendations Banner */}
          <div style={{ 
            marginTop: 8, padding: 24, borderRadius: 16, overflow: 'hidden',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.05) 100%)', 
            border: '1px solid rgba(16, 185, 129, 0.2)',
            display: 'flex', gap: 16
          }}>
            <div style={{ padding: 12, borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', color: '#10b981', height: 'fit-content' }}>
              <Info size={24} />
            </div>
            <div>
              <h4 style={{ fontWeight: 700, fontSize: 18, marginBottom: 8, color: '#10b981' }}>Recommendation</h4>
              <p style={{ fontSize: 14, opacity: 0.9, lineHeight: 1.5, color: colors.textSecondary, margin: 0 }}>
                Your credit utilization is slightly high (24%). Lowering it below 10% is the fastest way to reach the 800+ club. Consider making an extra payment of ₹5,000 this week.
              </p>
              <button style={{ 
                marginTop: 16, background: 'none', border: 'none', cursor: 'pointer',
                color: '#10b981', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 4 
              }}>
                View Payment Options <ArrowRight size={16} />
              </button>
            </div>
          </div>

        </div>

      </div>
    </motion.div>
  )
}

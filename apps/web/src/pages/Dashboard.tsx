import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'
import { 
  TrendingUp, TrendingDown, RefreshCw, Loader2, AlertTriangle, Sparkles, Shield, Zap,
  Receipt, AlertCircle, CheckCircle, ChevronRight
} from 'lucide-react'
import { api, type Transaction } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useIsMobile, useIsTablet } from '../hooks/useMediaQuery'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, ReferenceLine
} from 'recharts'

// ========== UTILITY FUNCTIONS ==========
const formatINR = (amount: number): string => {
  if (Math.abs(amount) >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
  if (Math.abs(amount) >= 1000) return `₹${(amount / 1000).toFixed(1)}K`
  return `₹${amount.toFixed(0)}`
}

const formatINRFull = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount)
}

// Animated counter hook
function useAnimatedCounter(target: number, duration: number = 1000) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const start = performance.now()
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(target * eased))
      if (progress < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [target, duration])
  return count
}

// Chamfer styles
const chamferMd = { clipPath: 'polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 14px), 0 14px)' }
const chamferSm = { clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)' }

const CATEGORY_COLORS = ['#0096FF', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e', '#06b6d4']

// Animation variants
const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } }
} as const
const staggerItem = { hidden: { y: 30, opacity: 0 }, show: { y: 0, opacity: 1, transition: { type: 'spring' as const, damping: 20 } } }

// ========== CREDIT SCORE GAUGE ==========
function CreditScoreGauge({ score, size = 160 }: { score: number; size?: number }) {
  const { colors, isDark } = useTheme()
  const normalized = Math.max(0, Math.min(1, (score - 300) / 550))
  const circumference = 2 * Math.PI * (size * 0.4)
  const arcLength = circumference * 0.75
  const offset = arcLength - (normalized * arcLength)
  
  const getColor = (s: number) => {
    if (s >= 800) return '#10b981'
    if (s >= 740) return '#3b82f6'
    if (s >= 670) return '#f59e0b'
    if (s >= 580) return '#f97316'
    return '#ef4444'
  }
  
  const color = getColor(score)
  const displayScore = useAnimatedCounter(score, 1500)
  
  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(135deg)', overflow: 'visible' }}>
        <circle cx={size/2} cy={size/2} r={size*0.4} fill="none" stroke={isDark ? '#333' : '#e5e7eb'} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${arcLength} ${circumference}`} />
        <motion.circle 
          cx={size/2} cy={size/2} r={size*0.4} fill="none" stroke={color}
          strokeWidth="12" strokeLinecap="round" 
          strokeDasharray={`${arcLength} ${circumference}`}
          initial={{ strokeDashoffset: arcLength }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 8px ${color}60)` }}
        />
      </svg>
      <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: size*0.1 }}>
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, type: 'spring' }}
          style={{ fontSize: size*0.25, fontWeight: 900, letterSpacing: '-1px', color }}>
          {displayScore}
        </motion.div>
        <div style={{ fontSize: 10, fontWeight: 600, marginTop: 2, textTransform: 'uppercase', letterSpacing: '1px', color: colors.textMuted }}>
          {score >= 800 ? 'Excellent' : score >= 740 ? 'Very Good' : score >= 670 ? 'Good' : score >= 580 ? 'Fair' : 'Poor'}
        </div>
      </div>
    </div>
  )
}

// ========== 3D HOVER CARD ==========
function Card3D({ children, style, delay = 0 }: { children: React.ReactNode; style?: React.CSSProperties; delay?: number }) {
  const { colors } = useTheme()
  const ref = useRef<HTMLDivElement>(null)
  const [rotateX, setRotateX] = useState(0)
  const [rotateY, setRotateY] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setRotateX(-y * 15)
    setRotateY(x * 15)
  }
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: 'spring', damping: 20 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setRotateX(0); setRotateY(0); setIsHovered(false) }}
      style={{ 
        background: colors.bgCard,
        border: `1px solid ${isHovered ? colors.accent + '50' : colors.border}`,
        borderRadius: 16,
        padding: 24,
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transformStyle: 'preserve-3d',
        transition: 'border-color 0.3s, box-shadow 0.3s',
        boxShadow: isHovered ? `0 20px 40px ${colors.accent}15, 0 0 0 1px ${colors.accent}20` : 'none',
        ...style
      }}
    >
      {children}
    </motion.div>
  )
}

// ========== SUBSCRIPTION ITEM ==========
interface SubscriptionItemProps {
  sub: { id?: string; name: string; category: string; amount: number; nextBillingDate: string }
  colors: { bgElevated: string; accent: string; textPrimary: string; textMuted: string }
  now: number
}

function SubscriptionItem({ sub, colors, now }: SubscriptionItemProps) {
  const daysLeft = Math.ceil((new Date(sub.nextBillingDate).getTime() - now) / (1000 * 60 * 60 * 24))
  const catColors: Record<string, string> = { Entertainment: '#8b5cf6', Productivity: '#3b82f6', Music: '#ec4899', Cloud: '#06b6d4', Fitness: '#10b981' }
  
  return (
    <motion.div whileHover={{ x: 4, scale: 1.01 }} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: colors.bgElevated, borderRadius: 10, cursor: 'pointer' }}>
      <div style={{ width: 36, height: 36, borderRadius: 8, background: catColors[sub.category] || colors.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}>
        {sub.name[0]}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary }}>{sub.name}</div>
        <div style={{ fontSize: 11, color: colors.textMuted }}>{sub.category}</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: colors.textPrimary }}>₹{sub.amount}</div>
        <div style={{ fontSize: 10, color: daysLeft <= 3 ? '#ef4444' : colors.textMuted }}>{daysLeft}d left</div>
      </div>
    </motion.div>
  )
}

// ========== STAT CARD ==========
interface StatCardProps {
  icon: React.ComponentType<{ size: number; color: string }>
  label: string
  value: string
  color: string
  delay: number
}

function StatCard({ icon: Icon, label, value, color, delay }: StatCardProps) {
  const { colors } = useTheme()
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: 'spring', damping: 20 }}
      whileHover={{ y: -4, boxShadow: `0 12px 30px ${color}20` }}
      style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, padding: 16, borderRadius: 12, ...chamferSm }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{ padding: 6, borderRadius: 8, background: color + '15' }}>
          <Icon size={14} color={color} />
        </div>
        <span style={{ fontSize: 11, color: colors.textMuted }}>{label}</span>
      </div>
      <p style={{ fontSize: 20, fontWeight: 700, color: colors.textPrimary, margin: 0 }}>{value}</p>
    </motion.div>
  )
}

// ========== API TYPES ==========
interface ApiTransaction {
  id: string; userId: string; amount: number; type: string; category: string | null;
  merchant: string | null; timestamp: string; isFraud: boolean; fraudScore: number
}

// ========== CREDIT SCORE MODAL ==========
function CreditScoreModal({ data, onClose }: { data: any; onClose: () => void }) {
  const { colors, isDark } = useTheme()
  if (!data) return null

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 24, padding: 32, width: '100%', maxWidth: 500, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', position: 'relative', overflow: 'hidden' }}>
        
        {/* Glow effect */}
        <div style={{ position: 'absolute', top: -100, right: -100, width: 300, height: 300, background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary, margin: 0 }}>Credit Health</h2>
            <p style={{ color: colors.textMuted, marginTop: 4 }}>Last updated just now</p>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: colors.textMuted, cursor: 'pointer', padding: 8 }}>✕</button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 32, padding: 24, background: colors.bgElevated, borderRadius: 16 }}>
          <div style={{ position: 'relative' }}>
            <CreditScoreGauge score={data.score} size={100} />
          </div>
          <div>
            <div style={{ fontSize: 32, fontWeight: 800, color: data.score >= 740 ? '#10b981' : data.score >= 670 ? '#f59e0b' : '#ef4444' }}>
              {data.score}
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '1px' }}>
              {data.score >= 800 ? 'Excellent' : data.score >= 740 ? 'Very Good' : data.score >= 670 ? 'Good' : 'Fair'}
            </div>
          </div>
        </div>

        <h3 style={{ fontSize: 14, fontWeight: 600, color: colors.textMuted, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '1px' }}>Impact Factors</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { label: 'Payment History', value: '100%', impact: 'High', color: '#10b981' },
            { label: 'Credit Utilization', value: '12%', impact: 'High', color: '#10b981' },
            { label: 'Account Age', value: '4.2 yrs', impact: 'Medium', color: '#f59e0b' },
            { label: 'Total Accounts', value: '8', impact: 'Low', color: '#3b82f6' }
          ].map((factor, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: factor.color }} />
                <span style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary }}>{factor.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: colors.textPrimary }}>{factor.value}</span>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4, background: factor.color + '20', color: factor.color, fontWeight: 600 }}>{factor.impact}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, padding: 16, background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 12 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
            <Sparkles size={14} color="#3b82f6" />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#3b82f6' }}>AI INSIGHT</span>
          </div>
          <p style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 1.5, margin: 0 }}>
            Your simulated credit score is excellent. Keeping utilization below 10% could boost this to 800+ in 3 months.
          </p>
        </div>

      </motion.div>
    </motion.div>
  )
}

// ========== MAIN DASHBOARD ==========
export function Dashboard() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const isMobile = useIsMobile()
  const isTablet = useIsTablet()
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month')
  
  // Credit Score State
  const [creditScore, setCreditScore] = useState<number>(750)
  const [showScoreModal, setShowScoreModal] = useState(false)
  
  // Subscriptions State
  interface SubData { id?: string; name: string; category: string; amount: number; nextBillingDate: string }
  const [subscriptions, setSubscriptions] = useState<SubData[]>([])
  const [subsStats, setSubsStats] = useState<{ monthlyTotal: number; active: number } | null>(null)
  
  // Current time for subscription calculations
  const now = useMemo(() => Date.now(), [])

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    const nowDate = new Date()
    const cutoff = new Date()
    if (timeRange === 'week') cutoff.setDate(nowDate.getDate() - 7)
    else if (timeRange === 'month') cutoff.setDate(nowDate.getDate() - 30)
    else cutoff.setFullYear(nowDate.getFullYear() - 1)
    return allTransactions.filter(t => new Date(t.timestamp) >= cutoff)
  }, [allTransactions, timeRange])

  // Stats calculation
  const stats = useMemo(() => {
    if (filteredTransactions.length === 0) return null
    
    // Categories excluded from regular expenses (shown in Loans page)
    const loanCategories = ['Loan EMI', 'Insurance', 'Vehicle']
    
    const income = filteredTransactions.filter(t => t.type === 'CREDIT')
    const regularExpenses = filteredTransactions.filter(t => 
      (t.type === 'DEBIT' || t.type === 'SUBSCRIPTION') && 
      !loanCategories.includes(t.category || '')
    )
    const loanExpenses = filteredTransactions.filter(t => 
      loanCategories.includes(t.category || '')
    )
    
    const totalIncome = income.reduce((sum, t) => sum + Math.abs(t.amount), 0)
    const totalExpenses = regularExpenses.reduce((sum, t) => sum + Math.abs(t.amount), 0)
    const loanPayments = loanExpenses.reduce((sum, t) => sum + Math.abs(t.amount), 0)
    // Net = Income - Regular Expenses (loans shown separately, not subtracted here)
    const netCashFlow = totalIncome - totalExpenses
    
    const categoryBreakdown: Record<string, number> = {}
    regularExpenses.forEach(t => { const cat = t.category || 'Other'; categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + Math.abs(t.amount) })
    
    const fraudCount = filteredTransactions.filter(t => t.is_fraud).length
    const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365
    const savingsRate = totalIncome > 0 ? (netCashFlow / totalIncome) * 100 : 0
    const avgDailySpend = totalExpenses / days
    let healthScore = 100
    if (savingsRate < 0) healthScore -= 40
    else if (savingsRate < 10) healthScore -= 20
    else if (savingsRate < 20) healthScore -= 10
    const burnRate = totalIncome > 0 ? avgDailySpend / (totalIncome / days) : 1
    if (burnRate > 1) healthScore -= 30
    else if (burnRate > 0.8) healthScore -= 15
    if (fraudCount > 0) healthScore -= fraudCount * 5
    healthScore = Math.max(0, Math.min(100, healthScore))
    return { totalBalance: netCashFlow, totalIncome, totalExpenses, loanPayments, netCashFlow, fraudCount, transactionCount: filteredTransactions.length, categoryBreakdown, avgDailySpend, savingsRate, healthScore, incomeCount: income.length, expenseCount: regularExpenses.length, burnRate }
  }, [filteredTransactions, timeRange])

  // Balance trend data
  const balanceTrendData = useMemo(() => {
    if (allTransactions.length === 0) return []
    
    // Loan categories to exclude from balance trend
    const loanCategories = ['Loan EMI', 'Insurance', 'Vehicle']
    
    const nowDate = new Date()
    // 1Y should show 365 days, not 90
    const limit = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365
    const startDate = new Date(); startDate.setDate(nowDate.getDate() - limit)
    const sortedAll = [...allTransactions].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    
    // Filter out loan categories for balance calculation
    const nonLoanTxns = sortedAll.filter(t => !loanCategories.includes(t.category || ''))
    
    // Calculate prior balance (transactions before start date)
    const priorTxns = nonLoanTxns.filter(t => new Date(t.timestamp) < startDate)
    const windowTxns = nonLoanTxns.filter(t => new Date(t.timestamp) >= startDate)
    const priorBalance = priorTxns.reduce((acc, t) => acc + (t.type === 'CREDIT' ? Math.abs(t.amount) : -Math.abs(t.amount)), 0)
    
    // For 1Y, aggregate by week to reduce data points
    const aggregateBy = timeRange === 'year' ? 7 : 1
    
    // Create date buckets
    const dateBuckets: string[] = []
    for (let i = 0; i <= limit; i += aggregateBy) {
      const d = new Date(startDate); d.setDate(d.getDate() + i)
      dateBuckets.push(d.toISOString().split('T')[0])
    }
    
    // Initialize daily data with zeros
    const dailyData: Record<string, { date: string; income: number; expenses: number }> = {}
    dateBuckets.forEach(dateStr => {
      dailyData[dateStr] = { date: dateStr, income: 0, expenses: 0 }
    })
    
    // Aggregate transactions into date buckets
    windowTxns.forEach(tx => {
      const txDate = new Date(tx.timestamp)
      let dateStr = tx.timestamp.split('T')[0]
      
      if (timeRange === 'year') {
        // Aggregate to nearest week bucket
        const daysSinceStart = Math.floor((txDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
        const weekBucket = Math.floor(daysSinceStart / 7) * 7
        const bucketDate = new Date(startDate)
        bucketDate.setDate(bucketDate.getDate() + weekBucket)
        dateStr = bucketDate.toISOString().split('T')[0]
      }
      
      if (!dailyData[dateStr]) {
        dailyData[dateStr] = { date: dateStr, income: 0, expenses: 0 }
      }
      
      if (tx.type === 'CREDIT') {
        dailyData[dateStr].income += Math.abs(tx.amount)
      } else {
        dailyData[dateStr].expenses += Math.abs(tx.amount)
      }
    })
    
    // Sort by date and calculate running balance
    const sortedDays = Object.values(dailyData).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    let runningBalance = priorBalance
    
    const result = sortedDays.map(day => {
      runningBalance += day.income - day.expenses
      return { 
        date: day.date, 
        balance: runningBalance, 
        expenses: day.expenses,
        income: day.income 
      }
    })
    
    // Debug: Log chart data
    console.log('📊 Chart Debug:', {
      totalTransactions: allTransactions.length,
      windowTxns: windowTxns.length,
      priorBalance,
      sampleDays: result.slice(0, 5),
      lastDays: result.slice(-5),
      creditTxns: windowTxns.filter(t => t.type === 'CREDIT').length,
      debitTxns: windowTxns.filter(t => t.type === 'DEBIT').length
    })
    
    return result
  }, [allTransactions, timeRange])

  // Category data for pie chart
  const categoryData = useMemo(() => {
    if (!stats) return []
    return Object.entries(stats.categoryBreakdown).map(([name, value], idx) => ({ name, value, fill: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] })).sort((a, b) => b.value - a.value).slice(0, 6)
  }, [stats])

  // Fetch all data
  const loadData = useCallback(async () => {
    if (!user?.id) return
    setIsLoading(true); setError(null)
    try {
      const [txResult, creditData, subsData] = await Promise.all([
        api.getTransactions(user.id, 500, 0),
        api.getCreditScore(user.id).catch(() => ({ score: 750 })),
        api.getSubscriptions(user.id).catch(() => ({ subscriptions: [], stats: null }))
      ])
      const txns: Transaction[] = (txResult.transactions as unknown as ApiTransaction[]).map(t => ({
        id: t.id, user_id: t.userId, amount: Number(t.amount), type: t.type as 'CREDIT' | 'DEBIT' | 'SUBSCRIPTION',
        category: t.category || 'Other', merchant: t.merchant || 'Unknown', timestamp: t.timestamp,
        day_of_week: new Date(t.timestamp).getDay(), hour_of_day: new Date(t.timestamp).getHours(),
        is_fraud: t.isFraud || false, fraud_score: t.fraudScore || 0
      }))
      setAllTransactions(txns)
      setCreditScore(creditData?.score || 750)
      setSubscriptions(subsData?.subscriptions || [])
      setSubsStats(subsData?.stats || null)
    } catch (e) { console.error('Failed to load:', e); setError('Failed to load data') }
    finally { setIsLoading(false) }
  }, [user?.id])

  // Generate transactions
  const generateTransactions = async () => {
    if (!user?.id) return
    setIsGenerating(true); setError(null)
    try {
      const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 90
      await api.generateTransactions({ user_id: user.id, days, transactions_per_day: 4, fraud_rate: 0.02 })
      await loadData()
    } catch (e) { console.error(e); setError('ML service unavailable') }
    finally { setIsGenerating(false) }
  }

  useEffect(() => { loadData() }, [loadData])

  const incomePercent = stats ? (stats.totalIncome / (stats.totalIncome + stats.totalExpenses || 1)) * 100 : 50
  const expensePercent = stats ? (stats.totalExpenses / (stats.totalIncome + stats.totalExpenses || 1)) * 100 : 50
  const getHealthColor = (score: number) => score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#f43f5e'

  // Animated values
  const netCashFlowAnimated = useAnimatedCounter(stats?.netCashFlow || 0, 1500)
  const totalIncomeAnimated = useAnimatedCounter(stats?.totalIncome || 0, 1500)
  const totalExpensesAnimated = useAnimatedCounter(stats?.totalExpenses || 0, 1500)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '16px' : '24px' }}>
      <AnimatePresence>
        {showScoreModal && <CreditScoreModal data={{ score: creditScore }} onClose={() => setShowScoreModal(false)} />}
      </AnimatePresence>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: isMobile ? '22px' : '28px', fontWeight: 800, color: colors.textPrimary, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: 12 }}>
            Hey, <span style={{ background: `linear-gradient(135deg, ${colors.accent}, #a855f7)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user?.name?.split(' ')[0] || 'there'}</span> 
            <motion.span animate={{ rotate: [0, 20, -20, 0] }} transition={{ duration: 0.5, delay: 0.5 }}>👋</motion.span>
          </h1>
          {!isMobile && <p style={{ color: colors.textMuted, fontSize: '14px' }}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '4px', padding: '4px', background: colors.bgCard, border: `1px solid ${colors.border}`, ...chamferSm }}>
            {(['week', 'month', 'year'] as const).map((range) => (
              <motion.button key={range} onClick={() => setTimeRange(range)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                style={{ padding: isMobile ? '6px 10px' : '8px 16px', fontSize: isMobile ? '12px' : '13px', fontWeight: 500, cursor: 'pointer', border: 'none', background: timeRange === range ? colors.accent : 'transparent', color: timeRange === range ? '#fff' : colors.textMuted, ...chamferSm }}>
                {range === 'week' ? '7D' : range === 'month' ? '30D' : '1Y'}
              </motion.button>
            ))}
          </div>
          {!isMobile && ['admin', 'ADMIN'].includes(user?.role || '') && (
            <motion.button onClick={generateTransactions} disabled={isGenerating} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: `linear-gradient(135deg, ${colors.accent}, #a855f7)`, border: 'none', color: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: 600, ...chamferSm }}>
              {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} Generate
            </motion.button>
          )}
          <motion.button onClick={loadData} disabled={isLoading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            style={{ padding: isMobile ? '8px' : '10px', background: colors.bgCard, border: `1px solid ${colors.border}`, color: colors.textSecondary, cursor: 'pointer', ...chamferSm }}>
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
          </motion.button>
        </div>
      </motion.div>

      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', ...chamferSm }}>
            <AlertTriangle size={18} color="#fbbf24" />
            <span style={{ color: '#fde68a', fontSize: '14px' }}>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {!isLoading && allTransactions.length === 0 && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, padding: '80px 40px', textAlign: 'center', ...chamferMd }}>
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }}
            style={{ width: '80px', height: '80px', margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${colors.accent}30, ${colors.accent}10)`, borderRadius: '50%' }}>
            <Sparkles size={36} color={colors.accent} />
          </motion.div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>Let's get started</h2>
          <p style={{ color: colors.textMuted, fontSize: '15px', marginBottom: '24px' }}>Generate your first transactions</p>
          <motion.button onClick={generateTransactions} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 28px', background: `linear-gradient(135deg, ${colors.accent}, #a855f7)`, border: 'none', color: '#fff', cursor: 'pointer', fontSize: '15px', fontWeight: 600, ...chamferSm }}>
            {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />} Generate Transactions
          </motion.button>
        </motion.div>
      )}

      {/* Main Dashboard */}
      {stats && (
        <motion.div variants={staggerContainer} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* ROW 1: Hero Cards */}
          <motion.div variants={staggerItem} style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 1fr' : '1fr 200px 1fr', gap: isMobile ? '16px' : '20px' }}>
            
            {/* Net Worth Ring */}
            <Card3D delay={0} style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', gap: isMobile ? 16 : 24 }}>
              <div style={{ position: 'relative', width: isMobile ? '100px' : '140px', height: isMobile ? '100px' : '140px', flexShrink: 0 }}>
                <svg width={isMobile ? 100 : 140} height={isMobile ? 100 : 140} style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx={isMobile ? 50 : 70} cy={isMobile ? 50 : 70} r={isMobile ? 40 : 58} fill="none" stroke={colors.border} strokeWidth={isMobile ? 8 : 10} />
                  <motion.circle cx={isMobile ? 50 : 70} cy={isMobile ? 50 : 70} r={isMobile ? 40 : 58} fill="none" stroke="#10b981" strokeWidth={isMobile ? 8 : 10}
                    initial={{ strokeDasharray: '0 365' }} animate={{ strokeDasharray: `${incomePercent * (isMobile ? 2.51 : 3.64)} ${isMobile ? 251 : 365}` }}
                    transition={{ duration: 1.5 }} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 4px rgba(16,185,129,0.5))' }} />
                  <circle cx={isMobile ? 50 : 70} cy={isMobile ? 50 : 70} r={isMobile ? 30 : 45} fill="none" stroke={colors.border} strokeWidth={isMobile ? 6 : 8} />
                  <motion.circle cx={isMobile ? 50 : 70} cy={isMobile ? 50 : 70} r={isMobile ? 30 : 45} fill="none" stroke="#f43f5e" strokeWidth={isMobile ? 6 : 8}
                    initial={{ strokeDasharray: '0 283' }} animate={{ strokeDasharray: `${expensePercent * (isMobile ? 1.88 : 2.83)} ${isMobile ? 188 : 283}` }}
                    transition={{ duration: 1.5, delay: 0.3 }} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 4px rgba(244,63,94,0.5))' }} />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <p style={{ fontSize: isMobile ? '6px' : '8px', color: colors.textMuted, marginBottom: 2 }}>NET</p>
                  <p style={{ fontSize: isMobile ? '12px' : '16px', fontWeight: 700, color: stats.netCashFlow >= 0 ? '#10b981' : '#f43f5e' }}>
                    {stats.netCashFlow >= 0 ? '+' : ''}{formatINR(netCashFlowAnimated)}
                  </p>
                </div>
              </div>
              <div style={{ flex: 1, width: isMobile ? '100%' : 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, justifyContent: isMobile ? 'center' : 'flex-start' }}>
                  <div style={{ padding: '4px 10px', borderRadius: 20, background: getHealthColor(stats.healthScore) + '20', display: 'flex', alignItems: 'center', gap: 4 }}>
                    {stats.healthScore >= 70 ? <CheckCircle size={12} color={getHealthColor(stats.healthScore)} /> : <AlertCircle size={12} color={getHealthColor(stats.healthScore)} />}
                    <span style={{ fontSize: 11, fontWeight: 600, color: getHealthColor(stats.healthScore) }}>{stats.healthScore}/100</span>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ textAlign: isMobile ? 'center' : 'left' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2, justifyContent: isMobile ? 'center' : 'flex-start' }}><div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} /><span style={{ fontSize: 10, color: colors.textMuted }}>Income</span></div>
                    <p style={{ fontSize: isMobile ? 13 : 15, fontWeight: 700, color: '#10b981', margin: 0 }}>{formatINR(totalIncomeAnimated)}</p>
                  </div>
                  <div style={{ textAlign: isMobile ? 'center' : 'left' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2, justifyContent: isMobile ? 'center' : 'flex-start' }}><div style={{ width: 6, height: 6, borderRadius: '50%', background: '#f43f5e' }} /><span style={{ fontSize: 10, color: colors.textMuted }}>Expenses</span></div>
                    <p style={{ fontSize: isMobile ? 13 : 15, fontWeight: 700, color: '#f43f5e', margin: 0 }}>{formatINR(totalExpensesAnimated)}</p>
                  </div>
                </div>
              </div>
            </Card3D>

            {/* Credit Score */}
            <Card3D delay={0.1} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
              <CreditScoreGauge score={creditScore} size={130} />
              <motion.button onClick={() => setShowScoreModal(true)} whileHover={{ x: 4 }} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: 4, marginTop: 8, cursor: 'pointer', color: colors.accent, fontSize: 11, fontWeight: 600 }}>
                View details <ChevronRight size={14} />
              </motion.button>
            </Card3D>

            {/* Subscriptions Summary */}
            <Card3D delay={0.2}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ padding: 8, borderRadius: 10, background: colors.accent + '20' }}><Receipt size={18} color={colors.accent} /></div>
                  <div>
                    <h3 style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary, margin: 0 }}>Subscriptions</h3>
                    <p style={{ fontSize: 11, color: colors.textMuted, margin: 0 }}>{subsStats?.active || subscriptions.length} active</p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary, margin: 0 }}>₹{(subsStats?.monthlyTotal || 0).toLocaleString()}</p>
                  <p style={{ fontSize: 10, color: colors.textMuted, margin: 0 }}>/month</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {subscriptions.slice(0, 3).map((sub, i) => <SubscriptionItem key={sub.id || i} sub={sub} colors={colors} now={now} />)}
              </div>
            </Card3D>
          </motion.div>

          {/* ROW 2: Charts */}
          <motion.div variants={staggerItem} style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 280px', gap: isMobile ? '16px' : '20px' }}>
            {/* Balance Trend */}
            <Card3D delay={0.15}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, margin: 0 }}>Balance & Expenses</h3>
                  <p style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>Daily trend • Below ₹0 = Risk Zone</p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.accent }} /><span style={{ fontSize: 10, color: colors.textMuted }}>Balance</span></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f43f5e' }} /><span style={{ fontSize: 10, color: colors.textMuted }}>Expenses</span></div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={balanceTrendData} margin={{ top: 5, right: 50, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={colors.accent} stopOpacity={0.4} /><stop offset="100%" stopColor={colors.accent} stopOpacity={0} /></linearGradient>
                    <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f43f5e" stopOpacity={0.4} /><stop offset="100%" stopColor="#f43f5e" stopOpacity={0} /></linearGradient>
                  </defs>
                  <XAxis dataKey="date" tickFormatter={(d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} stroke="transparent" tick={{ fill: colors.textMuted, fontSize: 10 }} tickLine={false} />
                  <YAxis yAxisId="left" tickFormatter={formatINR} stroke="transparent" tick={{ fill: colors.textMuted, fontSize: 10 }} tickLine={false} width={55} />
                  <YAxis yAxisId="right" orientation="right" tickFormatter={formatINR} stroke="transparent" tick={{ fill: '#f43f5e', fontSize: 10 }} tickLine={false} width={50} />
                  <Tooltip formatter={(v: number) => [formatINRFull(v || 0)]} contentStyle={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: '8px' }} />
                  <ReferenceLine yAxisId="left" y={0} stroke="#f43f5e" strokeDasharray="5 5" />
                  <Area yAxisId="left" type="monotone" dataKey="balance" stroke={colors.accent} strokeWidth={2} fill="url(#balGrad)" />
                  <Area yAxisId="right" type="monotone" dataKey="expenses" stroke="#f43f5e" strokeWidth={2} fill="url(#expGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </Card3D>

            {/* Pie Chart */}
            <Card3D delay={0.2}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 16 }}>Categories</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <ResponsiveContainer width={110} height={110}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={30} outerRadius={50} paddingAngle={3} dataKey="value" animationDuration={1500}>
                      {categoryData.map((entry, idx) => <Cell key={idx} fill={entry.fill} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatINRFull(v || 0)} contentStyle={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: '8px', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {categoryData.slice(0, 5).map((cat) => (
                    <div key={cat.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 6, height: 6, borderRadius: '2px', background: cat.fill }} /><span style={{ fontSize: 11, color: colors.textSecondary }}>{cat.name}</span></div>
                      <span style={{ fontSize: 11, fontWeight: 600, color: colors.textPrimary }}>{formatINR(cat.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card3D>
          </motion.div>

          {/* ROW 3: Stats Grid */}
          <motion.div variants={staggerItem} style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : isTablet ? 'repeat(3, 1fr)' : 'repeat(6, 1fr)', gap: isMobile ? '12px' : '16px' }}>
            <StatCard icon={Zap} label="Avg/Day" value={formatINR(stats.avgDailySpend)} color={colors.accent} delay={0.25} />
            <StatCard icon={Receipt} label="Transactions" value={stats.transactionCount.toString()} color={colors.accent} delay={0.3} />
            <StatCard icon={TrendingUp} label="Income Txns" value={stats.incomeCount.toString()} color="#10b981" delay={0.35} />
            <StatCard icon={TrendingDown} label="Expense Txns" value={stats.expenseCount.toString()} color="#f43f5e" delay={0.4} />
            <StatCard icon={Sparkles} label="Savings Rate" value={`${stats.savingsRate.toFixed(0)}%`} color={stats.savingsRate >= 0 ? '#10b981' : '#f43f5e'} delay={0.45} />
            <StatCard icon={Shield} label="Fraud Alerts" value={stats.fraudCount.toString()} color={stats.fraudCount > 0 ? '#f43f5e' : '#10b981'} delay={0.5} />
          </motion.div>

        </motion.div>
      )}

      <style>{`
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

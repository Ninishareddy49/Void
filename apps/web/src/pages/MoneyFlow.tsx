import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Droplets, 
  TrendingUp, 
  TrendingDown, 
  Wallet,
  Calendar,
  RefreshCw,
  ArrowRight,
  Zap,
  Sparkles,
  Plus,
  X,
  Lightbulb,
  RotateCcw,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

interface FlowNode {
  id: string
  label: string
  amount: number
  color: string
  type: 'income' | 'balance' | 'expense'
}

interface FlowLink {
  source: string
  target: string
  value: number
}

interface MoneyFlowData {
  nodes: { id: string; label: string; color: string }[]
  links: { source: string; target: string; value: number }[]
  summary: {
    totalIncome: number
    totalExpense: number
    savings: number
    period: string
  }
}

interface HypotheticalScenario {
  id: string
  type: 'income' | 'expense'
  label: string
  amount: number
  color: string
}

// Animated Counter Component
function AnimatedCounter({ value, duration = 1500 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0)
  
  useEffect(() => {
    let startTime: number
    let animationFrame: number
    
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setDisplayValue(Math.floor(progress * value))
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate)
      }
    }
    
    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [value, duration])
  
  return <>{displayValue.toLocaleString('en-IN')}</>
}

// Flowing Particle Component
function FlowingParticle({ 
  startX, startY, endX, endY, color, delay 
}: { 
  startX: number; startY: number; endX: number; endY: number; color: string; delay: number 
}) {
  return (
    <motion.circle
      cx={startX}
      cy={startY}
      r={4}
      fill={color}
      initial={{ cx: startX, cy: startY, opacity: 0 }}
      animate={{ 
        cx: [startX, endX], 
        cy: [startY, endY],
        opacity: [0, 1, 1, 0]
      }}
      transition={{
        duration: 3,
        delay,
        repeat: Infinity,
        ease: "easeInOut"
      }}
      style={{ filter: `drop-shadow(0 0 6px ${color})` }}
    />
  )
}

// Glowing Node Component
function GlowingNode({ 
  x, y, label, amount, color, type, isHovered, onHover 
}: { 
  x: number
  y: number
  label: string
  amount: number
  color: string
  type: 'income' | 'balance' | 'expense'
  isHovered: boolean
  onHover: (hovered: boolean) => void
}) {
  const { colors } = useTheme()
  const size = type === 'balance' ? 100 : 80
  
  return (
    <motion.g
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      style={{ cursor: 'pointer' }}
    >
      {/* Outer Glow */}
      <motion.circle
        cx={x}
        cy={y}
        r={size / 2 + 20}
        fill="transparent"
        animate={{
          r: isHovered ? size / 2 + 30 : size / 2 + 20,
          opacity: isHovered ? 0.3 : 0.15
        }}
        style={{ filter: `blur(20px)` }}
        stroke={color}
        strokeWidth={2}
      />
      
      {/* Pulse Ring Animation */}
      <motion.circle
        cx={x}
        cy={y}
        r={size / 2}
        fill="transparent"
        stroke={color}
        strokeWidth={2}
        initial={{ r: size / 2, opacity: 0.5 }}
        animate={{ 
          r: [size / 2, size / 2 + 30, size / 2 + 30],
          opacity: [0.5, 0.2, 0]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeOut"
        }}
      />
      
      {/* Main Circle */}
      <motion.circle
        cx={x}
        cy={y}
        r={size / 2}
        fill={colors.bgSecondary}
        stroke={color}
        strokeWidth={3}
        animate={{
          r: isHovered ? size / 2 + 5 : size / 2,
          strokeWidth: isHovered ? 4 : 3
        }}
        style={{ filter: `drop-shadow(0 0 10px ${color}40)` }}
      />
      
      {/* Icon/Text Inside */}
      <text
        x={x}
        y={y - 8}
        textAnchor="middle"
        fill={color}
        fontSize={type === 'balance' ? 14 : 12}
        fontWeight="600"
        style={{ pointerEvents: 'none' }}
      >
        {label}
      </text>
      <text
        x={x}
        y={y + 12}
        textAnchor="middle"
        fill={colors.textPrimary}
        fontSize={type === 'balance' ? 16 : 13}
        fontWeight="700"
        style={{ pointerEvents: 'none' }}
      >
        ₹{(amount / 1000).toFixed(0)}K
      </text>
    </motion.g>
  )
}

// Animated Flow Path Component
function FlowPath({ 
  startX, startY, endX, endY, value, maxValue, color, isHovered 
}: { 
  startX: number; startY: number; endX: number; endY: number
  value: number; maxValue: number; color: string; isHovered: boolean
}) {
  const thickness = Math.max(3, (value / maxValue) * 20)
  const midX = (startX + endX) / 2
  const path = `M ${startX} ${startY} Q ${midX} ${startY} ${midX} ${(startY + endY) / 2} T ${endX} ${endY}`
  
  return (
    <g>
      {/* Background Path */}
      <motion.path
        d={path}
        fill="none"
        stroke={`${color}20`}
        strokeWidth={thickness + 4}
        strokeLinecap="round"
      />
      
      {/* Main Path */}
      <motion.path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={thickness}
        strokeLinecap="round"
        animate={{
          strokeWidth: isHovered ? thickness + 4 : thickness,
          opacity: isHovered ? 1 : 0.7
        }}
        style={{ filter: `drop-shadow(0 0 8px ${color}60)` }}
      />
      
      {/* Animated Dash */}
      <motion.path
        d={path}
        fill="none"
        stroke="white"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="8 16"
        animate={{
          strokeDashoffset: [0, -24]
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{ opacity: 0.3 }}
      />
    </g>
  )
}

export default function MoneyFlow() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const [data, setData] = useState<MoneyFlowData | null>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly')
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  
  // What-If Mode State
  const [whatIfMode, setWhatIfMode] = useState(false)
  const [hypotheticals, setHypotheticals] = useState<HypotheticalScenario[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [newScenario, setNewScenario] = useState({
    type: 'expense' as 'income' | 'expense',
    label: '',
    amount: 0
  })

  // Color palette for hypothetical nodes
  const hypotheticalColors = ['#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#84cc16']
  
  // Calculate impact of hypotheticals
  const hypotheticalIncome = hypotheticals
    .filter(h => h.type === 'income')
    .reduce((sum, h) => sum + h.amount, 0)
  const hypotheticalExpense = hypotheticals
    .filter(h => h.type === 'expense')
    .reduce((sum, h) => sum + h.amount, 0)
  
  const projectedSavings = (data?.summary.savings ?? 0) + hypotheticalIncome - hypotheticalExpense

  const fetchData = useCallback(async () => {
    if (!user?.id) return
    
    setLoading(true)
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/analytics/money-flow?userId=${user.id}&period=${period}`
      )
      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      console.error('Failed to fetch money flow:', error)
    } finally {
      setLoading(false)
    }
  }, [user?.id, period])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const formatCurrency = (amount: number) => {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`
    return `₹${amount}`
  }

  // Calculate node positions for visualization
  const getNodePositions = () => {
    if (!data) return { incomes: [], expenses: [], balance: null }
    
    const incomeNodes = data.nodes.filter(n => n.id.startsWith('income_'))
    const expenseNodes = data.nodes.filter(n => n.id.startsWith('expense_'))
    const balanceNode = data.nodes.find(n => n.id === 'balance')
    
    const width = 900
    const height = 500
    const leftX = 120
    const centerX = width / 2
    const rightX = width - 120
    
    const incomes = incomeNodes.map((node, i) => ({
      ...node,
      x: leftX,
      y: 80 + (i * (height - 160) / Math.max(incomeNodes.length - 1, 1)),
      amount: data.links.find(l => l.source === node.id)?.value || 0
    }))
    
    const expenses = expenseNodes.map((node, i) => ({
      ...node,
      x: rightX,
      y: 80 + (i * (height - 160) / Math.max(expenseNodes.length - 1, 1)),
      amount: data.links.find(l => l.target === node.id)?.value || 0
    }))
    
    const balance = balanceNode ? {
      ...balanceNode,
      x: centerX,
      y: height / 2,
      amount: data.summary.totalIncome
    } : null
    
    return { incomes, expenses, balance }
  }

  const { incomes, expenses, balance } = getNodePositions()
  const maxLinkValue = data ? Math.max(...data.links.map(l => l.value)) : 1

  // Add a hypothetical scenario
  const addHypothetical = () => {
    if (!newScenario.label || newScenario.amount <= 0) return
    
    const scenario: HypotheticalScenario = {
      id: `hypo_${Date.now()}`,
      type: newScenario.type,
      label: newScenario.label,
      amount: newScenario.amount,
      color: hypotheticalColors[hypotheticals.length % hypotheticalColors.length]
    }
    
    setHypotheticals([...hypotheticals, scenario])
    setNewScenario({ type: 'expense', label: '', amount: 0 })
    setShowAddForm(false)
  }

  // Remove a hypothetical scenario
  const removeHypothetical = (id: string) => {
    setHypotheticals(hypotheticals.filter(h => h.id !== id))
  }

  // Reset all hypotheticals
  const resetWhatIf = () => {
    setHypotheticals([])
    setShowAddForm(false)
  }

  // Get hypothetical node positions
  const getHypotheticalPositions = () => {
    const hypoIncomes = hypotheticals.filter(h => h.type === 'income')
    const hypoExpenses = hypotheticals.filter(h => h.type === 'expense')
    
    const baseIncomeY = incomes.length > 0 ? incomes[incomes.length - 1].y + 60 : 80
    const baseExpenseY = expenses.length > 0 ? expenses[expenses.length - 1].y + 60 : 80
    
    return {
      hypoIncomes: hypoIncomes.map((h, i) => ({
        ...h,
        x: 120,
        y: baseIncomeY + (i * 60)
      })),
      hypoExpenses: hypoExpenses.map((h, i) => ({
        ...h,
        x: 780,
        y: baseExpenseY + (i * 60)
      }))
    }
  }

  const { hypoIncomes, hypoExpenses } = getHypotheticalPositions()

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: `linear-gradient(135deg, ${colors.bgPrimary} 0%, #0a0a0f 50%, ${colors.bgPrimary} 100%)`,
      padding: '32px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Grid Effect */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `
          linear-gradient(${colors.accent}08 1px, transparent 1px),
          linear-gradient(90deg, ${colors.accent}08 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        opacity: 0.5,
        pointerEvents: 'none'
      }} />
      
      {/* Radial Glow Behind */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '800px',
        height: '800px',
        background: `radial-gradient(circle, ${colors.accent}15 0%, transparent 70%)`,
        pointerEvents: 'none'
      }} />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 32, position: 'relative', zIndex: 10 }}
      >
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          marginBottom: 8
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <motion.div 
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: `linear-gradient(135deg, ${colors.accent}, ${colors.accent}80)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 0 40px ${colors.accent}50`
              }}
              animate={{ 
                boxShadow: [
                  `0 0 20px ${colors.accent}30`,
                  `0 0 40px ${colors.accent}50`,
                  `0 0 20px ${colors.accent}30`
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Droplets style={{ width: 28, height: 28, color: 'white' }} />
            </motion.div>
            <div>
              <h1 style={{ 
                fontSize: 32, 
                fontWeight: 800, 
                color: colors.textPrimary,
                margin: 0,
                letterSpacing: '-0.02em'
              }}>
                Money Flow
              </h1>
              <p style={{ 
                fontSize: 14, 
                color: colors.textMuted,
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}>
                <Sparkles size={14} style={{ color: colors.accent }} />
                Real-time flow visualization
              </p>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: 12 }}>
            {/* Period Toggle */}
            <div style={{
              display: 'flex',
              background: `${colors.bgSecondary}80`,
              backdropFilter: 'blur(10px)',
              borderRadius: 12,
              padding: 4,
              border: `1px solid ${colors.border}`
            }}>
              {(['monthly', 'yearly'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 8,
                    border: 'none',
                    background: period === p 
                      ? `linear-gradient(135deg, ${colors.accent}, ${colors.accent}80)` 
                      : 'transparent',
                    color: period === p ? 'white' : colors.textSecondary,
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'all 0.2s',
                    boxShadow: period === p ? `0 4px 20px ${colors.accent}40` : 'none'
                  }}
                >
                  <Calendar size={14} />
                  {p === 'monthly' ? 'This Month' : 'This Year'}
                </button>
              ))}
            </div>

            {/* Refresh */}
            <motion.button
              onClick={fetchData}
              disabled={loading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                padding: '12px 18px',
                borderRadius: 12,
                border: `1px solid ${colors.accent}40`,
                background: `${colors.accent}10`,
                color: colors.accent,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <RefreshCw 
                size={16} 
                style={{ 
                  animation: loading ? 'spin 1s linear infinite' : 'none' 
                }} 
              />
            </motion.button>

            {/* What-If Mode Toggle */}
            <motion.button
              onClick={() => setWhatIfMode(!whatIfMode)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                padding: '12px 18px',
                borderRadius: 12,
                border: whatIfMode 
                  ? `2px solid #f59e0b` 
                  : `1px solid ${colors.border}`,
                background: whatIfMode 
                  ? `linear-gradient(135deg, #f59e0b20, #f59e0b10)` 
                  : colors.bgSecondary,
                color: whatIfMode ? '#f59e0b' : colors.textSecondary,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 600,
                fontSize: 13,
                boxShadow: whatIfMode ? '0 0 20px #f59e0b30' : 'none'
              }}
            >
              <Lightbulb size={16} />
              What-If
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* What-If Mode Panel */}
      <AnimatePresence>
        {whatIfMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              marginBottom: 24,
              position: 'relative',
              zIndex: 10
            }}
          >
            <div style={{
              background: `linear-gradient(135deg, #f59e0b10, ${colors.bgSecondary}80)`,
              backdropFilter: 'blur(20px)',
              borderRadius: 20,
              padding: 24,
              border: `1px solid #f59e0b30`
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                marginBottom: 20
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 20px #f59e0b40'
                  }}>
                    <Lightbulb size={20} color="white" />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: colors.textPrimary }}>
                      What-If Mode
                    </h3>
                    <p style={{ margin: 0, fontSize: 12, color: colors.textMuted }}>
                      Add hypothetical income/expenses to see impact
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <motion.button
                    onClick={() => setShowAddForm(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      padding: '10px 16px',
                      borderRadius: 10,
                      border: 'none',
                      background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                      color: 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontWeight: 600,
                      fontSize: 13,
                      boxShadow: '0 4px 15px #f59e0b40'
                    }}
                  >
                    <Plus size={16} />
                    Add Scenario
                  </motion.button>

                  {hypotheticals.length > 0 && (
                    <motion.button
                      onClick={resetWhatIf}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      style={{
                        padding: '10px 16px',
                        borderRadius: 10,
                        border: `1px solid ${colors.border}`,
                        background: 'transparent',
                        color: colors.textSecondary,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 13
                      }}
                    >
                      <RotateCcw size={14} />
                      Reset
                    </motion.button>
                  )}
                </div>
              </div>

              {/* Add Scenario Form */}
              <AnimatePresence>
                {showAddForm && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    style={{
                      background: colors.bgSecondary,
                      borderRadius: 16,
                      padding: 20,
                      marginBottom: 20,
                      border: `1px solid ${colors.border}`
                    }}
                  >
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      {/* Type Toggle */}
                      <div style={{ flex: '0 0 auto' }}>
                        <label style={{ fontSize: 12, color: colors.textMuted, marginBottom: 8, display: 'block' }}>
                          Type
                        </label>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={() => setNewScenario({ ...newScenario, type: 'income' })}
                            style={{
                              padding: '10px 16px',
                              borderRadius: 8,
                              border: newScenario.type === 'income' ? '2px solid #10b981' : `1px solid ${colors.border}`,
                              background: newScenario.type === 'income' ? '#10b98120' : 'transparent',
                              color: newScenario.type === 'income' ? '#10b981' : colors.textSecondary,
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontSize: 13,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6
                            }}
                          >
                            <ArrowUpRight size={14} />
                            Income
                          </button>
                          <button
                            onClick={() => setNewScenario({ ...newScenario, type: 'expense' })}
                            style={{
                              padding: '10px 16px',
                              borderRadius: 8,
                              border: newScenario.type === 'expense' ? '2px solid #ef4444' : `1px solid ${colors.border}`,
                              background: newScenario.type === 'expense' ? '#ef444420' : 'transparent',
                              color: newScenario.type === 'expense' ? '#ef4444' : colors.textSecondary,
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontSize: 13,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6
                            }}
                          >
                            <ArrowDownRight size={14} />
                            Expense
                          </button>
                        </div>
                      </div>

                      {/* Label Input */}
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <label style={{ fontSize: 12, color: colors.textMuted, marginBottom: 8, display: 'block' }}>
                          Label
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., New Subscription, Freelance Gig"
                          value={newScenario.label}
                          onChange={(e) => setNewScenario({ ...newScenario, label: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            borderRadius: 10,
                            border: `1px solid ${colors.border}`,
                            background: colors.bgPrimary,
                            color: colors.textPrimary,
                            fontSize: 14
                          }}
                        />
                      </div>

                      {/* Amount Input */}
                      <div style={{ flex: '0 0 150px' }}>
                        <label style={{ fontSize: 12, color: colors.textMuted, marginBottom: 8, display: 'block' }}>
                          Amount (₹)
                        </label>
                        <input
                          type="number"
                          placeholder="5000"
                          value={newScenario.amount || ''}
                          onChange={(e) => setNewScenario({ ...newScenario, amount: Number(e.target.value) })}
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            borderRadius: 10,
                            border: `1px solid ${colors.border}`,
                            background: colors.bgPrimary,
                            color: colors.textPrimary,
                            fontSize: 14
                          }}
                        />
                      </div>

                      {/* Action Buttons */}
                      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                        <motion.button
                          onClick={addHypothetical}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          style={{
                            padding: '12px 20px',
                            borderRadius: 10,
                            border: 'none',
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            color: 'white',
                            cursor: 'pointer',
                            fontWeight: 600,
                            fontSize: 13
                          }}
                        >
                          Add
                        </motion.button>
                        <motion.button
                          onClick={() => setShowAddForm(false)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          style={{
                            padding: '12px 16px',
                            borderRadius: 10,
                            border: `1px solid ${colors.border}`,
                            background: 'transparent',
                            color: colors.textSecondary,
                            cursor: 'pointer'
                          }}
                        >
                          <X size={16} />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Hypothetical Scenarios List & Impact */}
              {hypotheticals.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
                  {/* Scenarios List */}
                  <div>
                    <div style={{ fontSize: 12, color: colors.textMuted, marginBottom: 12 }}>
                      Your Scenarios ({hypotheticals.length})
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {hypotheticals.map(h => (
                        <motion.div
                          key={h.id}
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: '10px 14px',
                            borderRadius: 10,
                            background: `${h.color}15`,
                            border: `1px solid ${h.color}40`
                          }}
                        >
                          {h.type === 'income' ? (
                            <ArrowUpRight size={14} style={{ color: '#10b981' }} />
                          ) : (
                            <ArrowDownRight size={14} style={{ color: '#ef4444' }} />
                          )}
                          <span style={{ fontWeight: 600, color: colors.textPrimary, fontSize: 13 }}>
                            {h.label}
                          </span>
                          <span style={{ color: h.type === 'income' ? '#10b981' : '#ef4444', fontWeight: 700, fontSize: 13 }}>
                            {h.type === 'income' ? '+' : '-'}₹{h.amount.toLocaleString('en-IN')}
                          </span>
                          <button
                            onClick={() => removeHypothetical(h.id)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 4,
                              display: 'flex',
                              color: colors.textMuted
                            }}
                          >
                            <X size={14} />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Impact Card */}
                  <div style={{
                    background: `linear-gradient(135deg, ${projectedSavings >= (data?.summary.savings ?? 0) ? '#10b98115' : '#ef444415'}, transparent)`,
                    borderRadius: 16,
                    padding: 20,
                    border: `1px solid ${projectedSavings >= (data?.summary.savings ?? 0) ? '#10b98140' : '#ef444440'}`
                  }}>
                    <div style={{ fontSize: 12, color: colors.textMuted, marginBottom: 8 }}>
                      Projected Savings
                    </div>
                    <div style={{ 
                      fontSize: 28, 
                      fontWeight: 800, 
                      color: projectedSavings >= 0 ? '#10b981' : '#ef4444'
                    }}>
                      ₹{Math.abs(projectedSavings).toLocaleString('en-IN')}
                    </div>
                    <div style={{ 
                      fontSize: 13, 
                      color: projectedSavings >= (data?.summary.savings ?? 0) ? '#10b981' : '#ef4444',
                      marginTop: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6
                    }}>
                      {projectedSavings >= (data?.summary.savings ?? 0) ? (
                        <>
                          <ArrowUpRight size={14} />
                          +₹{(projectedSavings - (data?.summary.savings ?? 0)).toLocaleString('en-IN')} from current
                        </>
                      ) : (
                        <>
                          <ArrowDownRight size={14} />
                          -₹{((data?.summary.savings ?? 0) - projectedSavings).toLocaleString('en-IN')} from current
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 20,
          marginBottom: 32,
          position: 'relative',
          zIndex: 10
        }}
      >
        {/* Income Card */}
        <motion.div 
          whileHover={{ scale: 1.02, y: -4 }}
          style={{
            background: `linear-gradient(135deg, ${colors.bgSecondary}90, ${colors.bgSecondary}50)`,
            backdropFilter: 'blur(20px)',
            borderRadius: 20,
            padding: 24,
            border: `1px solid #10b98130`,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <motion.div
            style={{
              position: 'absolute',
              top: -30,
              right: -30,
              width: 100,
              height: 100,
              borderRadius: '50%',
              background: '#10b981',
              filter: 'blur(40px)',
              opacity: 0.3
            }}
            animate={{ opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 3, repeat: Infinity }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #10b981, #059669)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 20px #10b98140'
            }}>
              <TrendingUp style={{ width: 22, height: 22, color: 'white' }} />
            </div>
            <span style={{ fontSize: 13, color: colors.textSecondary, fontWeight: 500 }}>Total Income</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#10b981' }}>
            ₹<AnimatedCounter value={data?.summary.totalIncome || 0} />
          </div>
        </motion.div>

        {/* Expense Card */}
        <motion.div 
          whileHover={{ scale: 1.02, y: -4 }}
          style={{
            background: `linear-gradient(135deg, ${colors.bgSecondary}90, ${colors.bgSecondary}50)`,
            backdropFilter: 'blur(20px)',
            borderRadius: 20,
            padding: 24,
            border: `1px solid #ef444430`,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <motion.div
            style={{
              position: 'absolute',
              top: -30,
              right: -30,
              width: 100,
              height: 100,
              borderRadius: '50%',
              background: '#ef4444',
              filter: 'blur(40px)',
              opacity: 0.3
            }}
            animate={{ opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 20px #ef444440'
            }}>
              <TrendingDown style={{ width: 22, height: 22, color: 'white' }} />
            </div>
            <span style={{ fontSize: 13, color: colors.textSecondary, fontWeight: 500 }}>Total Expenses</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#ef4444' }}>
            ₹<AnimatedCounter value={data?.summary.totalExpense || 0} />
          </div>
        </motion.div>

        {/* Savings Card */}
        <motion.div 
          whileHover={{ scale: 1.02, y: -4 }}
          style={{
            background: `linear-gradient(135deg, ${colors.bgSecondary}90, ${colors.bgSecondary}50)`,
            backdropFilter: 'blur(20px)',
            borderRadius: 20,
            padding: 24,
            border: `1px solid ${colors.accent}30`,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <motion.div
            style={{
              position: 'absolute',
              top: -30,
              right: -30,
              width: 100,
              height: 100,
              borderRadius: '50%',
              background: colors.accent,
              filter: 'blur(40px)',
              opacity: 0.3
            }}
            animate={{ opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 3, repeat: Infinity, delay: 1 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: `linear-gradient(135deg, ${colors.accent}, ${colors.accent}80)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 4px 20px ${colors.accent}40`
            }}>
              <Wallet style={{ width: 22, height: 22, color: 'white' }} />
            </div>
            <span style={{ fontSize: 13, color: colors.textSecondary, fontWeight: 500 }}>Net Savings</span>
          </div>
          <div style={{ 
            fontSize: 32, 
            fontWeight: 800, 
            color: (data?.summary.savings ?? 0) >= 0 ? colors.accent : '#ef4444' 
          }}>
            ₹<AnimatedCounter value={Math.abs(data?.summary.savings || 0)} />
          </div>
        </motion.div>

        {/* Flow Status Card */}
        <motion.div 
          whileHover={{ scale: 1.02, y: -4 }}
          style={{
            background: `linear-gradient(135deg, ${colors.accent}15, ${colors.bgSecondary}50)`,
            backdropFilter: 'blur(20px)',
            borderRadius: 20,
            padding: 24,
            border: `1px solid ${colors.accent}40`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 12
          }}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 12,
            color: colors.textSecondary,
            fontSize: 13
          }}>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#10b981',
                boxShadow: '0 0 10px #10b981'
              }}
            />
            Live Flow Active
          </div>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 8,
            color: colors.textMuted,
            fontSize: 12
          }}>
            <span style={{ color: '#10b981', fontWeight: 600 }}>Income</span>
            <motion.div
              animate={{ x: [0, 10, 0] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <ArrowRight size={14} />
            </motion.div>
            <span style={{ color: colors.accent, fontWeight: 600 }}>Balance</span>
            <motion.div
              animate={{ x: [0, 10, 0] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.3 }}
            >
              <ArrowRight size={14} />
            </motion.div>
            <span style={{ color: '#ef4444', fontWeight: 600 }}>Expenses</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Main Flow Visualization */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        style={{
          background: `linear-gradient(135deg, ${colors.bgSecondary}80, ${colors.bgSecondary}40)`,
          backdropFilter: 'blur(20px)',
          borderRadius: 24,
          padding: 32,
          border: `1px solid ${colors.border}50`,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Inner Glow */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '400px',
          height: '400px',
          background: `radial-gradient(circle, ${colors.accent}10 0%, transparent 70%)`,
          pointerEvents: 'none'
        }} />

        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          marginBottom: 24,
          position: 'relative',
          zIndex: 10
        }}>
          <div>
            <h2 style={{ 
              fontSize: 20, 
              fontWeight: 700, 
              color: colors.textPrimary,
              margin: 0,
              marginBottom: 4
            }}>
              Flow Visualization
            </h2>
            <p style={{ 
              fontSize: 13, 
              color: colors.textMuted,
              margin: 0
            }}>
              Interactive money flow from sources to destinations
            </p>
          </div>
          
          {/* Legend */}
          <div style={{ display: 'flex', gap: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ 
                width: 16, 
                height: 16, 
                borderRadius: 4, 
                background: 'linear-gradient(135deg, #10b981, #059669)',
                boxShadow: '0 0 10px #10b98150'
              }} />
              <span style={{ fontSize: 12, color: colors.textSecondary }}>Income</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ 
                width: 16, 
                height: 16, 
                borderRadius: 4, 
                background: `linear-gradient(135deg, ${colors.accent}, ${colors.accent}80)`,
                boxShadow: `0 0 10px ${colors.accent}50`
              }} />
              <span style={{ fontSize: 12, color: colors.textSecondary }}>Balance</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ 
                width: 16, 
                height: 16, 
                borderRadius: 4, 
                background: 'linear-gradient(90deg, #f97316, #8b5cf6, #3b82f6)',
                boxShadow: '0 0 10px #f9731650'
              }} />
              <span style={{ fontSize: 12, color: colors.textSecondary }}>Expenses</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{
            height: 500,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16
          }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Zap size={40} style={{ color: colors.accent }} />
            </motion.div>
            <span style={{ color: colors.textMuted }}>Loading flow data...</span>
          </div>
        ) : data && incomes.length > 0 ? (
          <svg 
            ref={svgRef}
            width="100%" 
            height="500" 
            viewBox="0 0 900 500"
            style={{ overflow: 'visible' }}
          >
            {/* Flow Paths - Income to Balance */}
            {incomes.map((income, i) => balance && (
              <FlowPath
                key={`path-income-${i}`}
                startX={income.x + 50}
                startY={income.y}
                endX={balance.x - 60}
                endY={balance.y}
                value={income.amount}
                maxValue={maxLinkValue}
                color="#10b981"
                isHovered={hoveredNode === income.id || hoveredNode === 'balance'}
              />
            ))}
            
            {/* Flow Paths - Balance to Expenses */}
            {expenses.map((expense, i) => balance && (
              <FlowPath
                key={`path-expense-${i}`}
                startX={balance.x + 60}
                startY={balance.y}
                endX={expense.x - 50}
                endY={expense.y}
                value={expense.amount}
                maxValue={maxLinkValue}
                color={expense.color}
                isHovered={hoveredNode === expense.id || hoveredNode === 'balance'}
              />
            ))}
            
            {/* Flowing Particles - Income */}
            {incomes.map((income, i) => balance && (
              <FlowingParticle
                key={`particle-income-${i}`}
                startX={income.x + 50}
                startY={income.y}
                endX={balance.x - 60}
                endY={balance.y}
                color="#10b981"
                delay={i * 0.5}
              />
            ))}
            
            {/* Flowing Particles - Expenses */}
            {expenses.map((expense, i) => balance && (
              <FlowingParticle
                key={`particle-expense-${i}`}
                startX={balance.x + 60}
                startY={balance.y}
                endX={expense.x - 50}
                endY={expense.y}
                color={expense.color}
                delay={i * 0.3 + 1.5}
              />
            ))}
            
            {/* Income Nodes */}
            {incomes.map((income, i) => (
              <GlowingNode
                key={income.id}
                x={income.x}
                y={income.y}
                label={income.label}
                amount={income.amount}
                color="#10b981"
                type="income"
                isHovered={hoveredNode === income.id}
                onHover={(h) => setHoveredNode(h ? income.id : null)}
              />
            ))}
            
            {/* Balance Node */}
            {balance && (
              <GlowingNode
                x={balance.x}
                y={balance.y}
                label="Balance"
                amount={data.summary.totalIncome}
                color={colors.accent}
                type="balance"
                isHovered={hoveredNode === 'balance'}
                onHover={(h) => setHoveredNode(h ? 'balance' : null)}
              />
            )}
            
            {/* Expense Nodes */}
            {expenses.map((expense, i) => (
              <GlowingNode
                key={expense.id}
                x={expense.x}
                y={expense.y}
                label={expense.label}
                amount={expense.amount}
                color={expense.color}
                type="expense"
                isHovered={hoveredNode === expense.id}
                onHover={(h) => setHoveredNode(h ? expense.id : null)}
              />
            ))}
          </svg>
        ) : (
          <div style={{
            height: 500,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            color: colors.textMuted
          }}>
            <Droplets size={48} style={{ opacity: 0.3 }} />
            <span>No transaction data for this period</span>
          </div>
        )}
      </motion.div>

      {/* CSS for animations */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Category Breakdown Section */}
      {data && expenses.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{
            marginTop: 32,
            background: `linear-gradient(135deg, ${colors.bgSecondary}80, ${colors.bgSecondary}40)`,
            backdropFilter: 'blur(20px)',
            borderRadius: 24,
            padding: 32,
            border: `1px solid ${colors.border}50`,
            position: 'relative',
            zIndex: 10
          }}
        >
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ 
              fontSize: 20, 
              fontWeight: 700, 
              color: colors.textPrimary,
              margin: 0,
              marginBottom: 4
            }}>
              📊 Spending Breakdown
            </h2>
            <p style={{ 
              fontSize: 13, 
              color: colors.textMuted,
              margin: 0
            }}>
              Where your money is going this {period === 'monthly' ? 'month' : 'year'}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {expenses
              .sort((a, b) => b.amount - a.amount)
              .map((expense, i) => {
                const percentage = data.summary.totalExpense > 0 
                  ? ((expense.amount / data.summary.totalExpense) * 100).toFixed(1)
                  : '0'
                const percentageNum = parseFloat(percentage)
                
                return (
                  <motion.div
                    key={expense.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * i }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    style={{
                      background: `linear-gradient(135deg, ${expense.color}10, transparent)`,
                      borderRadius: 16,
                      padding: 20,
                      border: `1px solid ${expense.color}30`,
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          background: `linear-gradient(135deg, ${expense.color}, ${expense.color}80)`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: `0 4px 15px ${expense.color}40`,
                          fontSize: 18
                        }}>
                          {expense.label === 'Food & Dining' ? '🍔' :
                           expense.label === 'Shopping' ? '🛍️' :
                           expense.label === 'Transportation' ? '🚗' :
                           expense.label === 'Entertainment' ? '🎬' :
                           expense.label === 'Utilities' ? '💡' :
                           expense.label === 'Healthcare' ? '🏥' :
                           expense.label === 'Groceries' ? '🛒' :
                           expense.label === 'UPI & Transfers' ? '💸' :
                           expense.label === 'Subscriptions' ? '📱' : '💰'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: colors.textPrimary, fontSize: 14 }}>
                            {expense.label}
                          </div>
                          <div style={{ fontSize: 12, color: colors.textMuted }}>
                            {percentage}% of spending
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, color: expense.color, fontSize: 18 }}>
                          ₹{expense.amount.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div style={{
                      height: 6,
                      background: `${colors.border}50`,
                      borderRadius: 3,
                      overflow: 'hidden'
                    }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentageNum}%` }}
                        transition={{ duration: 1, delay: 0.1 * i }}
                        style={{
                          height: '100%',
                          background: `linear-gradient(90deg, ${expense.color}, ${expense.color}80)`,
                          borderRadius: 3,
                          boxShadow: `0 0 10px ${expense.color}50`
                        }}
                      />
                    </div>
                  </motion.div>
                )
              })}
          </div>

          {/* Income Sources */}
          {incomes.length > 0 && (
            <>
              <div style={{ marginTop: 32, marginBottom: 24 }}>
                <h2 style={{ 
                  fontSize: 20, 
                  fontWeight: 700, 
                  color: colors.textPrimary,
                  margin: 0,
                  marginBottom: 4
                }}>
                  💰 Income Sources
                </h2>
                <p style={{ 
                  fontSize: 13, 
                  color: colors.textMuted,
                  margin: 0
                }}>
                  Where your money is coming from
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                {incomes
                  .sort((a, b) => b.amount - a.amount)
                  .map((income, i) => {
                    const percentage = data.summary.totalIncome > 0 
                      ? ((income.amount / data.summary.totalIncome) * 100).toFixed(1)
                      : '0'
                    const percentageNum = parseFloat(percentage)
                    
                    return (
                      <motion.div
                        key={income.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * i }}
                        whileHover={{ scale: 1.02, y: -2 }}
                        style={{
                          background: `linear-gradient(135deg, #10b98110, transparent)`,
                          borderRadius: 16,
                          padding: 20,
                          border: `1px solid #10b98130`,
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{
                              width: 40,
                              height: 40,
                              borderRadius: 10,
                              background: 'linear-gradient(135deg, #10b981, #059669)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: '0 4px 15px #10b98140',
                              fontSize: 18
                            }}>
                              {income.label === 'Salary' ? '💼' :
                               income.label === 'Freelance' ? '💻' :
                               income.label === 'Investments' ? '📈' :
                               income.label === 'Refunds' ? '↩️' : '💵'}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, color: colors.textPrimary, fontSize: 14 }}>
                                {income.label}
                              </div>
                              <div style={{ fontSize: 12, color: colors.textMuted }}>
                                {percentage}% of income
                              </div>
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 700, color: '#10b981', fontSize: 18 }}>
                              ₹{income.amount.toLocaleString('en-IN')}
                            </div>
                          </div>
                        </div>
                        
                        {/* Progress Bar */}
                        <div style={{
                          height: 6,
                          background: `${colors.border}50`,
                          borderRadius: 3,
                          overflow: 'hidden'
                        }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentageNum}%` }}
                            transition={{ duration: 1, delay: 0.1 * i }}
                            style={{
                              height: '100%',
                              background: 'linear-gradient(90deg, #10b981, #059669)',
                              borderRadius: 3,
                              boxShadow: '0 0 10px #10b98150'
                            }}
                          />
                        </div>
                      </motion.div>
                    )
                  })}
              </div>
            </>
          )}
        </motion.div>
      )}

      {/* Hover Tooltip */}
      <AnimatePresence>
        {hoveredNode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{
              position: 'fixed',
              top: 20,
              right: 20,
              background: `${colors.bgSecondary}f0`,
              backdropFilter: 'blur(20px)',
              borderRadius: 16,
              padding: 20,
              border: `1px solid ${colors.border}`,
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              zIndex: 1000,
              minWidth: 200
            }}
          >
            {(() => {
              const node = [...incomes, ...expenses, balance].find(n => n?.id === hoveredNode)
              if (!node) return null
              
              const isIncome = node.id.startsWith('income_')
              const isExpense = node.id.startsWith('expense_')
              const total = isIncome ? data?.summary.totalIncome : (isExpense ? data?.summary.totalExpense : null)
              const percentage = total ? ((node.amount / total) * 100).toFixed(1) : null
              
              return (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div style={{
                      width: 12,
                      height: 12,
                      borderRadius: 3,
                      background: node.color,
                      boxShadow: `0 0 10px ${node.color}`
                    }} />
                    <span style={{ fontWeight: 600, color: colors.textPrimary, fontSize: 16 }}>
                      {node.label}
                    </span>
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: node.color, marginBottom: 8 }}>
                    ₹{node.amount.toLocaleString('en-IN')}
                  </div>
                  {percentage && (
                    <div style={{ fontSize: 13, color: colors.textMuted }}>
                      {percentage}% of {isIncome ? 'total income' : 'total expenses'}
                    </div>
                  )}
                  {node.id === 'balance' && (
                    <div style={{ fontSize: 13, color: colors.textMuted }}>
                      Central hub for all money flow
                    </div>
                  )}
                </>
              )
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  PiggyBank, TrendingUp, TrendingDown, RefreshCw, Loader2, 
  Briefcase, PieChart, Eye, Plus, X, Activity, Shield,
  ArrowUpRight, ArrowDownRight, ChevronDown, Search,
  MessageCircle, Send, Zap, Brain, Coins, Wallet
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

interface Holding {
  id: string
  symbol: string
  name: string
  quantity: number
  avgCost: number
  currentPrice: number
  currentValue: number
  pnl: number
  pnlPercent: number
  assetType: string
}

interface Portfolio {
  id: string
  name: string
  riskProfile: string
  totalValue: number
  totalCurrentValue: number
  totalPnl: number
  totalPnlPercent: number
  holdings: Holding[]
  allocation: Record<string, number>
}

interface WatchStock {
  symbol: string
  name: string
  price: number
  assetType: string
}

interface ChatMessage {
  role: 'user' | 'ai'
  content: string
  timestamp: Date
}

interface PredictionData {
  day: number
  price: number
  change: number
}

const ASSET_COLORS: Record<string, string> = {
  STOCK: '#3b82f6',
  ETF: '#10b981',
  BOND: '#f59e0b',
  CRYPTO: '#8b5cf6',
  MUTUAL_FUND: '#ec4899'
}

const TIMELINES = [
  { key: '1D', label: '1D', days: 1 },
  { key: '1W', label: '1W', days: 7 },
  { key: '1M', label: '1M', days: 30 },
  { key: '3M', label: '3M', days: 90 },
  { key: '1Y', label: '1Y', days: 365 },
]

const POPULAR_STOCKS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', price: 2456.80, assetType: 'STOCK' },
  { symbol: 'TCS', name: 'Tata Consultancy', price: 3892.15, assetType: 'STOCK' },
  { symbol: 'INFY', name: 'Infosys Limited', price: 1523.40, assetType: 'STOCK' },
  { symbol: 'HDFC', name: 'HDFC Bank', price: 1678.90, assetType: 'STOCK' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', price: 1045.30, assetType: 'STOCK' },
  { symbol: 'SBIN', name: 'State Bank of India', price: 623.45, assetType: 'STOCK' },
  { symbol: 'WIPRO', name: 'Wipro Limited', price: 412.60, assetType: 'STOCK' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors', price: 789.25, assetType: 'STOCK' },
  { symbol: 'DOGE', name: 'Dogecoin', price: 25.50, assetType: 'CRYPTO' },
  { symbol: 'SOL', name: 'Solana', price: 12500.00, assetType: 'CRYPTO' },
]

const SYMBOL_MAP: Record<string, string> = {
  'NIFTYBEES': 'NIFTYBEES.NS',
  'BTC': 'BTC-USD',
  'ETH': 'ETH-USD',
  'SOL': 'SOL-USD',
  'DOGE': 'DOGE-USD',
  'RELIANCE': 'RELIANCE.NS',
  'TCS': 'TCS.NS',
  'INFY': 'INFY.NS',
  'HDFCBANK': 'HDFCBANK.NS',
  'SBIN': 'SBIN.NS',
  'TATAMOTORS': 'TATAMOTORS.NS',
  'WIPRO': 'WIPRO.NS',
  'ICICIBANK': 'ICICIBANK.NS',
  'GOLD': 'GOLD', // Barrick Gold (USD) - consistent with user's "Gold is right" comment, or maybe they mean GOLD.NS? Leaving as is if working.
}

// Fetch stock history from API with optional abort signal
const fetchStockHistory = async (symbol: string, range: string, signal?: AbortSignal) => {
  // 1. Check explicit map
  // 2. Try original
  // 3. Try suffixes based on type detection
  
  const mappedSymbol = SYMBOL_MAP[symbol] || SYMBOL_MAP[symbol.toUpperCase()]
  
  const variants: string[] = []
  if (mappedSymbol) variants.push(mappedSymbol)
  
  variants.push(symbol)
  
  // Add suffixes if not already mapped
  if (!mappedSymbol) {
    variants.push(`${symbol}.NS`)
    variants.push(`${symbol}-USD`)
  }
  
  // Remove duplicates
  const symbolsToTry = [...new Set(variants)]
  
  console.log('Fetching:', symbol, 'Mapped:', mappedSymbol, 'Trying:', symbolsToTry)
  
  for (const sym of symbolsToTry) {
     try {
       const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/stocks/history?symbol=${sym}&range=${range}`, { signal })
       if (!response.ok) continue
       
       const data = await response.json()
       if (data.history && data.history.length > 0) {
         console.log('Success with symbol:', sym, 'Currency:', data.currency)
         
         // Convert USD to INR if needed (approx rate 86.5)
         const rate = data.currency === 'USD' ? 86.5 : 1
         
         return data.history.map((item: { date: string; price: number }) => {
           const date = new Date(item.date)
           return {
             date: range === '1D' ? date.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })
                 : range === '1W' || range === '1M' ? date.toLocaleDateString('en', { month: 'short', day: 'numeric' })
                 : date.toLocaleDateString('en', { month: 'short', year: '2-digit' }),
             price: item.price * rate,
             fullDate: date.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })
           }
         })
       }
     } catch (err) {
       // If aborted, stop trying variants
       if (err instanceof Error && err.name === 'AbortError') {
         console.log('Fetch aborted for', symbol)
         return []
       }
       continue
     }
  }
  
  console.error('Failed to fetch stock history for', symbol, '- all variants failed')
  return []
}

// Predictions are now fetched from the Gemini AI backend API\n// POST /api/investments/predict

export default function Investments() {
  const { colors, isDark } = useTheme()
  const { user } = useAuth()
  const chatEndRef = useRef<HTMLDivElement>(null)

  const [loading, setLoading] = useState(true)
  const [portfolios, setPortfolios] = useState<Portfolio[]>([])
  const [selectedHolding, setSelectedHolding] = useState<Holding | null>(null)
  const [activeTab, setActiveTab] = useState<'holdings' | 'watchlist'>('holdings')
  const [chartStock, setChartStock] = useState<string>('')
  const [stockHistory, setStockHistory] = useState<{date: string; price: number | null; fullDate: string; predicted?: number | null}[]>([])
  const [showPrediction, setShowPrediction] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [timeline, setTimeline] = useState('1M')
  const [addStockModal, setAddStockModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [watchlist, setWatchlist] = useState<WatchStock[]>([])
  
  // Chat & Prediction states
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: 'ai', content: "Hi! I'm your AI investment assistant. Ask me about stocks, portfolio optimization, or market trends.", timestamp: new Date() }
  ])
  const [chatInput, setChatInput] = useState('')
  const [predictionModal, setPredictionModal] = useState(false)
  const [predictionDays, setPredictionDays] = useState(7)
  const [predictions, setPredictions] = useState<PredictionData[]>([])
  const [predictionLoading, setPredictionLoading] = useState(false)
  const [predictionStock, setPredictionStock] = useState<WatchStock | null>(null)

  const fetchData = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/investments?userId=${user.id}`)
      const data = await response.json()
      const portfolioData = data.portfolios || []
      setPortfolios(portfolioData)
      
      const holdings = portfolioData.flatMap((p: Portfolio) => p.holdings)
      if (holdings.length > 0 && !chartStock) {
        setChartStock(holdings[0].symbol)
        // Fetch initial data
        fetchStockHistory(holdings[0].symbol, timeline).then(data => setStockHistory(data))
      }
    } catch (err) {
      console.error('Failed to fetch investments:', err)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => { fetchData() }, [fetchData])

  // Fetch stock history when chartStock or timeline changes
  useEffect(() => {
    if (!chartStock) return
    
    const controller = new AbortController()
    setStockHistory([]) // Clear previous data immediately
    
    console.log('Fetching history for:', chartStock, timeline)
    
    fetchStockHistory(chartStock, timeline, controller.signal).then(data => {
      // Only set if not aborted (data will be empty array if aborted)
      if (data.length > 0) {
        setStockHistory(data)
      }
    })
    
    return () => {
      controller.abort() // Cancel pending request on cleanup
    }
  }, [chartStock, timeline])

  const handleStockChange = (symbol: string) => {
    setChartStock(symbol)
    setDropdownOpen(false)
    clearPrediction()
  }

  const handleWatchStockChange = (stock: WatchStock) => {
    setChartStock(stock.symbol)
    setDropdownOpen(false)
    clearPrediction()
  }

  const handleTimelineChange = (key: string) => {
    setTimeline(key)
  }

  const handleAddStock = (stock: WatchStock) => {
    const existsInHoldings = allHoldings.some(h => h.symbol === stock.symbol)
    const existsInWatchlist = watchlist.some(w => w.symbol === stock.symbol)
    if (!existsInHoldings && !existsInWatchlist) {
      setWatchlist(prev => [...prev, stock])
    }
    setAddStockModal(false)
    setSearchQuery('')
  }

  const handleSendChat = async () => {
    if (!chatInput.trim()) return
    const userMsg: ChatMessage = { role: 'user', content: chatInput, timestamp: new Date() }
    setChatMessages(prev => [...prev, userMsg])
    setChatInput('')
    
    // Simulate AI response
    setTimeout(() => {
      const responses = [
        `Based on your portfolio, I recommend diversifying into ${chartStock || 'blue-chip stocks'}.`,
        `The market sentiment for your holdings looks positive. Consider holding your current positions.`,
        `For ${chartStock || 'this stock'}, analysts predict moderate growth. Keep monitoring the 50-day moving average.`,
        `Your portfolio health score suggests good diversification. Consider adding more ETFs for stability.`,
      ]
      const aiMsg: ChatMessage = {
        role: 'ai',
        content: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date()
      }
      setChatMessages(prev => [...prev, aiMsg])
    }, 1000)
  }

  const handleGetPrediction = async () => {
    // Use selected prediction stock or fall back to current chart stock
    const stockToPredict = predictionStock || (currentChartStock ? {
      symbol: currentChartStock.symbol,
      name: currentChartStock.name,
      price: currentChartStock.currentPrice,
      assetType: currentChartStock.assetType
    } : null)
    
    if (!stockToPredict) {
      console.error('No stock selected for prediction')
      return
    }
    
    setPredictionLoading(true)
    
    try {
      // Fetch historical data for the stock if we don't have it
      let historyData = stockHistory
      if (chartStock !== stockToPredict.symbol || stockHistory.length === 0) {
        historyData = await fetchStockHistory(stockToPredict.symbol, '1M')
      }
      
      // Get the current price from history or stock data
      const lastPrice = historyData.length > 0 ? historyData[historyData.length - 1].price : null
      const currentPrice = lastPrice ?? stockToPredict.price
      
      // Call Gemini API for predictions
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
      const response = await fetch(`${API_URL}/api/investments/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: stockToPredict.symbol,
          stockName: stockToPredict.name,
          currentPrice,
          historicalPrices: historyData.map(d => d.price).filter(p => p !== null),
          days: predictionDays
        })
      })
      
      const data = await response.json()
      const preds = data.predictions || []
      
      // Create new chart data with predictions appended
      const historicalData = historyData.map(d => ({ ...d, predicted: null as number | null }))
      const predictionData = preds.map((p: { day: number; price: number }) => {
        const futureDate = new Date()
        futureDate.setDate(futureDate.getDate() + p.day)
        return {
          date: futureDate.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
          price: null as number | null,
          predicted: p.price,
          fullDate: futureDate.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }) + ' (AI Predicted)'
        }
      })
      
      // Add connection point (last historical becomes first prediction)
      if (historicalData.length > 0 && historicalData[historicalData.length - 1].price) {
        historicalData[historicalData.length - 1].predicted = historicalData[historicalData.length - 1].price
      }
      
      // Update chart stock to match prediction stock
      setChartStock(stockToPredict.symbol)
      setStockHistory([...historicalData, ...predictionData])
      setPredictions(preds)
      setShowPrediction(true)
      setPredictionModal(false)
    } catch (error) {
      console.error('Prediction failed:', error)
    } finally {
      setPredictionLoading(false)
    }
  }

  const clearPrediction = () => {
    setShowPrediction(false)
    setPredictions([])
    // Regenerate history without predictions
    const holding = allHoldings.find(h => h.symbol === chartStock) || watchlist.find(w => w.symbol === chartStock)
    if (holding) {
       fetchStockHistory(chartStock, timeline).then(data => setStockHistory(data))
    }
  }

  const totalValue = portfolios.reduce((sum, p) => sum + p.totalCurrentValue, 0)
  const totalPnl = portfolios.reduce((sum, p) => sum + p.totalPnl, 0)
  const totalPnlPercent = totalValue > 0 ? (totalPnl / (totalValue - totalPnl)) * 100 : 0
  const allHoldings = portfolios.flatMap(p => p.holdings)

  const allChartStocks = [
    ...allHoldings.map(h => ({ symbol: h.symbol, name: h.name, price: h.currentPrice, assetType: h.assetType, isHolding: true })),
    ...watchlist.map(w => ({ ...w, isHolding: false }))
  ]

  const currentChartHolding = allHoldings.find(h => h.symbol === chartStock)
  const currentWatchStock = watchlist.find(w => w.symbol === chartStock)
  const currentChartStock = currentChartHolding || (currentWatchStock ? {
    symbol: currentWatchStock.symbol, name: currentWatchStock.name,
    currentPrice: currentWatchStock.price, assetType: currentWatchStock.assetType
  } : null)

  const priceChange = stockHistory.length >= 2 ? stockHistory[stockHistory.length - 1].price - stockHistory[0].price : 0
  const priceChangePercent = stockHistory.length >= 2 && stockHistory[0].price > 0 ? (priceChange / stockHistory[0].price) * 100 : 0

  const calculateHealthScore = () => {
    if (allHoldings.length === 0) return 0
    let score = 50
    score += new Set(allHoldings.map(h => h.assetType)).size * 10
    if (totalPnlPercent > 10) score += 20
    else if (totalPnlPercent > 0) score += 10
    else if (totalPnlPercent < -10) score -= 15
    return Math.min(100, Math.max(0, score))
  }
  const healthScore = calculateHealthScore()

  const totalAllocation: Record<string, number> = {}
  portfolios.forEach(p => {
    Object.entries(p.allocation).forEach(([type, value]) => {
      totalAllocation[type] = (totalAllocation[type] || 0) + value
    })
  })

  const filteredStocks = POPULAR_STOCKS.filter(s => 
    s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ padding: 24, maxWidth: 1400, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary, display: 'flex', alignItems: 'center', gap: 12 }}>
            Investments <PiggyBank size={28} color={colors.accent} />
          </h1>
          <p style={{ color: colors.textMuted }}>Track and analyze your portfolio</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => setAddStockModal(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: colors.accent, border: 'none', borderRadius: 8, color: 'white', cursor: 'pointer', fontWeight: 500 }}>
            <Plus size={18} /> Add Stock
          </button>
          <button onClick={fetchData} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: colors.glassOverlay, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.textSecondary, cursor: loading ? 'wait' : 'pointer' }}>
            <RefreshCw size={18} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
          <Loader2 size={40} color={colors.accent} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : portfolios.length === 0 ? (
        <div style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 60, textAlign: 'center' }}>
          <Briefcase size={48} color={colors.textMuted} style={{ marginBottom: 16 }} />
          <h3 style={{ color: colors.textPrimary, marginBottom: 8 }}>No Portfolios Yet</h3>
          <p style={{ color: colors.textMuted }}>Start investing to see your portfolio here.</p>
        </div>
      ) : (
        <>
          {/* Unique Stats Row - Glass Orbs Design */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 28 }}>
            {/* Total Value - Gradient Orb */}
            <motion.div whileHover={{ scale: 1.02, y: -4 }} style={{
              background: `linear-gradient(135deg, ${isDark ? '#1e3a5f' : '#e0f2fe'}, ${isDark ? '#0f172a' : '#f0f9ff'})`,
              borderRadius: 20, padding: 24, position: 'relative', overflow: 'hidden',
              border: `1px solid ${isDark ? '#1e40af30' : '#3b82f630'}`
            }}>
              <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #06b6d4)', opacity: 0.2 }} />
              <Wallet size={32} color="#3b82f6" style={{ marginBottom: 12 }} />
              <p style={{ color: colors.textMuted, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Total Value</p>
              <p style={{ fontSize: 26, fontWeight: 800, color: colors.textPrimary }}>₹{(totalValue / 100000).toFixed(2)}L</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 8 }}>
                <Zap size={14} color="#3b82f6" />
                <span style={{ fontSize: 11, color: '#3b82f6' }}>{allHoldings.length} assets</span>
              </div>
            </motion.div>

            {/* P&L - Glowing Ring */}
            <motion.div whileHover={{ scale: 1.02, y: -4 }} style={{
              background: `linear-gradient(135deg, ${totalPnl >= 0 ? (isDark ? '#052e16' : '#dcfce7') : (isDark ? '#450a0a' : '#fee2e2')}, ${isDark ? '#0f172a' : '#f8fafc'})`,
              borderRadius: 20, padding: 24, position: 'relative', overflow: 'hidden',
              border: `1px solid ${totalPnl >= 0 ? '#22c55e30' : '#ef444430'}`
            }}>
              <div style={{ position: 'absolute', top: 20, right: 20, width: 60, height: 60, borderRadius: '50%', border: `3px solid ${totalPnl >= 0 ? '#22c55e' : '#ef4444'}`, opacity: 0.3 }} />
              <div style={{ position: 'absolute', top: 30, right: 30, width: 40, height: 40, borderRadius: '50%', border: `2px solid ${totalPnl >= 0 ? '#22c55e' : '#ef4444'}`, opacity: 0.2 }} />
              {totalPnl >= 0 ? <TrendingUp size={32} color="#22c55e" style={{ marginBottom: 12 }} /> : <TrendingDown size={32} color="#ef4444" style={{ marginBottom: 12 }} />}
              <p style={{ color: colors.textMuted, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Total P&L</p>
              <p style={{ fontSize: 26, fontWeight: 800, color: totalPnl >= 0 ? '#22c55e' : '#ef4444' }}>
                {totalPnl >= 0 ? '+' : ''}₹{Math.abs(totalPnl / 1000).toFixed(1)}K
              </p>
              <span style={{ fontSize: 12, color: totalPnl >= 0 ? '#22c55e' : '#ef4444', background: totalPnl >= 0 ? '#22c55e15' : '#ef444415', padding: '2px 8px', borderRadius: 12 }}>
                {totalPnlPercent >= 0 ? '↑' : '↓'} {Math.abs(totalPnlPercent).toFixed(1)}%
              </span>
            </motion.div>

            {/* Holdings Count - Hexagon Style */}
            <motion.div whileHover={{ scale: 1.02, y: -4 }} style={{
              background: `linear-gradient(135deg, ${isDark ? '#1e1b4b' : '#ede9fe'}, ${isDark ? '#0f172a' : '#f8fafc'})`,
              borderRadius: 20, padding: 24, position: 'relative', overflow: 'hidden',
              border: `1px solid ${isDark ? '#6366f130' : '#8b5cf630'}`
            }}>
              <div style={{ position: 'absolute', bottom: -10, right: -10, width: 80, height: 80, background: '#8b5cf6', opacity: 0.1, transform: 'rotate(45deg)' }} />
              <Coins size={32} color="#8b5cf6" style={{ marginBottom: 12 }} />
              <p style={{ color: colors.textMuted, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Holdings</p>
              <p style={{ fontSize: 26, fontWeight: 800, color: colors.textPrimary }}>{allHoldings.length}</p>
              <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                {Object.keys(totalAllocation).slice(0, 3).map((type) => (
                  <span key={type} style={{ width: 8, height: 8, borderRadius: '50%', background: ASSET_COLORS[type] }} />
                ))}
              </div>
            </motion.div>

            {/* Health Score - Circular Progress */}
            <motion.div whileHover={{ scale: 1.02, y: -4 }} style={{
              background: `linear-gradient(135deg, ${isDark ? '#0c4a6e' : '#e0f2fe'}, ${isDark ? '#0f172a' : '#f8fafc'})`,
              borderRadius: 20, padding: 24, position: 'relative', overflow: 'hidden',
              border: `1px solid ${isDark ? '#0ea5e930' : '#06b6d430'}`
            }}>
              <div style={{ position: 'absolute', top: 16, right: 16 }}>
                <svg width="56" height="56" viewBox="0 0 56 56">
                  <circle cx="28" cy="28" r="24" fill="none" stroke={isDark ? '#1e293b' : '#e2e8f0'} strokeWidth="4" />
                  <circle cx="28" cy="28" r="24" fill="none" stroke={healthScore > 70 ? '#10b981' : healthScore > 40 ? '#f59e0b' : '#ef4444'} strokeWidth="4" strokeDasharray={`${healthScore * 1.5} 150`} strokeLinecap="round" transform="rotate(-90 28 28)" />
                  <text x="28" y="32" textAnchor="middle" fontSize="12" fontWeight="700" fill={healthScore > 70 ? '#10b981' : healthScore > 40 ? '#f59e0b' : '#ef4444'}>{healthScore}</text>
                </svg>
              </div>
              <Shield size={32} color="#06b6d4" style={{ marginBottom: 12 }} />
              <p style={{ color: colors.textMuted, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Health</p>
              <p style={{ fontSize: 18, fontWeight: 700, color: healthScore > 70 ? '#10b981' : healthScore > 40 ? '#f59e0b' : '#ef4444' }}>
                {healthScore > 70 ? 'Excellent' : healthScore > 40 ? 'Good' : 'Needs Work'}
              </p>
            </motion.div>
          </div>

          {/* Stock Price Chart */}
          <div style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20, marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Activity size={18} color={colors.accent} />
                  <span style={{ fontSize: 14, color: colors.textMuted }}>Price Chart</span>
                </div>
                {currentChartStock && (
                  <div>
                    <h2 style={{ fontSize: 20, fontWeight: 700, color: colors.textPrimary, marginBottom: 4 }}>
                      {currentChartStock.symbol}
                      <span style={{ fontSize: 14, fontWeight: 400, color: colors.textMuted, marginLeft: 8 }}>{currentChartStock.name}</span>
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary }}>
                        ₹{stockHistory.length > 0 && stockHistory[stockHistory.length - 1].price != null
                          ? stockHistory[stockHistory.length - 1].price!.toLocaleString('en-IN', { maximumFractionDigits: 2 }) 
                          : ((currentChartStock?.currentPrice ?? currentChartStock?.price) || 0).toLocaleString('en-IN')}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        {priceChange >= 0 ? <ArrowUpRight size={16} color="#10b981" /> : <ArrowDownRight size={16} color="#ef4444" />}
                        <span style={{ fontSize: 14, fontWeight: 500, color: priceChange >= 0 ? '#10b981' : '#ef4444' }}>
                          {priceChange >= 0 ? '+' : ''}₹{Math.abs(priceChange).toFixed(2)} ({priceChangePercent >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button onClick={() => setPredictionModal(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', border: 'none', borderRadius: 8, color: 'white', cursor: 'pointer', fontWeight: 500, fontSize: 12 }}>
                  <Brain size={16} /> AI Predict
                </button>
                <div style={{ display: 'flex', gap: 4, background: colors.glassOverlay, borderRadius: 8, padding: 4 }}>
                  {TIMELINES.map(t => (
                    <button key={t.key} onClick={() => handleTimelineChange(t.key)} style={{ padding: '6px 12px', fontSize: 12, fontWeight: 500, border: 'none', borderRadius: 6, cursor: 'pointer', background: timeline === t.key ? colors.accent : 'transparent', color: timeline === t.key ? 'white' : colors.textMuted }}>{t.label}</button>
                  ))}
                </div>
                <div style={{ position: 'relative' }}>
                  <button onClick={() => setDropdownOpen(!dropdownOpen)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', background: colors.glassOverlay, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.textPrimary, cursor: 'pointer', fontSize: 14, fontWeight: 500, minWidth: 140 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: ASSET_COLORS[currentChartStock?.assetType || 'STOCK'] }} />
                    {chartStock || 'Select'}
                    <ChevronDown size={16} style={{ marginLeft: 'auto', transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                  </button>
                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} style={{ position: 'absolute', top: '100%', right: 0, marginTop: 8, background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 8, overflow: 'hidden', zIndex: 50, minWidth: 200, boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}>
                        {allChartStocks.map((s) => (
                          <button key={s.symbol} onClick={() => s.isHolding ? handleStockChange(s.symbol) : handleWatchStockChange({ symbol: s.symbol, name: s.name, price: s.price, assetType: s.assetType })} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '12px 16px', background: s.symbol === chartStock ? colors.accentGlow : 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', color: s.symbol === chartStock ? colors.accent : colors.textPrimary }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: ASSET_COLORS[s.assetType] }} />
                            <div style={{ flex: 1 }}><p style={{ fontWeight: 600, fontSize: 13 }}>{s.symbol}</p><p style={{ fontSize: 11, color: colors.textMuted }}>{s.isHolding ? 'Holding' : 'Watchlist'}</p></div>
                            <span style={{ fontSize: 12, color: colors.textMuted }}>₹{s.price.toLocaleString('en-IN')}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
            <div style={{ height: 280, width: '100%', minHeight: 280 }}>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={stockHistory} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={priceChange >= 0 ? '#10b981' : '#ef4444'} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={priceChange >= 0 ? '#10b981' : '#ef4444'} stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPrediction" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke={colors.textMuted} fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke={colors.textMuted} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} domain={['dataMin - 10', 'dataMax + 10']} />
                  <Tooltip 
                    contentStyle={{ background: isDark ? '#1a1a1a' : '#fff', border: `1px solid ${colors.border}`, borderRadius: 8, fontSize: 12 }} 
                    formatter={(value, name) => [value != null ? `₹${Number(value).toFixed(2)}` : 'N/A', name === 'predicted' ? '🔮 Predicted' : 'Price']} 
                  />
                  <Area type="monotone" dataKey="price" stroke={priceChange >= 0 ? '#10b981' : '#ef4444'} strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" connectNulls={false} />
                  {showPrediction && (
                    <Area type="monotone" dataKey="predicted" stroke="#8b5cf6" strokeWidth={2} strokeDasharray="8 4" fillOpacity={1} fill="url(#colorPrediction)" connectNulls />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {/* Prediction Badge */}
            {showPrediction && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, padding: '10px 14px', background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(236, 72, 153, 0.1))', borderRadius: 10, border: '1px solid rgba(139, 92, 246, 0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Brain size={16} color="#8b5cf6" />
                  <span style={{ fontSize: 13, color: colors.textPrimary, fontWeight: 500 }}>AI Prediction Active</span>
                  <span style={{ fontSize: 12, color: colors.textMuted }}>• {predictions.length} days forecast</span>
                </div>
                <button onClick={clearPrediction} style={{ padding: '6px 12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 6, color: '#ef4444', fontSize: 12, cursor: 'pointer' }}>Clear</button>
              </div>
            )}
          </div>

          {/* Main Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
            {/* Holdings */}
            <div style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <button onClick={() => setActiveTab('holdings')} style={{ padding: '8px 16px', fontSize: 13, fontWeight: 500, borderRadius: 6, background: activeTab === 'holdings' ? colors.accentGlow : 'transparent', color: activeTab === 'holdings' ? colors.accent : colors.textMuted, border: 'none', cursor: 'pointer' }}>
                  <Briefcase size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />Holdings ({allHoldings.length})
                </button>
                <button onClick={() => setActiveTab('watchlist')} style={{ padding: '8px 16px', fontSize: 13, fontWeight: 500, borderRadius: 6, background: activeTab === 'watchlist' ? colors.accentGlow : 'transparent', color: activeTab === 'watchlist' ? colors.accent : colors.textMuted, border: 'none', cursor: 'pointer' }}>
                  <Eye size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />Watchlist
                </button>
              </div>
              {activeTab === 'holdings' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {allHoldings.map((h) => (
                    <motion.div key={h.id} whileHover={{ scale: 1.01 }} onClick={() => { setSelectedHolding(h); handleStockChange(h.symbol) }} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: chartStock === h.symbol ? `${colors.accent}10` : colors.bgElevated, borderRadius: 10, cursor: 'pointer', border: chartStock === h.symbol ? `1px solid ${colors.accent}40` : `1px solid ${colors.border}` }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, background: ASSET_COLORS[h.assetType] || colors.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 12 }}>{h.symbol.slice(0, 3)}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ fontWeight: 600, color: colors.textPrimary, fontSize: 14 }}>{h.symbol}</span><span style={{ fontSize: 11, color: colors.textMuted, padding: '2px 6px', background: colors.glassOverlay, borderRadius: 4 }}>{h.assetType}</span></div>
                        <span style={{ fontSize: 12, color: colors.textMuted }}>{h.name}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: 600, color: colors.textPrimary, fontSize: 14 }}>₹{h.currentValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end' }}>
                          {h.pnl >= 0 ? <ArrowUpRight size={12} color="#10b981" /> : <ArrowDownRight size={12} color="#ef4444" />}
                          <span style={{ fontSize: 12, color: h.pnl >= 0 ? '#10b981' : '#ef4444' }}>{h.pnlPercent >= 0 ? '+' : ''}{h.pnlPercent.toFixed(1)}%</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
              {activeTab === 'watchlist' && (
                <div style={{ textAlign: 'center', padding: 40, color: colors.textMuted }}>
                  <Eye size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
                  <p>Add stocks to your watchlist</p>
                  <button onClick={() => setAddStockModal(true)} style={{ marginTop: 16, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', background: colors.accent, border: 'none', borderRadius: 8, color: 'white', fontWeight: 500, cursor: 'pointer', fontSize: 13 }}><Plus size={16} /> Add Stocks</button>
                </div>
              )}
            </div>

            {/* Right Column - Allocation + AI Chat */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Allocation */}
              <div style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><PieChart size={18} /> Allocation</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {Object.entries(totalAllocation).map(([type, value]) => {
                    const percent = totalValue > 0 ? (value / totalValue) * 100 : 0
                    return (
                      <div key={type}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: ASSET_COLORS[type] || colors.accent }} /><span style={{ fontSize: 13, color: colors.textSecondary }}>{type.replace('_', ' ')}</span></div>
                          <span style={{ fontSize: 13, color: colors.textPrimary, fontWeight: 500 }}>{percent.toFixed(1)}%</span>
                        </div>
                        <div style={{ height: 6, background: colors.bgElevated, borderRadius: 3, overflow: 'hidden' }}><div style={{ height: '100%', width: `${percent}%`, background: ASSET_COLORS[type] || colors.accent, borderRadius: 3 }} /></div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* AI Chat Mini */}
              <div style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 16, height: chatOpen ? 320 : 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: chatOpen ? 12 : 0 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <MessageCircle size={16} color={colors.accent} /> AI Assistant
                  </h3>
                  <button onClick={() => setChatOpen(!chatOpen)} style={{ background: colors.accentGlow, border: 'none', padding: '4px 10px', borderRadius: 12, fontSize: 11, color: colors.accent, cursor: 'pointer' }}>
                    {chatOpen ? 'Close' : 'Open Chat'}
                  </button>
                </div>
                
                {chatOpen && (
                  <>
                    <div style={{ height: 200, overflowY: 'auto', marginBottom: 12, padding: 8, background: colors.bgElevated, borderRadius: 8 }}>
                      {chatMessages.map((msg, idx) => (
                        <div key={idx} style={{ marginBottom: 8, textAlign: msg.role === 'user' ? 'right' : 'left' }}>
                          <div style={{ display: 'inline-block', maxWidth: '85%', padding: '8px 12px', borderRadius: 12, background: msg.role === 'user' ? colors.accent : colors.bgCard, color: msg.role === 'user' ? 'white' : colors.textPrimary, fontSize: 12 }}>
                            {msg.content}
                          </div>
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSendChat()} placeholder="Ask about stocks..." style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.bgElevated, color: colors.textPrimary, fontSize: 12, outline: 'none' }} />
                      <button onClick={handleSendChat} style={{ padding: '8px 12px', background: colors.accent, border: 'none', borderRadius: 8, color: 'white', cursor: 'pointer' }}><Send size={14} /></button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* AI Prediction Modal */}
      <AnimatePresence>
        {predictionModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPredictionModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()} style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 28, width: 520, maxWidth: '90vw' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Brain size={24} color="white" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary }}>AI Price Prediction</h3>
                    <p style={{ fontSize: 12, color: colors.textMuted }}>{currentChartStock?.symbol || 'Select a stock'}</p>
                  </div>
                </div>
                <button onClick={() => setPredictionModal(false)} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer' }}><X size={20} /></button>
              </div>

              {/* Stock Selector */}
              <div style={{ marginBottom: 20 }}>
                <p style={{ fontSize: 13, color: colors.textMuted, marginBottom: 10 }}>Select Stock</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, maxHeight: 180, overflowY: 'auto', padding: 4 }}>
                  {POPULAR_STOCKS.map(stock => {
                    const isSelected = predictionStock?.symbol === stock.symbol || 
                      (!predictionStock && currentChartStock?.symbol === stock.symbol)
                    return (
                      <button
                        key={stock.symbol}
                        onClick={() => setPredictionStock(stock)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: isSelected ? `2px solid #8b5cf6` : `1px solid ${colors.border}`,
                          background: isSelected ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                          cursor: 'pointer',
                          textAlign: 'left',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8
                        }}
                      >
                        <div style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          background: stock.assetType === 'CRYPTO' ? '#8b5cf640' : '#3b82f640',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 12,
                          fontWeight: 700,
                          color: stock.assetType === 'CRYPTO' ? '#8b5cf6' : '#3b82f6'
                        }}>
                          {stock.symbol.substring(0, 2)}
                        </div>
                        <div>
                          <p style={{ fontSize: 12, fontWeight: 600, color: isSelected ? '#8b5cf6' : colors.textPrimary, margin: 0 }}>
                            {stock.symbol}
                          </p>
                          <p style={{ fontSize: 10, color: colors.textMuted, margin: 0 }}>
                            ₹{stock.price.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Days Selector */}
              <div style={{ marginBottom: 20 }}>
                <p style={{ fontSize: 13, color: colors.textMuted, marginBottom: 10 }}>Prediction Period</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[1, 3, 5, 7].map(d => (
                    <button key={d} onClick={() => setPredictionDays(d)} style={{ flex: 1, padding: '12px', borderRadius: 10, border: predictionDays === d ? `2px solid ${colors.accent}` : `1px solid ${colors.border}`, background: predictionDays === d ? colors.accentGlow : 'transparent', color: predictionDays === d ? colors.accent : colors.textSecondary, fontWeight: 600, cursor: 'pointer' }}>
                      {d} Day{d > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Get Prediction Button */}
              <button onClick={handleGetPrediction} disabled={predictionLoading || (!predictionStock && !currentChartStock)} style={{ width: '100%', padding: '14px', background: (predictionLoading || (!predictionStock && !currentChartStock)) ? colors.textMuted : 'linear-gradient(135deg, #8b5cf6, #ec4899)', border: 'none', borderRadius: 12, color: 'white', fontWeight: 600, fontSize: 14, cursor: (predictionLoading || (!predictionStock && !currentChartStock)) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 20, opacity: (predictionLoading || (!predictionStock && !currentChartStock)) ? 0.6 : 1 }}>
                {predictionLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={18} />}
                {predictionLoading ? 'Analyzing...' : 'Generate Prediction'}
              </button>

              {/* Predictions Display - No chart here since it shows on main chart */}
              {predictions.length > 0 && (
                <div>
                  <div style={{ padding: 16, background: 'rgba(139, 92, 246, 0.1)', borderRadius: 12, marginBottom: 16, textAlign: 'center' }}>
                    <p style={{ fontSize: 12, color: colors.textMuted, marginBottom: 8 }}>Prediction shown on chart</p>
                    <p style={{ fontSize: 20, fontWeight: 700, color: '#8b5cf6' }}>
                      ₹{predictions[predictions.length - 1].price.toFixed(2)}
                    </p>
                    <p style={{ fontSize: 13, color: predictions[predictions.length - 1].change >= 0 ? '#10b981' : '#ef4444' }}>
                      {predictions[predictions.length - 1].change >= 0 ? '+' : ''}{predictions[predictions.length - 1].change.toFixed(1)}% in {predictions.length} days
                    </p>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(predictions.length, 4)}, 1fr)`, gap: 8 }}>
                    {predictions.slice(-4).map(p => (
                      <div key={p.day} style={{ textAlign: 'center', padding: 10, background: colors.bgElevated, borderRadius: 10 }}>
                        <p style={{ fontSize: 10, color: colors.textMuted }}>Day {p.day}</p>
                        <p style={{ fontSize: 14, fontWeight: 700, color: colors.textPrimary }}>₹{p.price.toFixed(0)}</p>
                        <p style={{ fontSize: 11, color: p.change >= 0 ? '#10b981' : '#ef4444' }}>{p.change >= 0 ? '+' : ''}{p.change.toFixed(1)}%</p>
                      </div>
                    ))}
                  </div>
                  <p style={{ fontSize: 10, color: colors.textMuted, textAlign: 'center', marginTop: 12 }}>* AI predictions are estimates and not financial advice</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Stock Modal */}
      <AnimatePresence>
        {addStockModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAddStockModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()} style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 24, width: 480, maxWidth: '90vw', maxHeight: '70vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary }}>Add Stock</h3>
                <button onClick={() => setAddStockModal(false)} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer' }}><X size={20} /></button>
              </div>
              <div style={{ position: 'relative', marginBottom: 16 }}>
                <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: colors.textMuted }} />
                <input type="text" placeholder="Search stocks..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ width: '100%', padding: '12px 12px 12px 44px', background: colors.bgElevated, border: `1px solid ${colors.border}`, borderRadius: 10, color: colors.textPrimary, fontSize: 14, outline: 'none' }} />
              </div>
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {filteredStocks.map((stock) => (
                  <div key={stock.symbol} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderBottom: `1px solid ${colors.border}`, cursor: 'pointer' }}>
                    <div style={{ width: 40, height: 40, borderRadius: 8, background: ASSET_COLORS[stock.assetType], display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 12 }}>{stock.symbol.slice(0, 3)}</div>
                    <div style={{ flex: 1 }}><p style={{ fontWeight: 600, color: colors.textPrimary, fontSize: 14 }}>{stock.symbol}</p><p style={{ fontSize: 12, color: colors.textMuted }}>{stock.name}</p></div>
                    <div style={{ textAlign: 'right' }}><p style={{ fontWeight: 600, color: colors.textPrimary, fontSize: 14 }}>₹{stock.price.toLocaleString('en-IN')}</p></div>
                    <button onClick={() => handleAddStock(stock)} style={{ padding: '8px 16px', background: colors.accent, border: 'none', borderRadius: 6, color: 'white', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>Add</button>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stock Detail Modal */}
      <AnimatePresence>
        {selectedHolding && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedHolding(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()} style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 24, width: 420, maxWidth: '90vw' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 10, background: ASSET_COLORS[selectedHolding.assetType] || colors.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 14 }}>{selectedHolding.symbol.slice(0, 3)}</div>
                  <div><h3 style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary }}>{selectedHolding.symbol}</h3><p style={{ fontSize: 13, color: colors.textMuted }}>{selectedHolding.name}</p></div>
                </div>
                <button onClick={() => setSelectedHolding(null)} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer' }}><X size={20} /></button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                <div style={{ padding: 14, background: colors.bgElevated, borderRadius: 10 }}><p style={{ fontSize: 11, color: colors.textMuted, marginBottom: 4 }}>Quantity</p><p style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary }}>{selectedHolding.quantity}</p></div>
                <div style={{ padding: 14, background: colors.bgElevated, borderRadius: 10 }}><p style={{ fontSize: 11, color: colors.textMuted, marginBottom: 4 }}>Avg Cost</p><p style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary }}>₹{selectedHolding.avgCost.toLocaleString('en-IN')}</p></div>
                <div style={{ padding: 14, background: colors.bgElevated, borderRadius: 10 }}><p style={{ fontSize: 11, color: colors.textMuted, marginBottom: 4 }}>LTP</p><p style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary }}>₹{selectedHolding.currentPrice.toLocaleString('en-IN')}</p></div>
                <div style={{ padding: 14, background: colors.bgElevated, borderRadius: 10 }}><p style={{ fontSize: 11, color: colors.textMuted, marginBottom: 4 }}>Value</p><p style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary }}>₹{selectedHolding.currentValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p></div>
              </div>
              <div style={{ padding: 16, borderRadius: 10, textAlign: 'center', background: selectedHolding.pnl >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', border: `1px solid ${selectedHolding.pnl >= 0 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}` }}>
                <p style={{ fontSize: 12, color: colors.textMuted, marginBottom: 4 }}>Total P&L</p>
                <p style={{ fontSize: 24, fontWeight: 700, color: selectedHolding.pnl >= 0 ? '#10b981' : '#ef4444' }}>{selectedHolding.pnl >= 0 ? '+' : ''}₹{Math.abs(selectedHolding.pnl).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                <p style={{ fontSize: 14, color: selectedHolding.pnl >= 0 ? '#10b981' : '#ef4444' }}>({selectedHolding.pnlPercent >= 0 ? '+' : ''}{selectedHolding.pnlPercent.toFixed(2)}%)</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

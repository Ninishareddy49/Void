/**
 * Finance News Hub - Bloomberg/Reuters Level Experience
 * Features: Live ticker, market data, categories, trending, economic calendar, video news, most read
 */
import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Newspaper,
  TrendingUp,
  TrendingDown,
  Globe,
  Cpu,
  Rocket,
  Building2,
  Bitcoin,
  MessageSquare,
  Sparkles,
  Search,
  Bookmark,
  BookmarkCheck,
  Share2,
  Clock,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  Loader2,
  RefreshCw,
  Zap,
  BarChart3,
  X,
  Play,
  Volume2,
  Calendar,
  Bell,
  Filter,
  Grid3X3,
  List,
  Eye,
  ThumbsUp,
  MessageCircle,
  ArrowUp,
  ArrowDown,
  Minus,
  AlertTriangle,
  Radio,
  Podcast,
  Mail,
  Award
} from 'lucide-react'
import { useTheme, type ThemeColors } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useIsMobile, useIsTablet } from '../hooks/useMediaQuery'

// Types
interface NewsArticle {
  id: string
  title: string
  description: string
  source: { name: string; logo?: string }
  author?: string
  url: string
  urlToImage?: string
  publishedAt: string
  category: string
  sentiment?: 'bullish' | 'bearish' | 'neutral'
  isBreaking?: boolean
  readTime?: number
  views?: number
  relatedStocks?: string[]
  isPremium?: boolean
  hasVideo?: boolean
}

interface TrendingTopic {
  tag: string
  count: number
  trend: 'up' | 'down' | 'neutral'
}

interface MarketIndex {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
}

interface EconomicEvent {
  id: string
  title: string
  date: string
  time: string
  impact: 'high' | 'medium' | 'low'
  country: string
  actual?: string
  forecast?: string
  previous?: string
}

// Categories configuration
const CATEGORIES = [
  { id: 'foryou', label: 'For You', icon: Sparkles, color: '#a855f7' },
  { id: 'all', label: 'All News', icon: Newspaper, color: '#6b7280' },
  { id: 'markets', label: 'Markets', icon: TrendingUp, color: '#10b981' },
  { id: 'crypto', label: 'Crypto', icon: Bitcoin, color: '#f59e0b' },
  { id: 'economy', label: 'Economy', icon: Building2, color: '#3b82f6' },
  { id: 'tech', label: 'Tech', icon: Cpu, color: '#06b6d4' },
  { id: 'startups', label: 'Startups', icon: Rocket, color: '#ec4899' },
  { id: 'world', label: 'World', icon: Globe, color: '#8b5cf6' },
  { id: 'opinion', label: 'Opinion', icon: MessageSquare, color: '#f97316' },
  { id: 'video', label: 'Video', icon: Play, color: '#ef4444' },
]

// Mock market data
const MARKET_INDICES: MarketIndex[] = [
  { symbol: 'NIFTY 50', name: 'NIFTY', price: 22847.50, change: 156.30, changePercent: 0.69 },
  { symbol: 'SENSEX', name: 'SENSEX', price: 75234.12, change: 423.87, changePercent: 0.57 },
  { symbol: 'BANKNIFTY', name: 'Bank Nifty', price: 48567.25, change: -123.45, changePercent: -0.25 },
  { symbol: 'NIFTYIT', name: 'Nifty IT', price: 38234.80, change: 289.55, changePercent: 0.76 },
  { symbol: 'BTC/USD', name: 'Bitcoin', price: 98456.78, change: 2345.67, changePercent: 2.44 },
  { symbol: 'ETH/USD', name: 'Ethereum', price: 3456.12, change: 78.34, changePercent: 2.32 },
  { symbol: 'GOLD', name: 'Gold', price: 75234.00, change: 234.00, changePercent: 0.31 },
  { symbol: 'USD/INR', name: 'USD/INR', price: 83.42, change: -0.12, changePercent: -0.14 },
]

// Mock economic calendar
const ECONOMIC_EVENTS: EconomicEvent[] = [
  { id: '1', title: 'RBI Interest Rate Decision', date: '2026-01-20', time: '10:00', impact: 'high', country: '🇮🇳', forecast: '6.50%', previous: '6.50%' },
  { id: '2', title: 'US Fed Meeting Minutes', date: '2026-01-22', time: '19:30', impact: 'high', country: '🇺🇸', forecast: '-', previous: '-' },
  { id: '3', title: 'India CPI Inflation', date: '2026-01-24', time: '17:30', impact: 'high', country: '🇮🇳', forecast: '5.2%', previous: '5.5%' },
  { id: '4', title: 'US GDP Growth Rate', date: '2026-01-25', time: '19:00', impact: 'high', country: '🇺🇸', forecast: '2.8%', previous: '2.9%' },
  { id: '5', title: 'India PMI Manufacturing', date: '2026-01-31', time: '10:30', impact: 'medium', country: '🇮🇳', forecast: '56.5', previous: '56.0' },
]

// Time ago helper
function timeAgo(dateString: string): string {
  const now = new Date()
  const date = new Date(dateString)
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  
  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return date.toLocaleDateString()
}

// Live Market Ticker Component
function MarketTicker({ indices, colors }: { indices: MarketIndex[]; colors: ThemeColors }) {
  const tickerRef = useRef<HTMLDivElement>(null)
  
  return (
    <div style={{
      background: colors.bgSecondary,
      borderBottom: `1px solid ${colors.border}`,
      padding: '10px 0',
      overflow: 'hidden',
      position: 'relative',
    }}>
      <div 
        ref={tickerRef}
        style={{
          display: 'flex',
          gap: '48px',
          animation: 'ticker 30s linear infinite',
          whiteSpace: 'nowrap',
        }}
      >
        {[...indices, ...indices].map((idx, i) => (
          <div key={`${idx.symbol}-${i}`} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: colors.textPrimary }}>
              {idx.name}
            </span>
            <span style={{ fontSize: '13px', color: colors.textSecondary }}>
              {idx.symbol === 'USD/INR' ? '₹' : idx.symbol.includes('USD') ? '$' : '₹'}
              {idx.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
            <span style={{ 
              fontSize: '12px', 
              fontWeight: 600,
              color: idx.change >= 0 ? '#10b981' : '#ef4444',
              display: 'flex',
              alignItems: 'center',
              gap: '2px'
            }}>
              {idx.change >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
              {idx.changePercent >= 0 ? '+' : ''}{idx.changePercent.toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
      
      <style>{`
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}

// Breaking News Banner Component
function BreakingNewsBanner({ news, colors }: { news: NewsArticle[]; colors: ThemeColors }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  
  useEffect(() => {
    if (news.length <= 1) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % news.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [news.length])
  
  if (news.length === 0) return null
  
  const current = news[currentIndex]
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        position: 'relative',
        height: '360px',
        borderRadius: '20px',
        overflow: 'hidden',
      }}
    >
      {/* Background Image */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${current.urlToImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      </AnimatePresence>
      
      {/* Gradient Overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.2) 100%)',
      }} />
      
      {/* Breaking Badge */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 16px',
        background: 'rgba(239, 68, 68, 0.95)',
        borderRadius: '8px',
      }}>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: '#fff',
          animation: 'pulse 1.5s infinite',
        }} />
        <span style={{ color: '#fff', fontSize: '11px', fontWeight: 700, letterSpacing: '0.15em' }}>
          BREAKING NEWS
        </span>
      </div>
      
      {/* Live Badge */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 12px',
        background: 'rgba(0,0,0,0.6)',
        borderRadius: '6px',
        backdropFilter: 'blur(10px)',
      }}>
        <Radio size={14} color="#ef4444" />
        <span style={{ color: '#fff', fontSize: '11px', fontWeight: 600 }}>LIVE</span>
      </div>
      
      {/* Content */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: '32px',
      }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Category Tag */}
            <span style={{
              display: 'inline-block',
              padding: '4px 12px',
              background: colors.accent,
              borderRadius: '4px',
              fontSize: '11px',
              fontWeight: 600,
              color: '#fff',
              textTransform: 'uppercase',
              marginBottom: '12px',
            }}>
              {current.category}
            </span>
            
            <h2 style={{
              fontSize: '32px',
              fontWeight: 700,
              color: '#fff',
              lineHeight: 1.2,
              marginBottom: '12px',
              maxWidth: '75%',
            }}>
              {current.title}
            </h2>
            <p style={{
              fontSize: '15px',
              color: 'rgba(255,255,255,0.85)',
              lineHeight: 1.6,
              maxWidth: '65%',
              marginBottom: '16px',
            }}>
              {current.description}
            </p>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <Newspaper size={16} color="#fff" />
                </div>
                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
                  {current.source.name}
                </span>
              </div>
              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>
                {timeAgo(current.publishedAt)}
              </span>
              {current.readTime && (
                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={12} />
                  {current.readTime} min read
                </span>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      
      {/* Navigation */}
      <div style={{
        position: 'absolute',
        bottom: '32px',
        right: '32px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <button
          onClick={() => setCurrentIndex((prev) => (prev - 1 + news.length) % news.length)}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            backdropFilter: 'blur(10px)',
          }}
        >
          <ChevronLeft size={20} color="#fff" />
        </button>
        
        <div style={{ display: 'flex', gap: '6px', margin: '0 8px' }}>
          {news.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              style={{
                width: idx === currentIndex ? '24px' : '8px',
                height: '8px',
                borderRadius: '4px',
                background: idx === currentIndex ? '#fff' : 'rgba(255,255,255,0.3)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s',
              }}
            />
          ))}
        </div>
        
        <button
          onClick={() => setCurrentIndex((prev) => (prev + 1) % news.length)}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            backdropFilter: 'blur(10px)',
          }}
        >
          <ChevronRight size={20} color="#fff" />
        </button>
      </div>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.9); }
        }
      `}</style>
    </motion.div>
  )
}

// Market Overview Card
function MarketOverview({ indices, colors }: { indices: MarketIndex[]; colors: ThemeColors }) {
  return (
    <div style={{
      background: colors.bgCard,
      border: `1px solid ${colors.border}`,
      borderRadius: '16px',
      padding: '20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrendingUp size={18} color={colors.accent} />
          Market Overview
        </h3>
        <span style={{ fontSize: '11px', color: colors.textMuted }}>Live</span>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {indices.slice(0, 6).map((idx) => (
          <div key={idx.symbol} style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            padding: '10px 12px',
            background: colors.bgElevated,
            borderRadius: '10px',
          }}>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 600, color: colors.textPrimary }}>{idx.name}</p>
              <p style={{ fontSize: '11px', color: colors.textMuted }}>{idx.symbol}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: colors.textPrimary }}>
                {idx.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
              <p style={{ 
                fontSize: '12px', 
                fontWeight: 600,
                color: idx.change >= 0 ? '#10b981' : '#ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '2px'
              }}>
                {idx.change >= 0 ? <ArrowUp size={10} /> : <ArrowDown size={10} />}
                {idx.changePercent >= 0 ? '+' : ''}{idx.changePercent.toFixed(2)}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Economic Calendar Widget
function EconomicCalendar({ events, colors }: { events: EconomicEvent[]; colors: ThemeColors }) {
  const impactColor = (impact: string) => {
    if (impact === 'high') return '#ef4444'
    if (impact === 'medium') return '#f59e0b'
    return '#6b7280'
  }
  
  return (
    <div style={{
      background: colors.bgCard,
      border: `1px solid ${colors.border}`,
      borderRadius: '16px',
      padding: '20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={18} color={colors.accent} />
          Economic Calendar
        </h3>
        <button style={{
          padding: '4px 10px',
          background: colors.bgElevated,
          border: `1px solid ${colors.border}`,
          borderRadius: '6px',
          fontSize: '11px',
          color: colors.textSecondary,
          cursor: 'pointer',
        }}>
          View All
        </button>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {events.slice(0, 5).map((event) => (
          <div key={event.id} style={{ 
            display: 'flex', 
            alignItems: 'flex-start',
            gap: '12px',
            padding: '10px',
            borderRadius: '10px',
            background: colors.bgElevated,
          }}>
            <div style={{
              width: '4px',
              height: '100%',
              minHeight: '40px',
              borderRadius: '2px',
              background: impactColor(event.impact),
            }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span style={{ fontSize: '16px' }}>{event.country}</span>
                <p style={{ fontSize: '13px', fontWeight: 600, color: colors.textPrimary }}>{event.title}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '11px', color: colors.textMuted }}>
                  {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                <span style={{ fontSize: '11px', color: colors.textMuted }}>{event.time} IST</span>
                {event.forecast && (
                  <span style={{ fontSize: '11px', color: colors.textSecondary }}>
                    Forecast: <strong>{event.forecast}</strong>
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// News Card Component
function NewsCard({ 
  article, 
  colors, 
  featured = false,
  compact = false,
  onBookmark,
  onArticleClick,
}: { 
  article: NewsArticle
  colors: ThemeColors
  featured?: boolean
  compact?: boolean
  onBookmark?: (id: string) => void
  onArticleClick?: (article: NewsArticle) => void
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  
  const sentimentColors: Record<string, string> = {
    bullish: '#10b981',
    bearish: '#ef4444',
    neutral: colors.textMuted
  }
  
  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsBookmarked(!isBookmarked)
    onBookmark?.(article.id)
  }
  
  if (compact) {
    return (
      <motion.article
        whileHover={{ x: 4 }}
        onClick={() => {
          onArticleClick?.(article)
          window.open(article.url, '_blank')
        }}
        style={{
          display: 'flex',
          gap: '12px',
          padding: '12px',
          background: colors.bgElevated,
          borderRadius: '12px',
          cursor: 'pointer',
        }}
      >
        {article.urlToImage && (
          <img
            src={article.urlToImage}
            alt=""
            style={{
              width: '80px',
              height: '60px',
              objectFit: 'cover',
              borderRadius: '8px',
            }}
          />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <h4 style={{
            fontSize: '13px',
            fontWeight: 600,
            color: colors.textPrimary,
            lineHeight: 1.4,
            marginBottom: '6px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {article.title}
          </h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', color: colors.accent }}>{article.source.name}</span>
            <span style={{ fontSize: '11px', color: colors.textMuted }}>{timeAgo(article.publishedAt)}</span>
          </div>
        </div>
      </motion.article>
    )
  }
  
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      style={{
        background: colors.bgCard,
        border: `1px solid ${colors.border}`,
        borderRadius: '16px',
        overflow: 'hidden',
        cursor: 'pointer',
        height: featured ? '100%' : 'auto',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s',
        boxShadow: isHovered ? `0 12px 40px ${colors.accentGlow}` : 'none',
        borderColor: isHovered ? `${colors.accent}50` : colors.border,
      }}
      onClick={() => {
        onArticleClick?.(article)
        window.open(article.url, '_blank')
      }}
    >
      {/* Image */}
      {article.urlToImage && (
        <div style={{
          position: 'relative',
          paddingTop: featured ? '56.25%' : '50%',
          overflow: 'hidden',
        }}>
          {!imageLoaded && (
            <div style={{
              position: 'absolute',
              inset: 0,
              background: colors.bgElevated,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Loader2 size={24} color={colors.textMuted} className="animate-spin" />
            </div>
          )}
          <img
            src={article.urlToImage}
            alt=""
            onLoad={() => setImageLoaded(true)}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: isHovered ? 'scale(1.05)' : 'scale(1)',
              transition: 'transform 0.5s',
              opacity: imageLoaded ? 1 : 0,
            }}
          />
          
          {/* Badges */}
          <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '8px' }}>
            {article.hasVideo && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 10px',
                background: 'rgba(0,0,0,0.7)',
                borderRadius: '20px',
                backdropFilter: 'blur(10px)',
              }}>
                <Play size={12} color="#fff" fill="#fff" />
                <span style={{ fontSize: '11px', color: '#fff', fontWeight: 500 }}>Video</span>
              </div>
            )}
            {article.isPremium && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 10px',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                borderRadius: '20px',
              }}>
                <Award size={12} color="#fff" />
                <span style={{ fontSize: '11px', color: '#fff', fontWeight: 600 }}>Premium</span>
              </div>
            )}
          </div>
          
          {/* Sentiment Badge */}
          {article.sentiment && (
            <div style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              background: 'rgba(0,0,0,0.7)',
              borderRadius: '20px',
              backdropFilter: 'blur(10px)',
            }}>
              {article.sentiment === 'bullish' ? (
                <TrendingUp size={12} color={sentimentColors[article.sentiment]} />
              ) : article.sentiment === 'bearish' ? (
                <TrendingDown size={12} color={sentimentColors[article.sentiment]} />
              ) : (
                <Minus size={12} color={sentimentColors[article.sentiment]} />
              )}
              <span style={{ 
                fontSize: '11px', 
                color: sentimentColors[article.sentiment], 
                fontWeight: 600, 
                textTransform: 'capitalize' 
              }}>
                {article.sentiment}
              </span>
            </div>
          )}
        </div>
      )}
      
      {/* Content */}
      <div style={{ padding: featured ? '20px' : '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Source & Time */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: colors.accent }}>
            {article.source.name}
          </span>
          <span style={{ fontSize: '10px', color: colors.textMuted }}>•</span>
          <span style={{ fontSize: '12px', color: colors.textMuted, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={11} />
            {timeAgo(article.publishedAt)}
          </span>
          {article.readTime && (
            <>
              <span style={{ fontSize: '10px', color: colors.textMuted }}>•</span>
              <span style={{ fontSize: '12px', color: colors.textMuted }}>
                {article.readTime} min read
              </span>
            </>
          )}
        </div>
        
        {/* Title */}
        <h3 style={{
          fontSize: featured ? '18px' : '15px',
          fontWeight: 600,
          color: colors.textPrimary,
          lineHeight: 1.4,
          marginBottom: '8px',
          display: '-webkit-box',
          WebkitLineClamp: featured ? 3 : 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {article.title}
        </h3>
        
        {/* Description */}
        {featured && (
          <p style={{
            fontSize: '14px',
            color: colors.textSecondary,
            lineHeight: 1.6,
            marginBottom: '12px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {article.description}
          </p>
        )}
        
        {/* Related Stocks */}
        {article.relatedStocks && article.relatedStocks.length > 0 && (
          <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
            {article.relatedStocks.map((stock) => (
              <span key={stock} style={{
                padding: '3px 8px',
                background: colors.bgElevated,
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 500,
                color: colors.textSecondary,
              }}>
                ${stock}
              </span>
            ))}
          </div>
        )}
        
        {/* Actions */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          marginTop: 'auto',
          paddingTop: '12px',
          borderTop: `1px solid ${colors.border}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={handleBookmark}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px',
                background: 'transparent',
                border: 'none',
                color: isBookmarked ? colors.accent : colors.textMuted,
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              {isBookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            </button>
            
            <button
              onClick={(e) => { e.stopPropagation(); navigator.share?.({ title: article.title, url: article.url }) }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px',
                background: 'transparent',
                border: 'none',
                color: colors.textMuted,
                cursor: 'pointer',
              }}
            >
              <Share2 size={16} />
            </button>
          </div>
          
          {article.views && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Eye size={14} color={colors.textMuted} />
              <span style={{ fontSize: '12px', color: colors.textMuted }}>
                {(article.views / 1000).toFixed(1)}K
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  )
}

// Trending Topics Widget
function TrendingWidget({ topics, colors }: { topics: TrendingTopic[]; colors: ThemeColors }) {
  return (
    <div style={{
      background: colors.bgCard,
      border: `1px solid ${colors.border}`,
      borderRadius: '16px',
      padding: '20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <Zap size={18} color={colors.accent} />
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Trending Now</h3>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {topics.slice(0, 8).map((topic, idx) => (
          <motion.div
            key={topic.tag}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.03 }}
            whileHover={{ x: 4, background: colors.bgElevated }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              padding: '8px 10px',
              borderRadius: '8px',
              transition: 'background 0.2s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ 
                fontSize: '12px', 
                color: idx < 3 ? colors.accent : colors.textMuted, 
                fontWeight: 700,
                width: '20px',
              }}>
                {idx + 1}
              </span>
              <span style={{ fontSize: '14px', fontWeight: 500, color: colors.textPrimary }}>
                {topic.tag}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {topic.trend === 'up' ? (
                <ArrowUp size={12} color="#10b981" />
              ) : topic.trend === 'down' ? (
                <ArrowDown size={12} color="#ef4444" />
              ) : null}
              <span style={{ fontSize: '12px', color: colors.textMuted }}>
                {(topic.count / 1000).toFixed(1)}K
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// Market Sentiment Widget
function SentimentWidget({ colors }: { colors: ThemeColors }) {
  const sentiment = { bullishPercent: 72, bearishPercent: 18, neutralPercent: 10, totalArticles: 1247 }
  
  return (
    <div style={{
      background: colors.bgCard,
      border: `1px solid ${colors.border}`,
      borderRadius: '16px',
      padding: '20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <BarChart3 size={18} color={colors.accent} />
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Market Sentiment</h3>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          background: `conic-gradient(
            #10b981 0% ${sentiment.bullishPercent}%, 
            #ef4444 ${sentiment.bullishPercent}% ${sentiment.bullishPercent + sentiment.bearishPercent}%, 
            ${colors.border} ${sentiment.bullishPercent + sentiment.bearishPercent}% 100%
          )`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: colors.bgCard,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <span style={{ fontSize: '16px', fontWeight: 700, color: '#10b981' }}>
              {sentiment.bullishPercent}%
            </span>
          </div>
        </div>
        
        <div>
          <p style={{ fontSize: '18px', fontWeight: 700, color: '#10b981', marginBottom: '4px' }}>Bullish</p>
          <p style={{ fontSize: '12px', color: colors.textMuted }}>
            Based on {sentiment.totalArticles.toLocaleString()} articles
          </p>
        </div>
      </div>
      
      {/* Legend */}
      <div style={{ display: 'flex', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#10b981' }} />
          <span style={{ fontSize: '12px', color: colors.textSecondary }}>Bullish {sentiment.bullishPercent}%</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#ef4444' }} />
          <span style={{ fontSize: '12px', color: colors.textSecondary }}>Bearish {sentiment.bearishPercent}%</span>
        </div>
      </div>
    </div>
  )
}

// Most Read Widget
function MostReadWidget({ news, colors }: { news: NewsArticle[]; colors: ThemeColors }) {
  return (
    <div style={{
      background: colors.bgCard,
      border: `1px solid ${colors.border}`,
      borderRadius: '16px',
      padding: '20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <Award size={18} color={colors.accent} />
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Most Read</h3>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {news.slice(0, 5).map((article, idx) => (
          <NewsCard key={article.id} article={article} colors={colors} compact />
        ))}
      </div>
    </div>
  )
}

// Newsletter Signup
function NewsletterWidget({ colors }: { colors: ThemeColors }) {
  const [email, setEmail] = useState('')
  
  return (
    <div style={{
      background: `linear-gradient(135deg, ${colors.accent}20, ${colors.accent}05)`,
      border: `1px solid ${colors.accent}30`,
      borderRadius: '16px',
      padding: '24px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <Mail size={20} color={colors.accent} />
        <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary }}>Daily Digest</h3>
      </div>
      
      <p style={{ fontSize: '13px', color: colors.textSecondary, marginBottom: '16px', lineHeight: 1.5 }}>
        Get the top financial news delivered to your inbox every morning.
      </p>
      
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            flex: 1,
            padding: '10px 14px',
            background: colors.bgCard,
            border: `1px solid ${colors.border}`,
            borderRadius: '10px',
            color: colors.textPrimary,
            fontSize: '13px',
            outline: 'none',
          }}
        />
        <button style={{
          padding: '10px 16px',
          background: colors.accent,
          border: 'none',
          borderRadius: '10px',
          color: '#fff',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer',
        }}>
          Subscribe
        </button>
      </div>
    </div>
  )
}

// Main News Page Component
export default function News() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const isMobile = useIsMobile()
  const isTablet = useIsTablet()
  const [activeCategory, setActiveCategory] = useState('foryou')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [news, setNews] = useState<NewsArticle[]>([])
  const [breakingNews, setBreakingNews] = useState<NewsArticle[]>([])
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
  
  const fetchNews = useCallback(async () => {
    setLoading(true)
    // Reset breaking news when fetching new category
    setBreakingNews([])
    try {
      // Include userId for personalized "For You" feed
      const userParam = user?.id ? `&userId=${user.id}` : ''
      const [newsRes, trendingRes] = await Promise.all([
        fetch(`${API_URL}/api/news?category=${activeCategory}${userParam}`),
        fetch(`${API_URL}/api/news/trending`),
      ])
      
      const newsData = await newsRes.json()
      const trendingData = await trendingRes.json()
      
      // Enhance news with additional data
      const enhancedNews = (newsData.data || []).map((article: NewsArticle, idx: number) => ({
        ...article,
        readTime: Math.floor(Math.random() * 8) + 2,
        views: Math.floor(Math.random() * 50000) + 1000,
        relatedStocks: idx % 3 === 0 ? ['RELIANCE', 'TCS', 'INFY'].slice(0, Math.floor(Math.random() * 3) + 1) : undefined,
        isPremium: idx % 5 === 0,
        hasVideo: idx % 4 === 0,
      }))
      
      setNews(enhancedNews)
      // Use first 3 articles from current category as breaking news
      setBreakingNews(enhancedNews.slice(0, 3).map((a: NewsArticle) => ({ ...a, isBreaking: true })))
      setTrendingTopics(trendingData.data || [])
    } catch (err) {
      console.error('Failed to fetch news:', err)
    } finally {
      setLoading(false)
    }
  }, [activeCategory, API_URL, user?.id])
  
  useEffect(() => {
    fetchNews()
  }, [fetchNews])
  
  // Track article click for personalization
  const handleArticleClick = useCallback(async (article: NewsArticle) => {
    if (!user?.id) return
    
    try {
      await fetch(`${API_URL}/api/news/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          articleId: article.id,
          articleUrl: article.url,
          action: 'click',
          category: article.category,
        }),
      })
      console.log(`Tracked click for category: ${article.category}`)
    } catch (err) {
      console.error('Failed to track click:', err)
    }
  }, [API_URL, user?.id])
  
  const handleBookmark = (id: string) => {
    console.log('Bookmark:', id)
  }
  
  // Filter news - skip breaking news articles to avoid duplication
  const featuredNews = news.slice(3, 4)
  const secondaryNews = news.slice(4, 6)
  const regularNews = news.slice(6)
  
  return (
    <div style={{ marginLeft: '-40px', marginRight: '-40px', marginTop: '-40px' }}>
      {/* Live Market Ticker */}
      <MarketTicker indices={MARKET_INDICES} colors={colors} />
      
      <div style={{ padding: '24px 40px', maxWidth: '1600px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '24px' 
        }}>
          <div>
            <h1 style={{ 
              fontSize: isMobile ? '22px' : '32px', 
              fontWeight: 700, 
              color: colors.textPrimary,
              display: 'flex',
              alignItems: 'center',
              gap: isMobile ? '8px' : '12px',
            }}>
              <Newspaper size={32} color={colors.accent} />
              News Hub
              <span style={{
                padding: '4px 10px',
                background: '#10b981',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 600,
                color: '#fff',
              }}>LIVE</span>
            </h1>
            <p style={{ fontSize: '14px', color: colors.textMuted, marginTop: '4px' }}>
              Real-time financial news, market insights & analysis
            </p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Search */}
            <AnimatePresence>
              {showSearch && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: '280px', opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  <input
                    type="text"
                    placeholder="Search news, stocks, topics..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    style={{
                      width: '100%',
                      padding: '10px 16px',
                      background: colors.bgElevated,
                      border: `1px solid ${colors.border}`,
                      borderRadius: '10px',
                      color: colors.textPrimary,
                      fontSize: '14px',
                      outline: 'none',
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
            
            <button
              onClick={() => setShowSearch(!showSearch)}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: colors.bgElevated,
                border: `1px solid ${colors.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: colors.textSecondary,
              }}
            >
              {showSearch ? <X size={18} /> : <Search size={18} />}
            </button>
            
            {/* View Mode Toggle */}
            <div style={{ 
              display: 'flex', 
              background: colors.bgElevated, 
              borderRadius: '10px', 
              padding: '4px',
              border: `1px solid ${colors.border}`,
            }}>
              <button
                onClick={() => setViewMode('grid')}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: viewMode === 'grid' ? colors.accent : 'transparent',
                  border: 'none',
                  color: viewMode === 'grid' ? '#fff' : colors.textMuted,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Grid3X3 size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: viewMode === 'list' ? colors.accent : 'transparent',
                  border: 'none',
                  color: viewMode === 'list' ? '#fff' : colors.textMuted,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <List size={16} />
              </button>
            </div>
            
            {/* Notifications */}
            <button
              style={{
                position: 'relative',
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: colors.bgElevated,
                border: `1px solid ${colors.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: colors.textSecondary,
              }}
            >
              <Bell size={18} />
              <span style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                width: '8px',
                height: '8px',
                background: '#ef4444',
                borderRadius: '50%',
              }} />
            </button>
            
            <button
              onClick={fetchNews}
              disabled={loading}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                background: colors.accent,
                border: 'none',
                borderRadius: '10px',
                color: '#fff',
                fontSize: '14px',
                fontWeight: 600,
                cursor: loading ? 'wait' : 'pointer',
              }}
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
        
        {/* Category Tabs */}
        <div style={{ 
          display: 'flex', 
          gap: '8px', 
          marginBottom: '24px',
          overflowX: 'auto',
          paddingBottom: '8px',
        }}>
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon
            const isActive = activeCategory === cat.id
            
            return (
              <motion.button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  borderRadius: '10px',
                  border: isActive ? 'none' : `1px solid ${colors.border}`,
                  background: isActive ? colors.accent : colors.bgElevated,
                  color: isActive ? '#fff' : colors.textSecondary,
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s',
                }}
              >
                <Icon size={16} />
                {cat.label}
              </motion.button>
            )
          })}
        </div>
        
        {/* Breaking News */}
        {breakingNews.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <BreakingNewsBanner news={breakingNews} colors={colors} />
          </div>
        )}
        
        {loading ? (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '400px' 
          }}>
            <Loader2 size={48} color={colors.accent} className="animate-spin" />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px' }}>
            {/* Main Content */}
            <div>
              {/* Featured Grid */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1.5fr 1fr', 
                gap: isMobile ? '12px' : '16px',
                marginBottom: '24px',
              }}>
                {/* Main Featured */}
                {featuredNews.length > 0 && (
                  <div style={{ gridRow: 'span 2' }}>
                    <NewsCard 
                      article={featuredNews[0]} 
                      colors={colors} 
                      featured 
                      onBookmark={handleBookmark}
                      onArticleClick={handleArticleClick}
                    />
                  </div>
                )}
                
                {/* Secondary */}
                {secondaryNews.map((article) => (
                  <NewsCard 
                    key={article.id} 
                    article={article} 
                    colors={colors} 
                    onBookmark={handleBookmark}
                    onArticleClick={handleArticleClick}
                  />
                ))}
              </div>
              
              {/* Section Header */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                marginBottom: '16px',
              }}>
                <h2 style={{ fontSize: '18px', fontWeight: 600, color: colors.textPrimary }}>
                  Latest News
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    background: colors.bgElevated,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '8px',
                    color: colors.textSecondary,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}>
                    <Filter size={14} />
                    Filter
                  </button>
                </div>
              </div>
              
              {/* Regular News Grid */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: viewMode === 'grid' ? (isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)') : '1fr', 
                gap: isMobile ? '12px' : '16px' 
              }}>
                {regularNews.map((article, idx) => (
                  <motion.div
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    <NewsCard 
                      article={article} 
                      colors={colors} 
                      onBookmark={handleBookmark}
                      onArticleClick={handleArticleClick}
                    />
                  </motion.div>
                ))}
              </div>
              
              {/* Load More */}
              <div style={{ textAlign: 'center', marginTop: '32px' }}>
                <button style={{
                  padding: '12px 32px',
                  background: colors.bgElevated,
                  border: `1px solid ${colors.border}`,
                  borderRadius: '10px',
                  color: colors.textPrimary,
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}>
                  Load More News
                </button>
              </div>
            </div>
            
            {/* Sidebar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <MarketOverview indices={MARKET_INDICES} colors={colors} />
              <SentimentWidget colors={colors} />
              <EconomicCalendar events={ECONOMIC_EVENTS} colors={colors} />
              <TrendingWidget topics={trendingTopics} colors={colors} />
              <NewsletterWidget colors={colors} />
              <MostReadWidget news={news} colors={colors} />
            </div>
          </div>
        )}
      </div>
      
      <style>{`
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

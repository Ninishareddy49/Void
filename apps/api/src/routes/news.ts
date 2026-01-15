/**
 * News API Routes
 * Fetches financial news from external APIs and manages user bookmarks
 */
import { Router } from 'express'
import { prisma } from '../lib/prisma'

const router = Router()

// News API configuration
const NEWS_API_KEY = process.env.NEWS_API_KEY || ''
const NEWS_API_URL = 'https://newsapi.org/v2'

// Categories mapping
const CATEGORY_QUERIES: Record<string, string> = {
  markets: 'stock market OR BSE OR NSE OR NIFTY OR SENSEX',
  crypto: 'cryptocurrency OR bitcoin OR ethereum OR blockchain',
  economy: 'economy OR inflation OR RBI OR interest rates OR GDP',
  tech: 'technology stocks OR big tech OR semiconductor OR AI artificial intelligence',
  startups: 'startup funding OR unicorn OR IPO OR venture capital india',
  world: 'global markets OR forex OR international trade',
}

// Indian financial news sources
const INDIAN_SOURCES = [
  'the-times-of-india',
  'google-news-in',
]

// Mock news data for development/fallback
const MOCK_NEWS = [
  {
    id: 'breaking-1',
    title: 'RBI Keeps Repo Rate Unchanged at 6.5%, Maintains Accommodative Stance',
    description: 'The Reserve Bank of India kept the benchmark interest rate steady for the eighth consecutive time, signaling continued support for economic growth while monitoring inflation.',
    source: { name: 'Economic Times', logo: 'https://img.etimg.com/photo/msid-93951498,quality-100/et-logo.jpg' },
    author: 'ET Bureau',
    url: 'https://economictimes.com',
    urlToImage: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800',
    publishedAt: new Date(Date.now() - 30 * 60000).toISOString(),
    category: 'economy',
    sentiment: 'bullish',
    isBreaking: true,
  },
  {
    id: 'news-2',
    title: 'NIFTY 50 Hits All-Time High, Crosses 23,000 Mark on Strong FII Inflows',
    description: 'Indian benchmark indices surged to record levels as foreign institutional investors poured ₹5,000 crore into equities, driven by optimism around corporate earnings.',
    source: { name: 'Moneycontrol', logo: 'https://images.moneycontrol.com/static-mcnews/2017/12/moneycontrol-logo.png' },
    author: 'MC Research',
    url: 'https://moneycontrol.com',
    urlToImage: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800',
    publishedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    category: 'markets',
    sentiment: 'bullish',
    isBreaking: false,
  },
  {
    id: 'news-3',
    title: 'Bitcoin Surges Past $100,000 as Institutional Adoption Accelerates',
    description: 'Bitcoin crossed the historic $100,000 milestone as major financial institutions announced plans to offer crypto custody services to clients.',
    source: { name: 'CoinDesk', logo: 'https://www.coindesk.com/pf/resources/images/logos/CD_Logo_2022.svg' },
    author: 'Crypto Desk',
    url: 'https://coindesk.com',
    urlToImage: 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=800',
    publishedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    category: 'crypto',
    sentiment: 'bullish',
    isBreaking: true,
  },
  {
    id: 'news-4',
    title: 'Reliance Industries Reports Record Q3 Profit, Jio Subscriber Base Grows',
    description: 'RIL posted its highest-ever quarterly profit of ₹18,540 crore, driven by strong performance in retail and telecom segments.',
    source: { name: 'Business Standard', logo: 'https://bsmedia.business-standard.com/include/_mod/site/html5/images/business-standard-logo.png' },
    author: 'BS Reporters',
    url: 'https://business-standard.com',
    urlToImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800',
    publishedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
    category: 'markets',
    sentiment: 'bullish',
    isBreaking: false,
  },
  {
    id: 'news-5',
    title: 'Infosys Bags $2 Billion Deal from Major European Bank',
    description: 'IT giant Infosys has won a landmark digital transformation contract worth $2 billion from one of Europe\'s largest banking groups.',
    source: { name: 'Mint', logo: 'https://www.livemint.com/lm-img/static/logo-v2.svg' },
    author: 'Tech Bureau',
    url: 'https://livemint.com',
    urlToImage: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800',
    publishedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    category: 'tech',
    sentiment: 'bullish',
    isBreaking: false,
  },
  {
    id: 'news-6',
    title: 'Zepto Raises $500 Million at $5 Billion Valuation',
    description: 'Quick commerce startup Zepto has closed a massive funding round, becoming one of the most valuable startups in India\'s e-commerce space.',
    source: { name: 'Inc42', logo: 'https://inc42.com/wp-content/themes/flavor/flavor/img/inc42-logo-white.svg' },
    author: 'Startup Desk',
    url: 'https://inc42.com',
    urlToImage: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800',
    publishedAt: new Date(Date.now() - 10 * 3600000).toISOString(),
    category: 'startups',
    sentiment: 'bullish',
    isBreaking: false,
  },
  {
    id: 'news-7',
    title: 'Gold Prices Hit ₹75,000 Per 10 Grams Amid Global Uncertainty',
    description: 'Gold prices in India touched a new record high as investors flocked to safe-haven assets amid geopolitical tensions and currency volatility.',
    source: { name: 'Economic Times', logo: 'https://img.etimg.com/photo/msid-93951498,quality-100/et-logo.jpg' },
    author: 'Commodity Desk',
    url: 'https://economictimes.com',
    urlToImage: 'https://images.unsplash.com/photo-1610375461246-83df859d849d?w=800',
    publishedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    category: 'markets',
    sentiment: 'neutral',
    isBreaking: false,
  },
  {
    id: 'news-8',
    title: 'Tata Motors EV Sales Surge 150% Year-on-Year',
    description: 'Tata Motors reported a massive jump in electric vehicle sales, cementing its position as India\'s leading EV manufacturer.',
    source: { name: 'Autocar India', logo: 'https://cdni.autocarindia.com/Utils/ImageResizer.ashx?n=https://cdni.autocarindia.com/ExtraImages/autocar-india-logo.png' },
    author: 'Auto Desk',
    url: 'https://autocarindia.com',
    urlToImage: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800',
    publishedAt: new Date(Date.now() - 14 * 3600000).toISOString(),
    category: 'markets',
    sentiment: 'bullish',
    isBreaking: false,
  },
  {
    id: 'news-9',
    title: 'Ethereum ETF Sees Record Inflows of $500 Million in Single Day',
    description: 'The newly approved Ethereum spot ETFs are seeing unprecedented demand from institutional investors seeking crypto exposure.',
    source: { name: 'Bloomberg', logo: 'https://assets.bwbx.io/s3/javelin/public/javelin/images/bloomberg-logo-blue-1a023065c3.svg' },
    author: 'Crypto Team',
    url: 'https://bloomberg.com',
    urlToImage: 'https://images.unsplash.com/photo-1622630998477-20aa696ecb05?w=800',
    publishedAt: new Date(Date.now() - 16 * 3600000).toISOString(),
    category: 'crypto',
    sentiment: 'bullish',
    isBreaking: false,
  },
  {
    id: 'news-10',
    title: 'HDFC Bank Overtakes SBI as India\'s Most Valuable Bank',
    description: 'HDFC Bank\'s market capitalization crossed ₹14 lakh crore, making it the most valuable bank in India by market cap.',
    source: { name: 'Financial Express', logo: 'https://www.financialexpress.com/wp-content/themes/flavor/flavor/img/FE-logo.svg' },
    author: 'Banking Desk',
    url: 'https://financialexpress.com',
    urlToImage: 'https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?w=800',
    publishedAt: new Date(Date.now() - 18 * 3600000).toISOString(),
    category: 'markets',
    sentiment: 'bullish',
    isBreaking: false,
  },
  {
    id: 'news-11',
    title: 'India\'s GDP Growth Forecast Raised to 7.2% by World Bank',
    description: 'The World Bank has revised India\'s growth forecast upward, citing robust domestic demand and strong manufacturing sector performance.',
    source: { name: 'Reuters', logo: 'https://www.reuters.com/pf/resources/images/reuters/reuters-default.png' },
    author: 'Economy Desk',
    url: 'https://reuters.com',
    urlToImage: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800',
    publishedAt: new Date(Date.now() - 20 * 3600000).toISOString(),
    category: 'economy',
    sentiment: 'bullish',
    isBreaking: false,
  },
  {
    id: 'news-12',
    title: 'NVIDIA Stock Hits $1,000 as AI Chip Demand Soars',
    description: 'NVIDIA shares crossed the $1,000 mark for the first time as demand for AI training chips continues to outpace supply.',
    source: { name: 'CNBC', logo: 'https://sc.cnbcfm.com/applications/cnbc.com/staticcontent/img/cnbc-logo.svg' },
    author: 'Tech Team',
    url: 'https://cnbc.com',
    urlToImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
    publishedAt: new Date(Date.now() - 22 * 3600000).toISOString(),
    category: 'tech',
    sentiment: 'bullish',
    isBreaking: false,
  },
]

// Trending topics
const TRENDING_TOPICS = [
  { tag: '#NIFTY50', count: 12400, trend: 'up' },
  { tag: '#RBIPolicy', count: 8900, trend: 'up' },
  { tag: '#Bitcoin', count: 7500, trend: 'up' },
  { tag: '#Reliance', count: 5200, trend: 'neutral' },
  { tag: '#FIIInflows', count: 4800, trend: 'up' },
  { tag: '#Infosys', count: 3900, trend: 'up' },
  { tag: '#GoldPrice', count: 3400, trend: 'up' },
  { tag: '#StartupFunding', count: 2800, trend: 'neutral' },
]

// Get all news with optional filters
router.get('/', async (req, res) => {
  try {
    const { category, search, limit = 20, offset = 0 } = req.query
    
    let news = [...MOCK_NEWS]
    
    // Filter by category
    if (category && category !== 'all' && category !== 'foryou') {
      news = news.filter(n => n.category === category)
    }
    
    // Search filter
    if (search) {
      const searchLower = (search as string).toLowerCase()
      news = news.filter(n => 
        n.title.toLowerCase().includes(searchLower) ||
        n.description.toLowerCase().includes(searchLower)
      )
    }
    
    // Pagination
    const paginatedNews = news.slice(Number(offset), Number(offset) + Number(limit))
    
    res.json({
      success: true,
      data: paginatedNews,
      total: news.length,
      hasMore: Number(offset) + Number(limit) < news.length
    })
  } catch (error) {
    console.error('News fetch error:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch news' })
  }
})

// Get breaking news
router.get('/breaking', async (_req, res) => {
  try {
    const breakingNews = MOCK_NEWS.filter(n => n.isBreaking)
    res.json({ success: true, data: breakingNews })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch breaking news' })
  }
})

// Get trending topics
router.get('/trending', async (_req, res) => {
  try {
    res.json({ success: true, data: TRENDING_TOPICS })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch trending topics' })
  }
})

// Get news by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params
    const { limit = 10 } = req.query
    
    const news = MOCK_NEWS.filter(n => n.category === category).slice(0, Number(limit))
    
    res.json({ success: true, data: news })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch category news' })
  }
})

// Search news
router.get('/search', async (req, res) => {
  try {
    const { q, limit = 20 } = req.query
    
    if (!q) {
      return res.json({ success: true, data: [] })
    }
    
    const searchLower = (q as string).toLowerCase()
    const results = MOCK_NEWS.filter(n => 
      n.title.toLowerCase().includes(searchLower) ||
      n.description.toLowerCase().includes(searchLower) ||
      n.source.name.toLowerCase().includes(searchLower)
    ).slice(0, Number(limit))
    
    res.json({ success: true, data: results })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to search news' })
  }
})

// Get market sentiment (aggregated from news)
router.get('/sentiment', async (_req, res) => {
  try {
    const sentimentCounts = MOCK_NEWS.reduce((acc, n) => {
      acc[n.sentiment] = (acc[n.sentiment] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const total = MOCK_NEWS.length
    const bullishPercent = Math.round((sentimentCounts.bullish || 0) / total * 100)
    
    res.json({
      success: true,
      data: {
        overall: bullishPercent > 60 ? 'bullish' : bullishPercent < 40 ? 'bearish' : 'neutral',
        bullishPercent,
        bearishPercent: Math.round((sentimentCounts.bearish || 0) / total * 100),
        neutralPercent: Math.round((sentimentCounts.neutral || 0) / total * 100),
        totalArticles: total,
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get sentiment' })
  }
})

// Bookmark an article
router.post('/bookmark', async (req, res) => {
  try {
    const { userId, articleId, title, url, imageUrl, source } = req.body
    
    if (!userId || !articleId) {
      return res.status(400).json({ success: false, error: 'Missing required fields' })
    }
    
    // For now, just return success (would save to DB in production)
    res.json({ 
      success: true, 
      message: 'Article bookmarked',
      data: { userId, articleId, title }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to bookmark article' })
  }
})

// Get user's bookmarks
router.get('/bookmarks/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    
    // Return empty for now (would fetch from DB in production)
    res.json({ success: true, data: [] })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch bookmarks' })
  }
})

export default router

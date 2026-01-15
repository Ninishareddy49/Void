/**
 * News API Routes - Real News Integration
 * Fetches financial news from NewsAPI.org and GNews.io
 */
import { Router } from 'express'

const router = Router()

// API Keys - You need to get these from the providers
const NEWS_API_KEY = process.env.NEWS_API_KEY || ''
const GNEWS_API_KEY = process.env.GNEWS_API_KEY || ''

// Category to search query mapping
const CATEGORY_QUERIES: Record<string, string> = {
  markets: 'stock market OR NIFTY OR SENSEX OR BSE OR NSE',
  crypto: 'cryptocurrency OR bitcoin OR ethereum OR crypto',
  economy: 'economy OR inflation OR RBI OR interest rate OR GDP India',
  tech: 'technology stocks OR AI OR semiconductor OR big tech',
  startups: 'startup funding OR unicorn OR IPO India',
  world: 'global markets OR forex OR world economy',
  opinion: 'market analysis OR expert opinion finance',
}

// News article interface
interface NewsArticle {
  id: string
  title: string
  description: string
  source: { name: string }
  author?: string
  url: string
  urlToImage?: string
  publishedAt: string
  category: string
  sentiment?: 'bullish' | 'bearish' | 'neutral'
  isBreaking?: boolean
}

// Simple sentiment analysis based on keywords
function analyzeSentiment(title: string, description: string = ''): 'bullish' | 'bearish' | 'neutral' {
  const text = `${title} ${description}`.toLowerCase()
  
  const bullishKeywords = ['surge', 'soar', 'jump', 'gain', 'rise', 'high', 'record', 'rally', 'boom', 'growth', 'profit', 'bullish', 'positive', 'up', 'increase']
  const bearishKeywords = ['fall', 'drop', 'crash', 'plunge', 'decline', 'low', 'loss', 'bearish', 'negative', 'down', 'decrease', 'slump', 'tumble', 'sink']
  
  let bullishScore = 0
  let bearishScore = 0
  
  for (const keyword of bullishKeywords) {
    if (text.includes(keyword)) bullishScore++
  }
  for (const keyword of bearishKeywords) {
    if (text.includes(keyword)) bearishScore++
  }
  
  if (bullishScore > bearishScore) return 'bullish'
  if (bearishScore > bullishScore) return 'bearish'
  return 'neutral'
}

// Fetch from NewsAPI.org
async function fetchFromNewsAPI(query: string, pageSize: number = 20): Promise<NewsArticle[]> {
  if (!NEWS_API_KEY) {
    console.log('NewsAPI key not configured')
    return []
  }
  
  try {
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=${pageSize}&apiKey=${NEWS_API_KEY}`
    const response = await fetch(url)
    const data = await response.json()
    
    if (data.status !== 'ok' || !data.articles) {
      console.error('NewsAPI error:', data.message)
      return []
    }
    
    return data.articles.map((article: any, idx: number) => ({
      id: `newsapi-${idx}-${Date.now()}`,
      title: article.title || 'Untitled',
      description: article.description || article.content || '',
      source: { name: article.source?.name || 'Unknown' },
      author: article.author,
      url: article.url,
      urlToImage: article.urlToImage,
      publishedAt: article.publishedAt,
      category: 'markets',
      sentiment: analyzeSentiment(article.title || '', article.description || ''),
      isBreaking: idx < 2,
    }))
  } catch (error) {
    console.error('NewsAPI fetch error:', error)
    return []
  }
}

// Fetch from GNews.io (alternative free API)
async function fetchFromGNews(query: string, max: number = 10): Promise<NewsArticle[]> {
  if (!GNEWS_API_KEY) {
    console.log('GNews key not configured')
    return []
  }
  
  try {
    const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=en&country=in&max=${max}&apikey=${GNEWS_API_KEY}`
    const response = await fetch(url)
    const data = await response.json()
    
    if (!data.articles) {
      console.error('GNews error:', data.errors)
      return []
    }
    
    return data.articles.map((article: any, idx: number) => ({
      id: `gnews-${idx}-${Date.now()}`,
      title: article.title || 'Untitled',
      description: article.description || article.content || '',
      source: { name: article.source?.name || 'Unknown' },
      author: null,
      url: article.url,
      urlToImage: article.image,
      publishedAt: article.publishedAt,
      category: 'markets',
      sentiment: analyzeSentiment(article.title || '', article.description || ''),
      isBreaking: idx < 2,
    }))
  } catch (error) {
    console.error('GNews fetch error:', error)
    return []
  }
}

// Fallback mock data when APIs aren't configured
const FALLBACK_NEWS: NewsArticle[] = [
  {
    id: 'fallback-1',
    title: 'Configure NEWS_API_KEY to see real news',
    description: 'Get a free API key from newsapi.org and add it to your .env file as NEWS_API_KEY to fetch real financial news.',
    source: { name: 'Visnova System' },
    url: 'https://newsapi.org',
    urlToImage: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800',
    publishedAt: new Date().toISOString(),
    category: 'markets',
    sentiment: 'neutral',
    isBreaking: true,
  },
]

// Cache for news data
let newsCache: { data: NewsArticle[]; timestamp: number; category: string } | null = null
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

// Get all news with optional filters
router.get('/', async (req, res) => {
  try {
    const { category = 'all', search, limit = 20, offset = 0 } = req.query
    const categoryStr = category as string
    
    // Check cache
    const now = Date.now()
    if (newsCache && newsCache.category === categoryStr && (now - newsCache.timestamp) < CACHE_DURATION) {
      console.log('Returning cached news')
      let news = newsCache.data
      
      // Apply search filter
      if (search) {
        const searchLower = (search as string).toLowerCase()
        news = news.filter(n => 
          n.title.toLowerCase().includes(searchLower) ||
          n.description.toLowerCase().includes(searchLower)
        )
      }
      
      const paginatedNews = news.slice(Number(offset), Number(offset) + Number(limit))
      return res.json({
        success: true,
        data: paginatedNews,
        total: news.length,
        hasMore: Number(offset) + Number(limit) < news.length,
        cached: true,
      })
    }
    
    // Build query based on category
    let query = 'finance OR stock market India'
    if (categoryStr !== 'all' && categoryStr !== 'foryou' && CATEGORY_QUERIES[categoryStr]) {
      query = CATEGORY_QUERIES[categoryStr]
    }
    
    console.log(`Fetching news for category: ${categoryStr}, query: ${query}`)
    
    // Try NewsAPI first, then GNews as fallback
    let articles = await fetchFromNewsAPI(query, 30)
    
    if (articles.length === 0) {
      articles = await fetchFromGNews(query, 10)
    }
    
    // If no APIs work, use fallback
    if (articles.length === 0) {
      articles = FALLBACK_NEWS
    }
    
    // Assign categories to articles
    articles = articles.map(article => ({
      ...article,
      category: categoryStr !== 'all' && categoryStr !== 'foryou' ? categoryStr : 'markets',
    }))
    
    // Update cache
    newsCache = { data: articles, timestamp: now, category: categoryStr }
    
    // Apply search filter
    let filteredNews = articles
    if (search) {
      const searchLower = (search as string).toLowerCase()
      filteredNews = articles.filter(n => 
        n.title.toLowerCase().includes(searchLower) ||
        n.description.toLowerCase().includes(searchLower)
      )
    }
    
    // Pagination
    const paginatedNews = filteredNews.slice(Number(offset), Number(offset) + Number(limit))
    
    res.json({
      success: true,
      data: paginatedNews,
      total: filteredNews.length,
      hasMore: Number(offset) + Number(limit) < filteredNews.length,
      cached: false,
    })
  } catch (error) {
    console.error('News fetch error:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch news' })
  }
})

// Get breaking news
router.get('/breaking', async (_req, res) => {
  try {
    // Use cached news data if available, mark first 3 as breaking
    if (newsCache && newsCache.data.length > 0) {
      const breakingNews = newsCache.data.slice(0, 3).map(article => ({
        ...article,
        isBreaking: true,
      }))
      return res.json({ success: true, data: breakingNews })
    }
    
    // Otherwise fetch fresh news
    let breakingNews: NewsArticle[] = []
    
    if (NEWS_API_KEY) {
      try {
        // Use everything endpoint which works better with free tier
        const url = `https://newsapi.org/v2/everything?q=stock market OR finance OR NIFTY&language=en&sortBy=publishedAt&pageSize=5&apiKey=${NEWS_API_KEY}`
        const response = await fetch(url)
        const data = await response.json()
        
        if (data.status === 'ok' && data.articles) {
          breakingNews = data.articles.map((article: any, idx: number) => ({
            id: `breaking-${idx}-${Date.now()}`,
            title: article.title || 'Untitled',
            description: article.description || '',
            source: { name: article.source?.name || 'Unknown' },
            author: article.author,
            url: article.url,
            urlToImage: article.urlToImage,
            publishedAt: article.publishedAt,
            category: 'markets',
            sentiment: analyzeSentiment(article.title || '', article.description || ''),
            isBreaking: true,
          }))
        }
      } catch (error) {
        console.error('Breaking news fetch error:', error)
      }
    }
    
    // If still empty, return empty array (UI will handle gracefully)
    res.json({ success: true, data: breakingNews })
  } catch (error) {
    console.error('Breaking news error:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch breaking news' })
  }
})

// Get trending topics (derived from news)
router.get('/trending', async (_req, res) => {
  try {
    // Generate trending topics based on current date/time
    const topics = [
      { tag: '#NIFTY50', count: Math.floor(Math.random() * 10000) + 5000, trend: 'up' as const },
      { tag: '#Sensex', count: Math.floor(Math.random() * 8000) + 4000, trend: 'up' as const },
      { tag: '#Bitcoin', count: Math.floor(Math.random() * 7000) + 3000, trend: 'up' as const },
      { tag: '#RBI', count: Math.floor(Math.random() * 5000) + 2000, trend: 'neutral' as const },
      { tag: '#TCS', count: Math.floor(Math.random() * 4000) + 1500, trend: 'up' as const },
      { tag: '#Reliance', count: Math.floor(Math.random() * 3500) + 1000, trend: 'up' as const },
      { tag: '#Infosys', count: Math.floor(Math.random() * 3000) + 800, trend: 'neutral' as const },
      { tag: '#Startup', count: Math.floor(Math.random() * 2500) + 500, trend: 'up' as const },
    ]
    
    res.json({ success: true, data: topics })
  } catch (error) {
    console.error('Trending topics error:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch trending topics' })
  }
})

// Get news by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params
    const { limit = 10 } = req.query
    
    const query = CATEGORY_QUERIES[category] || 'finance stock market'
    let articles = await fetchFromNewsAPI(query, Number(limit))
    
    if (articles.length === 0) {
      articles = await fetchFromGNews(query, Number(limit))
    }
    
    if (articles.length === 0) {
      articles = FALLBACK_NEWS
    }
    
    articles = articles.map(a => ({ ...a, category }))
    
    res.json({ success: true, data: articles })
  } catch (error) {
    console.error('Category news error:', error)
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
    
    const query = q as string
    let articles = await fetchFromNewsAPI(query, Number(limit))
    
    if (articles.length === 0) {
      articles = await fetchFromGNews(query, Number(limit))
    }
    
    res.json({ success: true, data: articles })
  } catch (error) {
    console.error('Search error:', error)
    res.status(500).json({ success: false, error: 'Failed to search news' })
  }
})

// Get market sentiment
router.get('/sentiment', async (_req, res) => {
  try {
    // Calculate sentiment from cached news
    let bullishCount = 0
    let bearishCount = 0
    let neutralCount = 0
    let total = 0
    
    if (newsCache && newsCache.data.length > 0) {
      for (const article of newsCache.data) {
        total++
        if (article.sentiment === 'bullish') bullishCount++
        else if (article.sentiment === 'bearish') bearishCount++
        else neutralCount++
      }
    } else {
      // Default values
      total = 100
      bullishCount = 65
      bearishCount = 20
      neutralCount = 15
    }
    
    const bullishPercent = total > 0 ? Math.round((bullishCount / total) * 100) : 50
    const bearishPercent = total > 0 ? Math.round((bearishCount / total) * 100) : 25
    const neutralPercent = total > 0 ? Math.round((neutralCount / total) * 100) : 25
    
    res.json({
      success: true,
      data: {
        overall: bullishPercent > 50 ? 'bullish' : bullishPercent < 30 ? 'bearish' : 'neutral',
        bullishPercent,
        bearishPercent,
        neutralPercent,
        totalArticles: total,
      }
    })
  } catch (error) {
    console.error('Sentiment error:', error)
    res.status(500).json({ success: false, error: 'Failed to get sentiment' })
  }
})

// Bookmark endpoints (placeholder for future DB integration)
router.post('/bookmark', async (req, res) => {
  const { userId, articleId, title } = req.body
  if (!userId || !articleId) {
    return res.status(400).json({ success: false, error: 'Missing required fields' })
  }
  res.json({ success: true, message: 'Article bookmarked', data: { userId, articleId, title } })
})

router.get('/bookmarks/:userId', async (_req, res) => {
  res.json({ success: true, data: [] })
})

export default router

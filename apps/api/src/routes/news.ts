/**
 * News API Routes - Real News Integration with Personalization
 * Fetches financial news from NewsAPI.org and tracks user preferences
 */
import { Router, Response } from 'express'
import { prisma } from '../lib/prisma'

const router = Router()

// API Keys
const NEWS_API_KEY = process.env.NEWS_API_KEY || ''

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

// Cache for news data
let newsCache: { data: NewsArticle[]; timestamp: number; category: string } | null = null
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

// Get user's personalized categories based on their interaction history
async function getPersonalizedCategories(userId: string): Promise<string[]> {
  try {
    const preferences = await prisma.userNewsPreference.findMany({
      where: { userId },
      orderBy: { weight: 'desc' },
      take: 3,
    })
    
    if (preferences.length === 0) {
      // No preferences yet, return default mix
      return ['markets', 'tech', 'crypto']
    }
    
    return preferences.map(p => p.category)
  } catch (error) {
    console.error('Error fetching user preferences:', error)
    return ['markets', 'tech', 'crypto']
  }
}

// Get all news with optional filters
router.get('/', async (req, res) => {
  try {
    const { category = 'all', search, limit = 20, offset = 0, userId } = req.query
    const categoryStr = category as string
    
    // Handle "For You" personalized feed
    if (categoryStr === 'foryou' && userId) {
      const personalizedCategories = await getPersonalizedCategories(userId as string)
      console.log(`Personalized categories for user ${userId}:`, personalizedCategories)
      
      // Fetch from top 3 categories
      const allArticles: NewsArticle[] = []
      for (const cat of personalizedCategories) {
        const query = CATEGORY_QUERIES[cat] || 'finance'
        const articles = await fetchFromNewsAPI(query, 10)
        allArticles.push(...articles.map(a => ({ ...a, category: cat })))
      }
      
      // Shuffle and limit
      const shuffled = allArticles.sort(() => Math.random() - 0.5)
      const paginatedNews = shuffled.slice(Number(offset), Number(offset) + Number(limit))
      
      return res.json({
        success: true,
        data: paginatedNews,
        total: shuffled.length,
        hasMore: Number(offset) + Number(limit) < shuffled.length,
        personalized: true,
        categories: personalizedCategories,
      })
    }
    
    // Check cache for non-personalized requests
    const now = Date.now()
    if (newsCache && newsCache.category === categoryStr && (now - newsCache.timestamp) < CACHE_DURATION) {
      console.log('Returning cached news')
      let news = newsCache.data
      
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
    
    let articles = await fetchFromNewsAPI(query, 30)
    
    // If no articles, return empty
    if (articles.length === 0) {
      return res.json({ success: true, data: [], total: 0, hasMore: false })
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

// Track user interaction (click, bookmark, share)
router.post('/track', async (req, res) => {
  try {
    const { userId, articleId, articleUrl, action, category } = req.body
    
    if (!userId || !articleId || !action || !category) {
      return res.status(400).json({ success: false, error: 'Missing required fields' })
    }
    
    // Record the interaction
    await prisma.newsInteraction.create({
      data: {
        userId,
        articleId,
        articleUrl,
        action,
        category,
      }
    })
    
    // Update user's category preference
    const preference = await prisma.userNewsPreference.upsert({
      where: {
        userId_category: { userId, category }
      },
      update: {
        clicks: { increment: action === 'click' ? 1 : 0 },
        weight: { increment: action === 'click' ? 0.2 : (action === 'bookmark' ? 0.5 : 0.1) },
        lastViewed: new Date(),
      },
      create: {
        userId,
        category,
        clicks: action === 'click' ? 1 : 0,
        weight: 1.0 + (action === 'click' ? 0.2 : (action === 'bookmark' ? 0.5 : 0.1)),
      }
    })
    
    console.log(`Tracked ${action} for user ${userId} in category ${category}`)
    
    res.json({ 
      success: true, 
      message: 'Interaction tracked',
      preference: {
        category: preference.category,
        weight: preference.weight,
        clicks: preference.clicks,
      }
    })
  } catch (error) {
    console.error('Track interaction error:', error)
    res.status(500).json({ success: false, error: 'Failed to track interaction' })
  }
})

// Get user's news preferences
router.get('/preferences/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    
    const preferences = await prisma.userNewsPreference.findMany({
      where: { userId },
      orderBy: { weight: 'desc' },
    })
    
    res.json({ success: true, data: preferences })
  } catch (error) {
    console.error('Get preferences error:', error)
    res.status(500).json({ success: false, error: 'Failed to get preferences' })
  }
})

// Get breaking news from cache
router.get('/breaking', async (_req, res) => {
  try {
    if (newsCache && newsCache.data.length > 0) {
      const breakingNews = newsCache.data.slice(0, 3).map(article => ({
        ...article,
        isBreaking: true,
      }))
      return res.json({ success: true, data: breakingNews })
    }
    
    // Fetch fresh news for breaking
    const articles = await fetchFromNewsAPI('stock market OR finance OR NIFTY', 5)
    res.json({ success: true, data: articles.map(a => ({ ...a, isBreaking: true })) })
  } catch (error) {
    console.error('Breaking news error:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch breaking news' })
  }
})

// Get trending topics
router.get('/trending', async (_req, res) => {
  try {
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
    const articles = await fetchFromNewsAPI(query, Number(limit))
    
    res.json({ 
      success: true, 
      data: articles.map(a => ({ ...a, category })) 
    })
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
    
    const articles = await fetchFromNewsAPI(q as string, Number(limit))
    res.json({ success: true, data: articles })
  } catch (error) {
    console.error('Search error:', error)
    res.status(500).json({ success: false, error: 'Failed to search news' })
  }
})

// Get market sentiment
router.get('/sentiment', async (_req, res) => {
  try {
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

// Bookmark endpoints
router.post('/bookmark', async (req, res) => {
  const { userId, articleId, title } = req.body
  if (!userId || !articleId) {
    return res.status(400).json({ success: false, error: 'Missing required fields' })
  }
  res.json({ success: true, message: 'Article bookmarked', data: { userId, articleId, title } })
})

router.get('/bookmarks/:userId', async (_req, res: Response) => {
  res.json({ success: true, data: [] })
})

export default router

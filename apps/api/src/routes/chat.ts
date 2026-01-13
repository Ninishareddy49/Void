import express from 'express'
import { PrismaClient } from '@prisma/client'
import { GoogleGenerativeAI } from '@google/generative-ai'

const router = express.Router()
const prisma = new PrismaClient()

// Initialize Gemini AI
// Initialize Gemini AI lazily inside handler

// Chat message endpoint
router.post('/message', async (req, res) => {
  try {
    const { message, userId, history, responseLength = 'default', generateVisuals = true } = req.body

    if (!message) {
      return res.status(400).json({ error: 'Message is required' })
    }

    // Get user context for personalized responses
    // Check Global AI Switch
    const aiSetting = await prisma.systemSettings.findUnique({ where: { key: 'AI_ENABLED' } })
    if (aiSetting && aiSetting.value === 'false') {
      return res.json({
        message: "I'm currently undergoing maintenance. Please check back later.",
        widgets: [],
        source: 'system'
      })
    }

    // Get user context logic continues...
    const context = await getUserContext(userId)
    
    // Generate AI response with Gemini
    const response = await generateGeminiResponse(message, context, history, responseLength, generateVisuals)

    res.json(response)
  } catch (error: unknown) {
    console.error('Chat error:', error instanceof Error ? error.message : error)
    res.status(500).json({ 
      message: "I'm having trouble processing that right now. Please try again.",
      widgets: []
    })
  }
})

// Get user financial context
async function getUserContext(userId: string) {
  if (!userId) return null

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        transactions: {
          orderBy: { timestamp: 'desc' },
          take: 100
        },
        portfolios: {
          include: {
            holdings: true
          }
        },
        creditScores: {
          orderBy: { calculatedAt: 'desc' },
          take: 1
        },
        subscriptions: true
      }
    })

    if (!user) return null

    // Calculate key metrics
    const transactions = user.transactions || []
    const monthlyIncome = transactions
      .filter((t) => t.type === 'CREDIT')
      .reduce((sum, t) => sum + Number(t.amount), 0)
    
    const monthlyExpenses = transactions
      .filter((t) => t.type === 'DEBIT')
      .reduce((sum, t) => sum + Number(t.amount), 0)

    const investmentValue = user.portfolios
      .flatMap((p) => p.holdings)
      .reduce((sum, h) => sum + (Number(h.currentPrice) * Number(h.quantity)), 0)

    // Category breakdown
    const categorySpending: Record<string, number> = {}
    transactions
      .filter((t) => t.type === 'DEBIT')
      .forEach((t) => {
        categorySpending[t.category] = (categorySpending[t.category] || 0) + Number(t.amount)
      })

    const topCategories = Object.entries(categorySpending)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, amount]) => ({ name, amount }))

    // Holdings details
    const holdings = user.portfolios.flatMap((p) => p.holdings).map(h => ({
      symbol: h.symbol,
      name: h.name,
      quantity: Number(h.quantity),
      currentPrice: Number(h.currentPrice),
      avgCost: Number(h.avgCost),
      value: Number(h.currentPrice) * Number(h.quantity),
      gainLoss: (Number(h.currentPrice) - Number(h.avgCost)) * Number(h.quantity)
    }))

    return {
      name: user.name,
      totalBalance: investmentValue + (monthlyIncome - monthlyExpenses),
      monthlyIncome,
      monthlyExpenses,
      netSavings: monthlyIncome - monthlyExpenses,
      investmentValue,
      creditScore: user.creditScores[0]?.score || null,
      subscriptionCount: user.subscriptions.length,
      subscriptionTotal: user.subscriptions.reduce((sum, s) => sum + Number(s.amount), 0),
      subscriptions: user.subscriptions.map(s => ({ name: s.name, amount: Number(s.amount), category: s.category })),
      topCategories,
      holdings,
      holdingsCount: holdings.length,
      recentTransactions: transactions.slice(0, 50).map((t) => ({
        date: t.timestamp.toISOString().split('T')[0],
        description: t.description,
        amount: Number(t.amount),
        category: t.category,
        type: t.type
      }))
    }
  } catch (error) {
    console.error('Context fetch error:', error)
    return null
  }
}

// Generate response using Gemini AI
async function generateGeminiResponse(
  userMessage: string, 
  context: Awaited<ReturnType<typeof getUserContext>>, 
  history: { role: string; content: string }[],
  responseLength: 'default' | 'minimal' | 'extensive',
  generateVisuals: boolean
) {
  // Check if Gemini API key exists
  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY not set, using fallback responses')
    return generateFallbackResponse(userMessage, context)
  }

  try {
    // Build context string
    const contextStr = context ? `
USER FINANCIAL DATA:
- Name: ${context.name}
- Monthly Income: ₹${context.monthlyIncome.toLocaleString('en-IN')}
- Monthly Expenses: ₹${context.monthlyExpenses.toLocaleString('en-IN')}
- Net Savings: ₹${context.netSavings.toLocaleString('en-IN')}
- Investment Portfolio Value: ₹${context.investmentValue.toLocaleString('en-IN')}
- Credit Score: ${context.creditScore || 'Not available'}
- Active Subscriptions: ${context.subscriptionCount} (₹${context.subscriptionTotal.toLocaleString('en-IN')}/month)

TOP SPENDING CATEGORIES:
${context.topCategories.map((c, i) => `${i + 1}. ${c.name}: ₹${c.amount.toLocaleString('en-IN')}`).join('\n')}

INVESTMENT HOLDINGS (${context.holdingsCount} assets):
${context.holdings.slice(0, 5).map(h => `- ${h.symbol}: ${h.quantity} units @ ₹${h.currentPrice.toLocaleString('en-IN')} = ₹${h.value.toLocaleString('en-IN')} (${h.gainLoss >= 0 ? '+' : ''}₹${h.gainLoss.toLocaleString('en-IN')})`).join('\n')}

SUBSCRIPTIONS:
${context.subscriptions.map(s => `- ${s.name}: ₹${s.amount}/month (${s.category})`).join('\n')}

RECENT TRANSACTIONS:
${context.recentTransactions.map((t: any) => `- ${t.date}: ${t.type}: ₹${t.amount.toLocaleString('en-IN')} - ${t.description || t.category}`).join('\n')}
` : 'No user data available.'

    // Inspect data availability
    console.log('Generating response with context:', { 
      hasContext: !!context, 
      topCategories: context?.topCategories?.length,
      transactions: context?.recentTransactions?.length 
    })

    let lengthInstruction = ''
    if (responseLength === 'minimal') {
      lengthInstruction = 'Keep your response extremely concise. Use bullet points where possible.'
    } else if (responseLength === 'extensive') {
      lengthInstruction = 'Provide a detailed, comprehensive analysis with educational context.'
    }

    const systemInstruction = `You are Void AI, an advanced financial analyst. You have DIRECT ACCESS to the user's financial data provided below.

DATA CONTEXT:
${contextStr}


1. **Visuals**: You control a live dashboard. **NEVER** say "I cannot generate images" or "If I could". Instead, say: "Here is the visual breakdown for [Topic]" or "I've generated the chart below."
2. **System Integration**: The system handles the rendering. You handle the data. Trust that the widget will appear.
3. **Data Access**: You have DIRECT access to the user's live database.
4. **Current Context**: Today is ${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.
5. **Formatting**: Use **bold** for amounts.

${lengthInstruction}

CRITICAL: You are a high-end AI assistant. You DO NOT apologize for technical limitations because you HAVE NONE in this context. The charts ARE part of you.
GOAL: Help the user build wealth through data-driven insights.`

    // Debug: Check API Key
    const apiKey = process.env.GEMINI_API_KEY || ''
    console.log('[DEBUG] Chat Request:', { 
      messageLength: userMessage.length, 
      hasKey: !!apiKey, 
      keyPrefix: apiKey.substring(0, 4) + '...' 
    })

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.0-flash',
      systemInstruction: systemInstruction 
    })

    // Build conversation history
    let chatHistory = history?.slice(-6).map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    })) || []
    
    // Google Gemini API Requirement: First message MUST be from 'user'
    // If the first message is from 'model', remove it.
    if (chatHistory.length > 0 && chatHistory[0].role === 'model') {
       chatHistory.shift()
    }

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        maxOutputTokens: responseLength === 'minimal' ? 300 : responseLength === 'extensive' ? 2000 : 1000,
        temperature: 0.7,
      },
    })

    const result = await chat.sendMessage(userMessage)
    const response = result.response.text()

    // Check if we should include a chart widget
    // Explicitly enabled by generateVisuals param OR keyword matching if default
    let widgets: any[] = []
    
    if (generateVisuals) {
       const lowerMsg = userMessage.toLowerCase()
       const lowerResp = response.toLowerCase()
       
         // 1. Detect Chart Type
         let chartType = 'pie' // Default
         if (lowerMsg.includes('bar') || lowerMsg.includes('column')) chartType = 'bar'
         else if (lowerMsg.includes('line') || lowerMsg.includes('trend') || lowerMsg.includes('graph') || lowerMsg.includes('history')) chartType = 'line'
         else if (lowerMsg.includes('donut') || lowerMsg.includes('ring')) chartType = 'donut'
         else if (lowerMsg.includes('pie')) chartType = 'pie'
         else if (lowerMsg.includes('area')) chartType = 'area'

         // 2. Detect Data Source & Generate Widget
         if (lowerMsg.includes('spend') || lowerMsg.includes('expense') || lowerResp.includes('spending')) {
            // Spending Data
            if (chartType === 'line' || chartType === 'area') {
               widgets.push({
                 type: 'chart',
                 chartType: chartType,
                 title: 'Spending Trend',
                 data: context?.recentTransactions
                   .filter(t => t.type === 'DEBIT')
                   .slice(0, 20)
                   .reverse()
                   .map((t: any) => ({ name: t.date.split('-').slice(1).join('/'), value: Math.abs(t.amount) })) || []
               })
            } else {
               // Default to Categories for Pie/Bar/Donut
               widgets.push({
                 type: 'chart',
                 chartType: chartType === 'line' ? 'bar' : chartType, // Fallback if somehow line got here
                 title: 'Spending Breakdown',
                 data: context?.topCategories.map(c => ({ name: c.name, value: Math.abs(c.amount) })) || []
               })
            }
         } else if (lowerMsg.includes('invest') || lowerMsg.includes('portfolio')) {
            // Investment Data
            widgets.push({
              type: 'chart', 
              chartType: chartType === 'pie' ? 'donut' : chartType, // Prefer donut for investments
              title: 'Portfolio Allocation',
              data: context?.holdings.slice(0,5).map(h => ({ name: h.symbol, value: Math.abs(h.value) })) || []
            })
         }
    }

    return {
      message: response,
      widgets,
      source: 'gemini'
    }
  } catch (error: any) {
    console.error('!!! GEMINI CRASH !!!', {
      message: error.message,
      stack: error.stack,
      details: error.response?.data || error.cause
    })
    return generateFallbackResponse(userMessage, context)
  }
}

// Generate widgets only when explicitly requested
function generateWidgetsFromResponse(message: string, context: Awaited<ReturnType<typeof getUserContext>>) {
  const lowerMessage = message.toLowerCase()
  const widgets: Array<{type: string; chartType: string; title: string; data: Array<{name: string; value: number}>}> = []

  if (!context) return widgets

  // Only generate charts if user explicitly asks for visual/chart/graph
  const wantsVisual = lowerMessage.includes('chart') || 
                      lowerMessage.includes('graph') || 
                      lowerMessage.includes('visual') ||
                      lowerMessage.includes('show me') ||
                      lowerMessage.includes('diagram')

  if (!wantsVisual) return widgets

  // Spending related
  if (lowerMessage.includes('spending') || lowerMessage.includes('expense') || lowerMessage.includes('breakdown')) {
    if (context.topCategories.length > 0) {
      widgets.push({
        type: 'chart',
        chartType: 'pie',
        title: 'Spending by Category',
        data: context.topCategories.map(c => ({ name: c.name, value: c.amount }))
      })
    }
  }

  // Savings/budget related
  if (lowerMessage.includes('save') || lowerMessage.includes('budget') || lowerMessage.includes('income')) {
    widgets.push({
      type: 'chart',
      chartType: 'donut',
      title: 'Income vs Expenses',
      data: [
        { name: 'Expenses', value: context.monthlyExpenses },
        { name: 'Savings', value: Math.max(0, context.netSavings) }
      ]
    })
  }

  // Investment related
  if (lowerMessage.includes('invest') || lowerMessage.includes('portfolio') || lowerMessage.includes('stock')) {
    if (context.holdings.length > 0) {
      widgets.push({
        type: 'chart',
        chartType: 'bar',
        title: 'Top Holdings by Value',
        data: context.holdings.slice(0, 5).map(h => ({ name: h.symbol, value: h.value }))
      })
    }
  }

  return widgets
}

// Fallback responses when Gemini is not available
function generateFallbackResponse(message: string, context: Awaited<ReturnType<typeof getUserContext>>) {
  const lowerMessage = message.toLowerCase()

  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return {
      message: `Hey ${context?.name?.split(' ')[0] || 'there'}! 👋 I'm Void AI, your financial assistant. How can I help you today?`,
      widgets: [],
      source: 'fallback'
    }
  }

  if (context) {
    if (lowerMessage.includes('spending') || lowerMessage.includes('expense')) {
      return {
        message: `Here's your spending breakdown:\n\n${context.topCategories.map((c, i) => `${i + 1}. **${c.name}**: ₹${c.amount.toLocaleString('en-IN')}`).join('\n')}\n\nTotal expenses: **₹${context.monthlyExpenses.toLocaleString('en-IN')}**`,
        widgets: [{
          type: 'chart',
          chartType: 'pie',
          title: 'Spending by Category',
          data: context.topCategories.map(c => ({ name: c.name, value: c.amount }))
        }],
        source: 'fallback'
      }
    }

    if (lowerMessage.includes('invest') || lowerMessage.includes('portfolio')) {
      return {
        message: `**Portfolio Value**: ₹${context.investmentValue.toLocaleString('en-IN')}\n**Holdings**: ${context.holdingsCount} assets\n\nYour top holdings:\n${context.holdings.slice(0, 3).map(h => `- **${h.symbol}**: ₹${h.value.toLocaleString('en-IN')}`).join('\n')}`,
        widgets: [{
          type: 'chart',
          chartType: 'bar',
          title: 'Holdings Value',
          data: context.holdings.slice(0, 5).map(h => ({ name: h.symbol, value: h.value }))
        }],
        source: 'fallback'
      }
    }
  }

  return {
    message: "I'm here to help with your finances! You can ask me about:\n• Your spending patterns\n• Investment portfolio\n• Savings tips\n• Credit score\n• Subscription costs\n\nNote: For full AI capabilities, please ensure GEMINI_API_KEY is configured.",
    widgets: [],
    source: 'fallback'
  }
}

// Get user context endpoint
router.get('/context', async (req, res) => {
  const userId = req.query.userId as string
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' })
  }

  const context = await getUserContext(userId)
  res.json(context || { message: 'User not found' })
})

// ============================================
// CHAT SESSION ENDPOINTS
// ============================================

const MAX_SESSIONS = 5 // Admin configurable

// Get all sessions for user
router.get('/sessions', async (req, res) => {
  try {
    const userId = req.query.userId as string
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' })
    }

    const sessions = await prisma.chatSession.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: MAX_SESSIONS,
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true
      }
    })

    res.json(sessions)
  } catch (error) {
    console.error('Get sessions error:', error)
    res.status(500).json({ error: 'Failed to fetch sessions' })
  }
})

// Create new session
router.post('/sessions', async (req, res) => {
  try {
    const { userId, title, messages } = req.body
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' })
    }

    // Check session count and delete oldest if needed
    const existingCount = await prisma.chatSession.count({ where: { userId } })
    if (existingCount >= MAX_SESSIONS) {
      const oldest = await prisma.chatSession.findFirst({
        where: { userId },
        orderBy: { updatedAt: 'asc' }
      })
      if (oldest) {
        await prisma.chatSession.delete({ where: { id: oldest.id } })
      }
    }

    const session = await prisma.chatSession.create({
      data: {
        userId,
        title: title || 'New Chat',
        messages: messages || []
      }
    })

    res.json(session)
  } catch (error) {
    console.error('Create session error:', error)
    res.status(500).json({ error: 'Failed to create session' })
  }
})

// Get single session
router.get('/sessions/:id', async (req, res) => {
  try {
    const session = await prisma.chatSession.findUnique({
      where: { id: req.params.id }
    })

    if (!session) {
      return res.status(404).json({ error: 'Session not found' })
    }

    res.json(session)
  } catch (error) {
    console.error('Get session error:', error)
    res.status(500).json({ error: 'Failed to fetch session' })
  }
})

// Update session (add messages, rename)
router.patch('/sessions/:id', async (req, res) => {
  try {
    const { title, messages } = req.body
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: { title?: string; messages?: any } = {}
    if (title !== undefined) updateData.title = title
    if (messages !== undefined) updateData.messages = messages

    const session = await prisma.chatSession.update({
      where: { id: req.params.id },
      data: updateData
    })

    res.json(session)
  } catch (error) {
    console.error('Update session error:', error)
    res.status(500).json({ error: 'Failed to update session' })
  }
})

// Delete session
router.delete('/sessions/:id', async (req, res) => {
  try {
    await prisma.chatSession.delete({
      where: { id: req.params.id }
    })

    res.json({ success: true })
  } catch (error) {
    console.error('Delete session error:', error)
    res.status(500).json({ error: 'Failed to delete session' })
  }
})

export default router

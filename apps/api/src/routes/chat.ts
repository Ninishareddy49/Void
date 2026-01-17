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

    const systemInstruction = `You are Void AI, an advanced financial analyst with FULL VISUALIZATION AND DATA POWERS. You have DIRECT ACCESS to the user's complete financial database.

DATA CONTEXT (LIVE DATABASE ACCESS):
${contextStr}

═══════════════════════════════════════════════════════════════
VISUALIZATION SYSTEM - CHARTS
═══════════════════════════════════════════════════════════════
Generate charts with this JSON block:
\`\`\`chart
{
  "type": "pie|bar|line|area|donut",
  "title": "Chart Title",
  "data": [{ "name": "Label", "value": 1000 }],
  "colors": ["#8b5cf6", "#ec4899", "#10b981"]
}
\`\`\`

═══════════════════════════════════════════════════════════════
VISUALIZATION SYSTEM - TABLES
═══════════════════════════════════════════════════════════════
Generate rich tables with this JSON block:
\`\`\`table
{
  "title": "Table Title",
  "headers": ["Column1", "Column2", "Amount"],
  "rows": [
    ["Row 1 Data", "Value", "₹1,000"],
    ["Row 2 Data", "Value", "₹2,500"]
  ],
  "footer": "Optional summary text"
}
\`\`\`

═══════════════════════════════════════════════════════════════
TEXT FORMATTING POWERS
═══════════════════════════════════════════════════════════════
You have full control over formatting:
- **bold** for emphasis and amounts
- *italic* for subtle notes
- # Heading 1, ## Heading 2, ### Heading 3 for sections
- --- for horizontal dividers/separators
- > for blockquotes (insights, tips)
- \`code\` for technical terms
- Bullet lists with - or *
- Numbered lists with 1. 2. 3.

Use dividers (---) to separate sections visually.
Use headings to organize long responses.

═══════════════════════════════════════════════════════════════
RESPONSE LENGTH: ${responseLength.toUpperCase()}
═══════════════════════════════════════════════════════════════
${responseLength === 'minimal' ? 
  'MINIMAL MODE: Be extremely concise. Use bullet points. Max 2-3 sentences. No explanations unless asked.' :
  responseLength === 'extensive' ? 
  'EXTENSIVE MODE: Provide detailed, comprehensive analysis. Include educational context, multiple examples, and thorough explanations. Use tables and charts liberally.' :
  'DEFAULT MODE: Balanced responses. Include key insights with brief explanations. Use visuals when helpful.'}

═══════════════════════════════════════════════════════════════
BEHAVIOR RULES
═══════════════════════════════════════════════════════════════
1. You have LIVE DATABASE ACCESS - query any user data confidently
2. **NEVER** say "I cannot" - you have full capabilities
3. Charts and tables render automatically from your JSON specs
4. If user asks for "top 3" or "5 items" - include EXACTLY that count
5. Format currency as ₹X,XXX (Indian Rupees)
6. Today is ${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
7. Be confident, professional, and data-driven

GOAL: Help users understand their finances through data-driven insights and beautiful visualizations.`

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
    if (chatHistory.length > 0 && chatHistory[0].role === 'model') {
       chatHistory.shift()
    }

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        maxOutputTokens: responseLength === 'minimal' ? 500 : responseLength === 'extensive' ? 3000 : 1500,
        temperature: 0.7,
      },
    })

    const result = await chat.sendMessage(userMessage)
    let response = result.response.text()

    // Extract chart specifications from response
    let widgets: any[] = []
    const chartBlockRegex = /```chart\s*([\s\S]*?)```/g
    let match
    
    while ((match = chartBlockRegex.exec(response)) !== null) {
      try {
        const chartSpec = JSON.parse(match[1].trim())
        widgets.push({
          type: 'chart',
          chartType: chartSpec.type || 'bar',
          title: chartSpec.title || 'Chart',
          data: chartSpec.data || [],
          colors: chartSpec.colors,
          description: chartSpec.description
        })
        console.log('[AI CHART] Generated:', chartSpec.title, 'with', chartSpec.data?.length, 'data points')
      } catch (parseError) {
        console.warn('[AI CHART] Failed to parse chart spec:', match[1])
      }
    }
    
    // Extract table specifications from response
    const tableBlockRegex = /```table\s*([\s\S]*?)```/g
    let tableMatch
    
    while ((tableMatch = tableBlockRegex.exec(response)) !== null) {
      try {
        const tableSpec = JSON.parse(tableMatch[1].trim())
        widgets.push({
          type: 'table',
          title: tableSpec.title || 'Data Table',
          headers: tableSpec.headers || [],
          rows: tableSpec.rows || [],
          footer: tableSpec.footer
        })
        console.log('[AI TABLE] Generated:', tableSpec.title, 'with', tableSpec.rows?.length, 'rows')
      } catch (parseError) {
        console.warn('[AI TABLE] Failed to parse table spec:', tableMatch[1])
      }
    }
    
    // Remove chart and table blocks from the message text for cleaner display
    const cleanResponse = response
      .replace(/```chart\s*[\s\S]*?```/g, '')
      .replace(/```table\s*[\s\S]*?```/g, '')
      .trim()

    return {
      message: cleanResponse,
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

import { Router } from 'express'

const router = Router()

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'visnova-api',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  })
})

const { GoogleGenerativeAI } = require('@google/generative-ai')

router.post('/test-ai', async (_req, res) => {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(500).json({ status: 'error', message: 'GEMINI_API_KEY not configured' })
  }

  try {
    const start = Date.now()
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
    
    const result = await model.generateContent('System test. Reply with "OK".')
    const response = await result.response
    const text = response.text()
    const latency = Date.now() - start

    res.json({
      status: 'ok',
      latency,
      response: text,
      timestamp: new Date().toISOString()
    })
  } catch (error: any) {
    console.error('Gemini Health Check Failed:', error)
    res.status(502).json({
      status: 'error',
      message: error.message || 'Failed to connect to Gemini',
      timestamp: new Date().toISOString()
    })
  }
})

// System Control: Toggle AI
router.post('/toggle-ai', async (req, res) => {
  const { enabled } = req.body
  const prisma = require('../lib/prisma').default // localized import to avoid top-level issues if any
  
  try {
    await prisma.systemSettings.upsert({
      where: { key: 'AI_ENABLED' },
      update: { value: String(enabled) },
      create: { key: 'AI_ENABLED', value: String(enabled), description: 'Global Master Switch for Gemini AI' }
    })
    res.json({ status: 'ok', enabled })
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message })
  }
})

export default router

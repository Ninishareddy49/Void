import dotenv from 'dotenv'
import path from 'path'
dotenv.config({ path: path.resolve(__dirname, '../.env') })
import express from 'express'
// Force restart
import cors from 'cors'

// Routes
import healthRouter from './routes/health'
import usersRouter from './routes/users'
import transactionsRouter from './routes/transactions'
import alertsRouter from './routes/alerts'
import authRouter from './routes/auth'
import creditScoreRouter from './routes/credit-score'
import investmentsRouter from './routes/investments'
import stocksRouter from './routes/stocks'
import subscriptionsRouter from './routes/subscriptions'
import analyticsRouter from './routes/analytics'
import chatRouter from './routes/chat'
import fraudRouter from './routes/fraud'
import seedRouter from './routes/seed'
import newsRouter from './routes/news'
import adminRouter from './routes/admin'

// Routes

const app = express()
const PORT = Number(process.env.API_PORT) || 3001

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
    'https://visnova-web.onrender.com',
    'https://visnova-api.onrender.com',
    process.env.FRONTEND_URL || ''
  ].filter(Boolean),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())

// Request logging
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`)
  next()
})

// Routes
app.use('/health', healthRouter)
app.use('/api/users', usersRouter)
app.use('/api/transactions', transactionsRouter)
app.use('/api/alerts', alertsRouter)
app.use('/api/auth', authRouter)
app.use('/api/credit-score', creditScoreRouter)
app.use('/api/investments', investmentsRouter)
app.use('/api/stocks', stocksRouter)
app.use('/api/subscriptions', subscriptionsRouter)
app.use('/api/analytics', analyticsRouter)
app.use('/api/chat', chatRouter)
app.use('/api/fraud', fraudRouter)
app.use('/api', seedRouter)
app.use('/api/news', newsRouter)
app.use('/api/admin', adminRouter)

// 404 Handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// Error Handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err.message)
  res.status(500).json({ error: 'Internal server error' })
})

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
  🚀 Visnova API Server
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ➜  Local:   http://localhost:${PORT}
  ➜  Health:  http://localhost:${PORT}/health
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `)
})

export default app

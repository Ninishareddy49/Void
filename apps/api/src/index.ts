import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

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

dotenv.config()

const app = express()
const PORT = process.env.API_PORT || 3001

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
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
app.listen(PORT, () => {
  console.log(`
  🚀 Visnova API Server
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ➜  Local:   http://localhost:${PORT}
  ➜  Health:  http://localhost:${PORT}/health
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `)
})

export default app

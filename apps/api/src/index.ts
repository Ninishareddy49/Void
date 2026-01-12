import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

// Routes
import healthRouter from './routes/health'
import usersRouter from './routes/users'
import transactionsRouter from './routes/transactions'
import alertsRouter from './routes/alerts'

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

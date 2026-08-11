import './config'
import path from 'path'
import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth'
import contentRoutes from './routes/content'
import adminRoutes from './routes/admin'
import uploadRoutes from './routes/upload'
import { cosConfigured } from './services/cos'
import { smsConfigured } from './services/sms'

const app = express(); const port = Number(process.env.PORT || 3000)
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim())

app.disable('x-powered-by')
app.use(cors({ origin: (origin, callback) => !origin || allowedOrigins.includes(origin) ? callback(null, true) : callback(new Error('Origin not allowed')), methods: ['GET', 'POST', 'PUT', 'DELETE'], allowedHeaders: ['Content-Type', 'Authorization'] }))
app.use(express.json({ limit: '1mb' }))
app.use('/api', (_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next() })

app.use('/api/auth', authRoutes)
app.use('/api/content', contentRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/admin/upload', uploadRoutes)
app.get('/health', (_req, res) => res.json({ status: 'UP', sms: smsConfigured() || process.env.SMS_DEV_MODE === 'true', cos: cosConfigured(), timestamp: new Date().toISOString() }))

const frontendDist = path.resolve(__dirname, '../../frontend/dist')
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(frontendDist))
  app.get('*', (_req, res) => res.sendFile(path.join(frontendDist, 'index.html')))
}

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Unhandled]', error); res.status(500).json({ error: '服务器内部错误' })
})

app.listen(port, () => {
  console.log(`Robin Coach backend: http://localhost:${port}`)
  console.log(`Tencent SMS: ${smsConfigured() ? 'configured' : process.env.SMS_DEV_MODE === 'true' ? 'development mode' : 'not configured'}`)
  console.log(`Tencent COS: ${cosConfigured() ? 'configured' : 'not configured'}`)
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('replace-with')) console.warn('JWT_SECRET is using an unsafe development value')
})

import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import routes from './routes/index.js'
import { errorMiddleware } from './middlewares/error.middleware.js'

const app = express()

app.use(helmet())
app.use(express.json({ limit: '1mb' }))
app.use(
  rateLimit({
    windowMs: 60_000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  }),
)

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/v1', routes)

app.use(errorMiddleware)

export default app

import path from 'path'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { env } from './config/env'
import { requireAuth } from './middlewares/auth'
import { errorMiddleware } from './middlewares/error'
import { authRouter } from './routes/auth.routes'
import { adminArticleRouter, publicArticleRouter } from './routes/article.routes'
import { adminSettingsRouter, publicSettingsRouter } from './routes/settings.routes'
import { uploadRouter } from './routes/upload.routes'
import { statsRouter } from './routes/stats.routes'

export const app = express()

app.use(cors({ origin: env.corsOrigin, credentials: true }))
app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')))

app.use('/api/auth', authRouter)
app.use('/api/articles', publicArticleRouter)
app.use('/api/settings', publicSettingsRouter)

app.use('/api/admin/articles', requireAuth, adminArticleRouter)
app.use('/api/admin/settings', requireAuth, adminSettingsRouter)
app.use('/api/admin/uploads', requireAuth, uploadRouter)
app.use('/api/admin/stats', requireAuth, statsRouter)

app.use(errorMiddleware)

import 'dotenv/config'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { existsSync } from 'node:fs'
import path from 'node:path'
import express from 'express'
import type { RequestHandler } from 'express'
import session from 'express-session'
import connectPgSimple from 'connect-pg-simple'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { Pool } from 'pg'
import { z } from 'zod'

const databaseUrl = process.env.DATABASE_URL?.trim()
const useSsl = Boolean(databaseUrl) && (
  process.env.DATABASE_SSL === 'true'
  || /sslmode=require|neon\.tech|supabase\.co|render\.com|aivencloud\.com/i.test(databaseUrl ?? '')
)

const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    })
  : null

let schemaReady: Promise<void> | null = null

function ensureSchema() {
  if (!pool) return Promise.resolve()
  if (!schemaReady) {
    schemaReady = pool.query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(254) NOT NULL,
        message TEXT NOT NULL CHECK (char_length(message) BETWEEN 10 AND 5000),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx
        ON contact_messages (created_at DESC);
    `).then(() => undefined).catch((error) => {
      schemaReady = null
      throw error
    })
  }
  return schemaReady
}

const app = express()
const PgSessionStore = connectPgSimple(session)
const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)
const sessionSecret = process.env.SESSION_SECRET ?? randomBytes(32).toString('hex')
const secureCookie = process.env.COOKIE_SECURE === 'true' || Boolean(process.env.VERCEL)

declare module 'express-session' {
  interface SessionData {
    isAdmin?: boolean
  }
}

app.disable('x-powered-by')
if (isProduction) app.set('trust proxy', 1)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'https:'],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
    },
  },
}))
app.use(express.json({ limit: '10kb' }))
app.use(session({
  name: 'portfolio_session',
  ...(pool ? { store: new PgSessionStore({ pool, tableName: 'user_sessions', createTableIfMissing: true }) } : {}),
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: secureCookie,
    maxAge: 8 * 60 * 60 * 1000,
  },
}))

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' },
})

const requireAdmin: RequestHandler = (request, response, next) => {
  if (!request.session.isAdmin) {
    response.status(401).json({ error: 'Authentication required.' })
    return
  }
  next()
}

function credentialsMatch(provided: string, expected: string) {
  const providedHash = createHash('sha256').update(provided).digest()
  const expectedHash = createHash('sha256').update(expected).digest()
  return timingSafeEqual(providedHash, expectedHash)
}

app.get('/api/health', async (_request, response) => {
  if (!pool) {
    response.json({ status: 'ok', database: 'unconfigured' })
    return
  }
  try {
    await pool.query('SELECT 1')
    response.json({ status: 'ok', database: 'connected' })
  } catch {
    response.status(503).json({ status: 'unavailable' })
  }
})

app.get('/api/contact', (_request, response) => {
  response.json({
    status: 'ready',
    endpoint: '/api/contact',
    method: 'POST',
    database: pool ? 'configured' : 'unconfigured',
  })
})

app.post(
  '/api/contact',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many messages. Please try again later.' },
  }),
  async (request, response) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(100),
      email: z.email().max(254),
      message: z.string().trim().min(10).max(5000),
    })
    const result = schema.safeParse(request.body)

    if (!result.success) {
      response.status(400).json({ error: 'Please provide a valid name, email, and message.' })
      return
    }

    if (!pool) {
      response.status(503).json({ error: 'Database is not configured on the server yet.' })
      return
    }

    try {
      await ensureSchema()
      await pool.query(
        'INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3)',
        [result.data.name, result.data.email, result.data.message],
      )
      response.status(201).json({ message: 'Message received.' })
    } catch (error) {
      console.error('Contact message could not be saved:', error)
      response.status(500).json({ error: 'Message could not be saved. Please try again later.' })
    }
  },
)

app.get('/api/admin/session', (request, response) => {
  response.setHeader('Cache-Control', 'no-store')
  response.json({ authenticated: Boolean(request.session.isAdmin) })
})

app.get('/api/admin/login', (_request, response) => {
  response.redirect('/admin')
})

app.post('/api/admin/login', adminLoginLimiter, (request, response, next) => {
  const credentials = z.object({
    username: z.string().min(1).max(100),
    password: z.string().min(1).max(200),
  }).safeParse(request.body)
  const expectedUsername = process.env.ADMIN_USERNAME
  const expectedPassword = process.env.ADMIN_PASSWORD

  if (!expectedUsername || !expectedPassword) {
    response.status(503).json({ error: 'Admin login is not configured on the server.' })
    return
  }

  if (!credentials.success
    || !credentialsMatch(credentials.data.username, expectedUsername)
    || !credentialsMatch(credentials.data.password, expectedPassword)) {
    response.status(401).json({ error: 'Incorrect username or password.' })
    return
  }

  request.session.regenerate((error) => {
    if (error) {
      next(error)
      return
    }
    request.session.isAdmin = true
    request.session.save((saveError) => {
      if (saveError) {
        next(saveError)
        return
      }
      response.json({ authenticated: true })
    })
  })
})

app.post('/api/admin/logout', requireAdmin, (request, response, next) => {
  request.session.destroy((error) => {
    if (error) {
      next(error)
      return
    }
    response.clearCookie('portfolio_session', {
      httpOnly: true,
      sameSite: 'lax',
      secure: secureCookie,
      path: '/',
    })
    response.status(204).end()
  })
})

app.get('/api/admin/messages', requireAdmin, async (_request, response) => {
  if (!pool) {
    response.status(503).json({ error: 'Database is not configured on the server yet.' })
    return
  }
  try {
    await ensureSchema()
    const result = await pool.query(
      'SELECT id, name, email, message, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 200',
    )
    response.setHeader('Cache-Control', 'no-store')
    response.json({ messages: result.rows })
  } catch (error) {
    console.error('Contact messages could not be loaded:', error)
    response.status(500).json({ error: 'Messages could not be loaded.' })
  }
})

if (!process.env.VERCEL) {
  const distDir = path.resolve(process.cwd(), 'dist')
  if (existsSync(path.join(distDir, 'index.html'))) {
    app.use(express.static(distDir))
    app.get(/^(?!\/api\/).*/, (_request, response) => {
      response.sendFile(path.join(distDir, 'index.html'))
    })
  }
}

if (pool) {
  void ensureSchema().catch((error) => {
    console.error('Database schema initialization deferred:', error)
  })
} else {
  console.warn('DATABASE_URL is not set; serving without PostgreSQL persistence.')
}

export default app

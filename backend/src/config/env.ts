import path from 'path'

export const env = {
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  isProd: process.env.NODE_ENV === 'production',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || (process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== 'false'),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  dataDir: path.resolve(process.cwd(), 'data'),
  uploadsDir: path.resolve(process.cwd(), 'uploads'),
}

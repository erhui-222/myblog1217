import { verify } from 'jsonwebtoken'
import type { RequestHandler } from 'express'
import { env } from '../config/env'
import { fail } from '../utils/response'

export interface AdminPayload {
  id: number
  username: string
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      admin?: AdminPayload
    }
  }
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = (req.cookies as Record<string, string> | undefined)?.token
  if (!token) {
    fail(res, 401, '请先登录')
    return
  }
  try {
    const payload = verify(token, env.jwtSecret) as AdminPayload
    req.admin = { id: Number(payload.id), username: payload.username }
    next()
  } catch {
    fail(res, 401, '登录已失效，请重新登录')
  }
}

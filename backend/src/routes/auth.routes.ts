import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { sign } from 'jsonwebtoken'
import { env } from '../config/env'
import { requireAuth } from '../middlewares/auth'
import { prisma } from '../prisma/client'
import { AppError, asyncHandler, ok } from '../utils/response'

export const authRouter = Router()

function setTokenCookie(res: import('express').Response, token: string): void {
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  })
}

authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { username, password } = (req.body || {}) as { username?: string; password?: string }
    if (!username?.trim() || !password) throw new AppError(400, '账号和密码不能为空')
    const admin = await prisma.admin.findUnique({ where: { username: username.trim() } })
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      throw new AppError(401, '账号或密码错误')
    }
    const token = sign({ id: admin.id, username: admin.username }, env.jwtSecret, { expiresIn: '7d' })
    setTokenCookie(res, token)
    ok(res, { id: admin.id, username: admin.username }, '登录成功')
  }),
)

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('token', { path: '/' })
  ok(res, null, '已退出登录')
})

authRouter.get('/me', requireAuth, (req, res) => {
  ok(res, req.admin)
})

authRouter.put(
  '/password',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = (req.body || {}) as {
      oldPassword?: string
      newPassword?: string
    }
    if (!oldPassword || !newPassword) throw new AppError(400, '请填写原密码和新密码')
    if (newPassword.length < 6) throw new AppError(400, '新密码至少 6 位')
    const admin = await prisma.admin.findUnique({ where: { id: req.admin!.id } })
    if (!admin || !(await bcrypt.compare(oldPassword, admin.passwordHash))) {
      throw new AppError(400, '原密码不正确')
    }
    const passwordHash = await bcrypt.hash(newPassword, 10)
    await prisma.admin.update({ where: { id: admin.id }, data: { passwordHash } })
    ok(res, null, '密码修改成功')
  }),
)

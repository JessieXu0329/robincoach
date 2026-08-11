import type { NextFunction, Response } from 'express'
import jwt from 'jsonwebtoken'
import type { AuthRequest, TokenPayload } from '../types'

function jwtSecret() { return process.env.JWT_SECRET || 'development-only-robin-coach-secret-change-me' }

export function signToken(payload: TokenPayload) {
  return jwt.sign(payload, jwtSecret(), { expiresIn: '7d' })
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : ''
  if (!token) return res.status(401).json({ error: '请先登录' })
  try { req.user = jwt.verify(token, jwtSecret()) as TokenPayload; next() }
  catch { return res.status(401).json({ error: '登录状态已失效，请重新登录' }) }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: '需要管理员权限' })
  next()
}


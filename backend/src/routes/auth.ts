import { Router, type Request, type Response } from 'express'
import crypto from 'crypto'
import { requireAuth, signToken } from '../middleware/auth'
import { sendSmsCode } from '../services/sms'
import type { AuthRequest } from '../types'

const router = Router()
const codes = new Map<string, { hash: string; expiresAt: number; attempts: number }>()
const sends = new Map<string, number[]>()

function hashCode(phone: string, code: string) {
  return crypto.createHash('sha256').update(`${phone}:${code}:${process.env.SMS_CODE_PEPPER || process.env.JWT_SECRET || 'dev-pepper'}`).digest('hex')
}

router.post('/sms/send', async (req: Request, res: Response) => {
  const phone = String(req.body?.phone || '').trim()
  if (!/^1[3-9]\d{9}$/.test(phone)) return res.status(400).json({ error: '请输入正确的 11 位手机号码' })
  const now = Date.now(); const history = (sends.get(phone) || []).filter((time) => time > now - 60 * 60 * 1000)
  if (history[0] && history.at(-1)! > now - 60 * 1000) return res.status(429).json({ error: '验证码发送过于频繁，请一分钟后再试' })
  if (history.length >= 10) return res.status(429).json({ error: '本小时验证码发送次数已达上限' })

  const code = String(crypto.randomInt(100000, 1000000))
  const expiresMinutes = Math.max(1, Number(process.env.TENCENT_SMS_CODE_EXPIRES_MINUTES || 2))
  try {
    await sendSmsCode(phone, code, expiresMinutes)
    codes.set(phone, { hash: hashCode(phone, code), expiresAt: now + expiresMinutes * 60 * 1000, attempts: 0 })
    sends.set(phone, [...history, now])
    return res.json({ message: '验证码已发送' })
  } catch (error) {
    console.error('[SMS]', error)
    return res.status(502).json({ error: error instanceof Error ? error.message : '短信发送失败' })
  }
})

router.post('/sms/verify', (req: Request, res: Response) => {
  const phone = String(req.body?.phone || '').trim(); const code = String(req.body?.code || '').trim()
  if (!/^1[3-9]\d{9}$/.test(phone) || !/^\d{6}$/.test(code)) return res.status(400).json({ error: '手机号或验证码格式不正确' })
  const record = codes.get(phone)
  if (!record || record.expiresAt < Date.now()) { codes.delete(phone); return res.status(400).json({ error: '验证码错误或已过期' }) }
  if (record.attempts >= 5) { codes.delete(phone); return res.status(429).json({ error: '验证失败次数过多，请重新获取验证码' }) }
  const received = Buffer.from(hashCode(phone, code), 'hex'); const expected = Buffer.from(record.hash, 'hex')
  if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) { record.attempts++; return res.status(400).json({ error: '验证码错误或已过期' }) }
  codes.delete(phone)
  const user = { id: crypto.createHash('sha256').update(phone).digest('hex').slice(0, 24), phone, role: 'user' as const }
  return res.json({ token: signToken({ sub: user.id, role: user.role, phone }), user })
})

router.post('/admin/login', (req: Request, res: Response) => {
  const configuredUsername = process.env.ADMIN_USERNAME; const configuredPassword = process.env.ADMIN_PASSWORD
  if (!configuredUsername || !configuredPassword) return res.status(503).json({ error: '管理员账号尚未在服务端配置' })
  const username = String(req.body?.username || ''); const password = String(req.body?.password || '')
  const userMatch = crypto.timingSafeEqual(Buffer.from(crypto.createHash('sha256').update(username).digest()), Buffer.from(crypto.createHash('sha256').update(configuredUsername).digest()))
  const passMatch = crypto.timingSafeEqual(Buffer.from(crypto.createHash('sha256').update(password).digest()), Buffer.from(crypto.createHash('sha256').update(configuredPassword).digest()))
  if (!userMatch || !passMatch) return res.status(401).json({ error: '管理员账号或密码错误' })
  const user = { id: 'admin', username, role: 'admin' as const }
  return res.json({ token: signToken({ sub: user.id, role: user.role, username }), user })
})

router.get('/me', requireAuth, (req: AuthRequest, res: Response) => {
  const user = req.user!
  return res.json({ id: user.sub, phone: user.phone, username: user.username, role: user.role })
})

export default router


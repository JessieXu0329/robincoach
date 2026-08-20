import COS from 'cos-nodejs-sdk-v5'
import path from 'path'
import { randomUUID } from 'crypto'

export function cosConfigured() { return Boolean((process.env.COS_SECRET_ID || process.env.TENCENT_SMS_SECRET_ID) && (process.env.COS_SECRET_KEY || process.env.TENCENT_SMS_SECRET_KEY) && process.env.COS_BUCKET && process.env.COS_REGION) }

export async function uploadToCos(buffer: Buffer, originalName: string, mimeType: string, kind: 'images' | 'videos' | 'ebooks'): Promise<string> {
  if (!cosConfigured()) throw new Error('腾讯云 COS 尚未配置，请填写 COS_BUCKET、COS_REGION 和访问密钥')
  const cos = new COS({
    SecretId: process.env.COS_SECRET_ID || process.env.TENCENT_SMS_SECRET_ID,
    SecretKey: process.env.COS_SECRET_KEY || process.env.TENCENT_SMS_SECRET_KEY,
  })
  const extension = path.extname(originalName).toLowerCase().replace(/[^.a-z0-9]/g, '')
  const key = `robin-coach/${kind}/${new Date().toISOString().slice(0, 10)}/${randomUUID()}${extension}`
  const data = await new Promise<any>((resolve, reject) => {
    cos.putObject({ Bucket: process.env.COS_BUCKET!, Region: process.env.COS_REGION!, Key: key, Body: buffer, ContentType: mimeType }, (error, result) => error ? reject(error) : resolve(result))
  })
  const customBase = process.env.COS_PUBLIC_BASE_URL?.replace(/\/$/, '')
  if (customBase) return `${customBase}/${key}`
  const location = data.Location || `${process.env.COS_BUCKET}.cos.${process.env.COS_REGION}.myqcloud.com/${key}`
  return location.startsWith('http') ? location : `https://${location}`
}

export async function downloadFromCos(objectUrl: string): Promise<Buffer> {
  if (!cosConfigured()) throw new Error('COS 未配置')
  const parsed = new URL(objectUrl)
  if (parsed.protocol !== 'https:') throw new Error('电子书地址不安全')
  const expectedHost = `${process.env.COS_BUCKET}.cos.${process.env.COS_REGION}.myqcloud.com`
  const customHost = process.env.COS_PUBLIC_BASE_URL ? new URL(process.env.COS_PUBLIC_BASE_URL).hostname : ''
  if (parsed.hostname !== expectedHost && (!customHost || parsed.hostname !== customHost)) throw new Error('电子书地址不是当前 COS 存储对象')
  const key = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''))
  if (!key || key.includes('..')) throw new Error('电子书对象键无效')
  const cos = new COS({
    SecretId: process.env.COS_SECRET_ID || process.env.TENCENT_SMS_SECRET_ID,
    SecretKey: process.env.COS_SECRET_KEY || process.env.TENCENT_SMS_SECRET_KEY,
  })
  const data = await new Promise<any>((resolve, reject) => {
    cos.getObject({ Bucket: process.env.COS_BUCKET!, Region: process.env.COS_REGION!, Key: key }, (error, result) => error ? reject(error) : resolve(result))
  })
  if (!Buffer.isBuffer(data.Body)) throw new Error('电子书内容格式无效')
  return data.Body
}

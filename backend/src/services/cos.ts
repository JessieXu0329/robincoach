import COS from 'cos-nodejs-sdk-v5'
import path from 'path'
import { randomUUID } from 'crypto'

export function cosConfigured() { return Boolean((process.env.COS_SECRET_ID || process.env.TENCENT_SMS_SECRET_ID) && (process.env.COS_SECRET_KEY || process.env.TENCENT_SMS_SECRET_KEY) && process.env.COS_BUCKET && process.env.COS_REGION) }

export async function uploadToCos(buffer: Buffer, originalName: string, mimeType: string, kind: 'images' | 'videos'): Promise<string> {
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


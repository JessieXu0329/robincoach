import crypto from 'crypto'
import https from 'https'

export function smsConfigured() {
  return Boolean(process.env.TENCENT_SMS_SECRET_ID && process.env.TENCENT_SMS_SECRET_KEY && process.env.TENCENT_SMS_SDK_APP_ID && process.env.TENCENT_SMS_SIGN_NAME && process.env.TENCENT_SMS_TEMPLATE_ID)
}

export async function sendSmsCode(phone: string, code: string, expiresMinutes: number): Promise<void> {
  if (process.env.SMS_DEV_MODE === 'true' && process.env.NODE_ENV !== 'production') {
    console.log(`[SMS DEV] ${phone} 的验证码：${code}（${expiresMinutes} 分钟内有效）`)
    return
  }
  if (!smsConfigured()) throw new Error('腾讯云短信尚未配置')

  const secretId = process.env.TENCENT_SMS_SECRET_ID!
  const secretKey = process.env.TENCENT_SMS_SECRET_KEY!
  const host = 'sms.tencentcloudapi.com'; const service = 'sms'; const action = 'SendSms'
  const timestamp = Math.floor(Date.now() / 1000)
  const date = new Date(timestamp * 1000).toISOString().slice(0, 10)
  const payload = JSON.stringify({
    PhoneNumberSet: [`+86${phone}`],
    SmsSdkAppId: process.env.TENCENT_SMS_SDK_APP_ID,
    SignName: process.env.TENCENT_SMS_SIGN_NAME,
    TemplateId: process.env.TENCENT_SMS_TEMPLATE_ID,
    TemplateParamSet: [code, String(expiresMinutes)],
  })
  const canonicalHeaders = `content-type:application/json; charset=utf-8\nhost:${host}\nx-tc-action:${action.toLowerCase()}\n`
  const signedHeaders = 'content-type;host;x-tc-action'
  const payloadHash = crypto.createHash('sha256').update(payload).digest('hex')
  const canonicalRequest = `POST\n/\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`
  const scope = `${date}/${service}/tc3_request`
  const stringToSign = `TC3-HMAC-SHA256\n${timestamp}\n${scope}\n${crypto.createHash('sha256').update(canonicalRequest).digest('hex')}`
  const kDate = crypto.createHmac('sha256', `TC3${secretKey}`).update(date).digest()
  const kService = crypto.createHmac('sha256', kDate).update(service).digest()
  const kSigning = crypto.createHmac('sha256', kService).update('tc3_request').digest()
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex')
  const authorization = `TC3-HMAC-SHA256 Credential=${secretId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`

  await new Promise<void>((resolve, reject) => {
    const request = https.request({
      hostname: host, path: '/', method: 'POST', timeout: 10000,
      headers: {
        'Content-Type': 'application/json; charset=utf-8', Host: host, Authorization: authorization,
        'X-TC-Action': action, 'X-TC-Region': process.env.TENCENT_SMS_REGION || 'ap-guangzhou',
        'X-TC-Timestamp': String(timestamp), 'X-TC-Version': '2021-01-11',
      },
    }, (response) => {
      let data = ''; response.setEncoding('utf8'); response.on('data', (chunk) => data += chunk)
      response.on('end', () => {
        try {
          const result = JSON.parse(data); const status = result.Response?.SendStatusSet?.[0]
          if (status?.Code === 'Ok') resolve()
          else reject(new Error(result.Response?.Error?.Message || status?.Message || '腾讯云短信发送失败'))
        } catch { reject(new Error('腾讯云短信响应解析失败')) }
      })
    })
    request.on('timeout', () => request.destroy(new Error('腾讯云短信请求超时')))
    request.on('error', reject); request.write(payload); request.end()
  })
}


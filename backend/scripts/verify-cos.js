const path = require('path')
const fs = require('fs')
const dotenv = require('dotenv')
const COS = require('cos-nodejs-sdk-v5')

dotenv.config({ path: path.resolve(__dirname, '../.env') })
const referenceEnv = process.env.REFERENCE_ENV_PATH || 'D:/ai-academy/backend/.env'
if (!process.env.TENCENT_SMS_SECRET_ID && fs.existsSync(referenceEnv)) {
  dotenv.config({ path: referenceEnv, override: false })
}

const Bucket = process.env.COS_BUCKET
const Region = process.env.COS_REGION
const SecretId = process.env.COS_SECRET_ID || process.env.TENCENT_SMS_SECRET_ID
const SecretKey = process.env.COS_SECRET_KEY || process.env.TENCENT_SMS_SECRET_KEY

if (!Bucket || !Region || !SecretId || !SecretKey) {
  console.error('COS 配置不完整。')
  process.exit(1)
}

const cos = new COS({ SecretId, SecretKey })
const Key = `robin-coach/diagnostics/cos-check-${Date.now()}.txt`
const call = (method, params) => new Promise((resolve, reject) => {
  cos[method](params, (error, data) => error ? reject(error) : resolve(data))
})

async function verify() {
  let uploaded = false
  try {
    await call('putObject', { Bucket, Region, Key, Body: Buffer.from('Robin Coach COS verification'), ContentType: 'text/plain; charset=utf-8' })
    uploaded = true
    const head = await call('headObject', { Bucket, Region, Key })
    console.log(JSON.stringify({ ok: true, bucket: Bucket, region: Region, statusCode: head.statusCode || 200, cleanup: 'pending' }, null, 2))
  } finally {
    if (uploaded) {
      await call('deleteObject', { Bucket, Region, Key })
      console.log('临时验证对象已删除。')
    }
  }
}

verify().catch((error) => {
  console.error(JSON.stringify({ ok: false, code: error.code, statusCode: error.statusCode, message: error.message }, null, 2))
  process.exit(1)
})

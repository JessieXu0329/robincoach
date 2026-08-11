const path = require('path')
const fs = require('fs')
const dotenv = require('dotenv')
const COS = require('cos-nodejs-sdk-v5')

dotenv.config({ path: path.resolve(__dirname, '../.env') })
const referenceEnv = process.env.REFERENCE_ENV_PATH || 'D:/ai-academy/backend/.env'
if (!process.env.TENCENT_SMS_SECRET_ID && fs.existsSync(referenceEnv)) {
  dotenv.config({ path: referenceEnv, override: false })
}

const SecretId = process.env.COS_SECRET_ID || process.env.TENCENT_SMS_SECRET_ID
const SecretKey = process.env.COS_SECRET_KEY || process.env.TENCENT_SMS_SECRET_KEY

if (!SecretId || !SecretKey) {
  console.error('未找到可用的腾讯云访问密钥。')
  process.exit(1)
}

const cos = new COS({ SecretId, SecretKey })
cos.getService({}, (error, data) => {
  if (error) {
    console.error(JSON.stringify({ code: error.code, statusCode: error.statusCode, message: error.message }, null, 2))
    process.exit(1)
  }
  const buckets = (data.Buckets || []).map((bucket) => ({
    name: bucket.Name,
    region: bucket.Location,
    createdAt: bucket.CreationDate,
  }))
  console.log(JSON.stringify(buckets, null, 2))
})

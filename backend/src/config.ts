import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

dotenv.config()

// Local development may reuse the Tencent Cloud settings from the reference
// project named by the product owner. Production never reads this fallback.
if (process.env.NODE_ENV !== 'production' && !process.env.TENCENT_SMS_SECRET_ID) {
  const referenceEnv = process.env.REFERENCE_ENV_PATH || 'D:/ai-academy/backend/.env'
  const resolved = path.resolve(referenceEnv)
  if (fs.existsSync(resolved)) dotenv.config({ path: resolved, override: false })
}


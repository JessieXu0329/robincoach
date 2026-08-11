import { Router, type RequestHandler, type Response } from 'express'
import multer from 'multer'
import { requireAdmin, requireAuth } from '../middleware/auth'
import { uploadToCos } from '../services/cos'
import type { AuthRequest } from '../types'

const router = Router(); const storage = multer.memoryStorage()
const imageUpload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (_req, file, callback) => {
  if (!file.mimetype.startsWith('image/')) return callback(new Error('仅支持图片文件'))
  callback(null, true)
} }).single('image')
const videoUpload = multer({ storage, limits: { fileSize: 300 * 1024 * 1024 }, fileFilter: (_req, file, callback) => {
  if (!file.mimetype.startsWith('video/')) return callback(new Error('仅支持视频文件'))
  callback(null, true)
} }).single('video')

function handler(upload: RequestHandler, kind: 'images' | 'videos') {
  return (req: AuthRequest, res: Response) => upload(req, res, async (error: any) => {
    if (error) return res.status(400).json({ error: error.code === 'LIMIT_FILE_SIZE' ? '文件大小超过限制' : error.message || '上传失败' })
    if (!req.file) return res.status(400).json({ error: '请选择要上传的文件' })
    try { return res.json({ url: await uploadToCos(req.file.buffer, req.file.originalname, req.file.mimetype, kind) }) }
    catch (uploadError) { console.error('[COS Upload]', uploadError); return res.status(502).json({ error: uploadError instanceof Error ? uploadError.message : '上传至腾讯云 COS 失败' }) }
  })
}

router.post('/image', requireAuth, requireAdmin, handler(imageUpload, 'images'))
router.post('/video', requireAuth, requireAdmin, handler(videoUpload, 'videos'))
export default router

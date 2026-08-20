import { Router, type Request, type Response } from 'express'
import { contentStore } from '../services/contentStore'
import { requireAdmin, requireAuth } from '../middleware/auth'
import { sectionKeys, type SectionKey } from '../types'

const router = Router()
router.use(requireAuth, requireAdmin)

function optionalText(value: unknown, max: number) {
  if (value === undefined || value === null || value === '') return undefined
  if (typeof value !== 'string') throw new Error('字段格式不正确')
  const text = value.trim(); if (text.length > max) throw new Error(`内容不能超过 ${max} 个字符`)
  return text || undefined
}

function optionalUrl(value: unknown) {
  const text = optionalText(value, 2048); if (!text) return undefined
  let url: URL
  try { url = new URL(text) } catch { throw new Error('媒体地址格式不正确') }
  if (!['https:', 'http:'].includes(url.protocol)) throw new Error('媒体地址仅支持 HTTP 或 HTTPS')
  return text
}

function parsePayload(body: Record<string, unknown>, partial = false) {
  const section = body.section as SectionKey
  if (!partial || body.section !== undefined) {
    if (!sectionKeys.includes(section)) throw new Error('请选择正确的内容板块')
  }
  let title: string | undefined
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) throw new Error('标题为必填项')
    title = body.title.trim(); if (title.length > 80) throw new Error('标题不能超过 80 个字符')
  }
  return {
    ...(section ? { section } : {}), ...(title ? { title } : {}),
    description: optionalText(body.description, 5000), imageUrl: optionalUrl(body.imageUrl), videoUrl: optionalUrl(body.videoUrl), ebookUrl: optionalUrl(body.ebookUrl),
    ...(body.ebookType === 'md' || body.ebookType === 'pdf' ? { ebookType: body.ebookType as 'md' | 'pdf' } : {}),
  }
}

router.post('/content', async (req: Request, res: Response) => {
  try { return res.status(201).json(await contentStore.create(parsePayload(req.body) as any)) }
  catch (error) { return res.status(400).json({ error: error instanceof Error ? error.message : '保存失败' }) }
})

router.put('/content/:id', async (req: Request, res: Response) => {
  try {
    const item = await contentStore.update(req.params.id, parsePayload(req.body, true))
    return item ? res.json(item) : res.status(404).json({ error: '内容不存在' })
  } catch (error) { return res.status(400).json({ error: error instanceof Error ? error.message : '保存失败' }) }
})

router.delete('/content/:id', async (req: Request, res: Response) => {
  try { return (await contentStore.remove(req.params.id)) ? res.status(204).send() : res.status(404).json({ error: '内容不存在' }) }
  catch (error) { console.error('[Content Delete]', error); return res.status(500).json({ error: '删除失败' }) }
})

export default router

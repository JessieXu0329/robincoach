import { Router, type Request, type Response } from 'express'
import { contentStore } from '../services/contentStore'
import { sectionKeys, type SectionKey } from '../types'
import { downloadFromCos } from '../services/cos'

const router = Router()
const MAX_EBOOK_BYTES = 20 * 1024 * 1024

router.get('/', async (req: Request, res: Response) => {
  const section = req.query.section ? String(req.query.section) : undefined
  if (section && !sectionKeys.includes(section as SectionKey)) return res.status(400).json({ error: '未知的内容板块' })
  try { return res.json(await contentStore.list(section as SectionKey | undefined)) }
  catch (error) { console.error('[Content List]', error); return res.status(500).json({ error: '内容加载失败' }) }
})

router.get('/:id/ebook', async (req: Request, res: Response) => {
  try {
    const item = await contentStore.get(req.params.id)
    if (!item || item.section !== 'books' || !item.ebookUrl) return res.status(404).json({ error: '这本书暂未提供电子书' })
    const buffer = await downloadFromCos(item.ebookUrl)
    if (buffer.length > MAX_EBOOK_BYTES) return res.status(413).json({ error: '电子书文件过大' })
    if (item.ebookType === 'pdf' || item.ebookUrl.toLowerCase().includes('.pdf')) {
      res.setHeader('Content-Type', 'application/pdf')
      return res.send(buffer)
    }
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
    return res.send(buffer.toString('utf8'))
  } catch (error) {
    console.error('[Ebook Fetch]', error)
    return res.status(502).json({ error: '电子书文件暂时无法读取' })
  }
})

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const item = await contentStore.get(req.params.id)
    return item ? res.json(item) : res.status(404).json({ error: '没有找到这条内容' })
  } catch (error) { console.error('[Content Get]', error); return res.status(500).json({ error: '内容加载失败' }) }
})

export default router

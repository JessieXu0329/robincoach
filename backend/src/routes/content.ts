import { Router, type Request, type Response } from 'express'
import { contentStore } from '../services/contentStore'
import { sectionKeys, type SectionKey } from '../types'

const router = Router()

router.get('/', async (req: Request, res: Response) => {
  const section = req.query.section ? String(req.query.section) : undefined
  if (section && !sectionKeys.includes(section as SectionKey)) return res.status(400).json({ error: '未知的内容板块' })
  try { return res.json(await contentStore.list(section as SectionKey | undefined)) }
  catch (error) { console.error('[Content List]', error); return res.status(500).json({ error: '内容加载失败' }) }
})

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const item = await contentStore.get(req.params.id)
    return item ? res.json(item) : res.status(404).json({ error: '没有找到这条内容' })
  } catch (error) { console.error('[Content Get]', error); return res.status(500).json({ error: '内容加载失败' }) }
})

export default router


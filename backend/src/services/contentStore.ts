import { promises as fs } from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'
import { createSeedItems } from '../data/seed'
import type { ContentItem, SectionKey } from '../types'

const dataDirectory = path.resolve(__dirname, '../../data')
const dataFile = path.join(dataDirectory, 'content.json')
let writeQueue: Promise<void> = Promise.resolve()

async function ensureStore() {
  await fs.mkdir(dataDirectory, { recursive: true })
  try { await fs.access(dataFile) }
  catch { await fs.writeFile(dataFile, JSON.stringify(createSeedItems(), null, 2), 'utf8') }
}

async function readAll(): Promise<ContentItem[]> {
  await ensureStore()
  const raw = await fs.readFile(dataFile, 'utf8')
  const parsed = JSON.parse(raw)
  return Array.isArray(parsed) ? parsed : []
}

async function writeAll(items: ContentItem[]) {
  writeQueue = writeQueue.then(async () => {
    await ensureStore()
    const tempFile = `${dataFile}.tmp`
    await fs.writeFile(tempFile, JSON.stringify(items, null, 2), 'utf8')
    await fs.rename(tempFile, dataFile)
  })
  await writeQueue
}

export const contentStore = {
  async list(section?: SectionKey) {
    const items = await readAll()
    return items.filter((item) => !section || item.section === section).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async get(id: string) { return (await readAll()).find((item) => item.id === id) },
  async create(input: Omit<ContentItem, 'id' | 'createdAt' | 'updatedAt'>) {
    const items = await readAll(); const now = new Date().toISOString()
    const item: ContentItem = { ...input, id: randomUUID(), createdAt: now, updatedAt: now }
    items.push(item); await writeAll(items); return item
  },
  async update(id: string, input: Partial<Omit<ContentItem, 'id' | 'createdAt' | 'updatedAt'>>) {
    const items = await readAll(); const index = items.findIndex((item) => item.id === id)
    if (index < 0) return undefined
    items[index] = { ...items[index], ...input, updatedAt: new Date().toISOString() }
    await writeAll(items); return items[index]
  },
  async remove(id: string) {
    const items = await readAll(); const next = items.filter((item) => item.id !== id)
    if (items.length === next.length) return false
    await writeAll(next); return true
  },
}


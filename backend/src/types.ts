import type { Request } from 'express'

export const sectionKeys = ['books', 'films', 'travel', 'sports', 'writing', 'speech', 'daily'] as const
export type SectionKey = typeof sectionKeys[number]

export interface ContentItem {
  id: string
  section: SectionKey
  title: string
  description?: string
  imageUrl?: string
  videoUrl?: string
  ebookUrl?: string
  ebookType?: 'md' | 'pdf'
  createdAt: string
  updatedAt: string
}

export interface TokenPayload {
  sub: string
  role: 'user' | 'admin'
  phone?: string
  username?: string
}

export interface AuthRequest extends Request {
  user?: TokenPayload
}

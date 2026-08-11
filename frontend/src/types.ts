export type SectionKey = 'books' | 'films' | 'travel' | 'sports' | 'writing' | 'speech' | 'daily'

export interface ContentItem {
  id: string
  section: SectionKey
  title: string
  description?: string
  imageUrl?: string
  videoUrl?: string
  createdAt: string
  updatedAt: string
}

export interface User {
  id: string
  phone?: string
  username?: string
  role: 'user' | 'admin'
}

export interface SectionMeta {
  key: SectionKey
  path: string
  name: string
  eyebrow: string
  intro: string
  cardClass: string
  icon: string
}


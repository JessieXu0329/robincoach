import axios from 'axios'
import type { ContentItem, SectionKey, User } from '@/types'

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || '', timeout: 20000 })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('robin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const contentApi = {
  list: (section: SectionKey) => api.get<ContentItem[]>('/api/content', { params: { section } }),
  get: (id: string) => api.get<ContentItem>(`/api/content/${id}`),
  getEbook: (id: string) => api.get<ArrayBuffer>(`/api/content/${id}/ebook`, { responseType: 'arraybuffer', timeout: 30000 }),
  create: (payload: Partial<ContentItem>) => api.post<ContentItem>('/api/admin/content', payload),
  update: (id: string, payload: Partial<ContentItem>) => api.put<ContentItem>(`/api/admin/content/${id}`, payload),
  remove: (id: string) => api.delete(`/api/admin/content/${id}`),
}

export const authApi = {
  sendCode: (phone: string) => api.post('/api/auth/sms/send', { phone }),
  verifyCode: (phone: string, code: string) => api.post<{ token: string; user: User }>('/api/auth/sms/verify', { phone, code }),
  adminLogin: (username: string, password: string) => api.post<{ token: string; user: User }>('/api/auth/admin/login', { username, password }),
  me: () => api.get<User>('/api/auth/me'),
}

export const uploadApi = {
  file: (kind: 'image' | 'video' | 'ebook', file: File, onProgress?: (value: number) => void) => {
    const body = new FormData()
    body.append(kind, file)
    return api.post<{ url: string }>(`/api/admin/upload/${kind}`, body, {
      timeout: 0,
      onUploadProgress: (event) => {
        if (event.total && onProgress) onProgress(Math.round((event.loaded / event.total) * 100))
      },
    })
  },
}

export function readableError(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) return error.response?.data?.error || fallback
  return fallback
}

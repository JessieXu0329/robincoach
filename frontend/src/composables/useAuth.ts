import { computed, reactive } from 'vue'
import { authApi } from '@/api'
import type { User } from '@/types'

const state = reactive<{ user: User | null; ready: boolean; loginOpen: boolean }>({ user: null, ready: false, loginOpen: false })

async function initialize() {
  if (state.ready) return
  const token = localStorage.getItem('robin_token')
  if (token) {
    try { state.user = (await authApi.me()).data } catch { localStorage.removeItem('robin_token') }
  }
  state.ready = true
}

function setSession(token: string, user: User) {
  localStorage.setItem('robin_token', token)
  state.user = user
  state.loginOpen = false
}

function logout() {
  localStorage.removeItem('robin_token')
  state.user = null
}

export function useAuth() {
  return {
    state,
    isAdmin: computed(() => state.user?.role === 'admin'),
    initialize,
    setSession,
    logout,
  }
}


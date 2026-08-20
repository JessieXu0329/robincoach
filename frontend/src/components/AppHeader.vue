<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'
import { sections } from '@/config/sections'
import { useAuth } from '@/composables/useAuth'

const { state, logout } = useAuth()
const route = useRoute()
const navItems = computed(() => [
  { id: 'top', label: '首页' },
  ...sections.map((section) => ({ id: section.key, label: section.navName })),
])

function isActive(id: string) {
  if (route.path !== '/') return false
  return route.hash === `#${id}` || (id === 'top' && !route.hash)
}
</script>

<template>
  <header class="topbar">
    <RouterLink to="/#top" class="top-brand" aria-label="Robin教练首页">
      <span class="brand-mark"><span>R</span><i /></span>
      <span class="brand-copy"><strong>Robin教练</strong><small>七度赋能</small></span>
    </RouterLink>
    <nav class="top-nav" aria-label="主导航">
      <RouterLink
        v-for="item in navItems"
        :key="item.id"
        :to="{ path: '/', hash: `#${item.id}` }"
        :class="{ active: isActive(item.id) }"
      >{{ item.label }}</RouterLink>
    </nav>
    <div class="top-account">
      <RouterLink v-if="state.user?.role === 'admin'" to="/admin" class="admin-link">管理后台</RouterLink>
      <div v-if="state.user" class="user-menu">
        <span class="avatar"><AppIcon name="user" :size="18" /></span>
        <span class="user-label">{{ state.user.phone ? `${state.user.phone.slice(0, 3)}****${state.user.phone.slice(-4)}` : state.user.username }}</span>
        <button class="text-button" @click="logout">退出</button>
      </div>
      <button v-else class="login-button" @click="state.loginOpen = true"><AppIcon name="user" :size="18" />登录</button>
    </div>
  </header>
</template>

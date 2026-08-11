<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import { useAuth } from '@/composables/useAuth'

defineEmits<{ menu: [] }>()
const { state, logout } = useAuth()
</script>

<template>
  <header class="topbar">
    <button class="icon-button mobile-menu" aria-label="打开导航" @click="$emit('menu')"><AppIcon name="menu" /></button>
    <div class="topbar-spacer" />
    <RouterLink v-if="state.user?.role === 'admin'" to="/admin" class="admin-link">管理后台</RouterLink>
    <div v-if="state.user" class="user-menu">
      <span class="avatar"><AppIcon name="user" :size="18" /></span>
      <span class="user-label">{{ state.user.phone ? `${state.user.phone.slice(0, 3)}****${state.user.phone.slice(-4)}` : state.user.username }}</span>
      <button class="text-button" @click="logout">退出</button>
    </div>
    <button v-else class="login-button" @click="state.loginOpen = true"><AppIcon name="user" :size="18" />登录</button>
  </header>
</template>


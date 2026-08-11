<script setup lang="ts">
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'
import { sections } from '@/config/sections'

defineProps<{ open: boolean }>()
defineEmits<{ close: [] }>()
const route = useRoute()
</script>

<template>
  <aside class="sidebar" :class="{ open }">
    <div class="brand">
      <div class="brand-mark"><span>R</span><i /></div>
      <div><strong>Robin教练</strong><small>七度赋能</small></div>
    </div>
    <nav class="side-nav" aria-label="主导航">
      <RouterLink to="/" :class="{ active: route.path === '/' }" @click="$emit('close')">
        <AppIcon name="home" /><span>首页</span>
      </RouterLink>
      <RouterLink v-for="section in sections" :key="section.key" :to="section.path" :class="{ active: route.path.startsWith(section.path) }" @click="$emit('close')">
        <AppIcon :name="section.icon" /><span>{{ section.name }}</span>
      </RouterLink>
    </nav>
    <div class="sidebar-note"><span class="leaf-dot" />每一步，都算数</div>
  </aside>
  <button v-if="open" class="sidebar-mask" aria-label="关闭导航" @click="$emit('close')" />
</template>


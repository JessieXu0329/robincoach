<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AppSidebar from '@/components/AppSidebar.vue'
import AppHeader from '@/components/AppHeader.vue'
import LoginModal from '@/components/LoginModal.vue'
import { useAuth } from '@/composables/useAuth'

const sidebarOpen = ref(false)
const { initialize } = useAuth()
onMounted(initialize)
</script>

<template>
  <div class="app-shell">
    <AppSidebar :open="sidebarOpen" @close="sidebarOpen = false" />
    <div class="main-shell">
      <AppHeader @menu="sidebarOpen = true" />
      <main><RouterView /></main>
    </div>
    <LoginModal />
  </div>
</template>


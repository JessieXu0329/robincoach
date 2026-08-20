<script setup lang="ts">
import { onMounted } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import LoginModal from '@/components/LoginModal.vue'
import { useAuth } from '@/composables/useAuth'

const { initialize } = useAuth()
onMounted(initialize)
</script>

<template>
  <div class="app-shell">
    <div class="main-shell">
      <AppHeader />
      <main><RouterView /></main>
    </div>
    <LoginModal />
  </div>
</template>

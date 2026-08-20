<script setup lang="ts">
defineProps<{ name: string; size?: number }>()
</script>

<template>
  <svg class="app-icon" :width="size || 22" :height="size || 22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <template v-if="name === 'home'">
      <path d="m3.5 10.5 8.5-7 8.5 7v9a1 1 0 0 1-1 1h-5v-6h-4v6h-5a1 1 0 0 1-1-1v-9Z" />
    </template>
    <template v-else-if="name === 'book'">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11a2 2 0 0 1 2 2v16a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H15a2 2 0 0 0-2 2v16a2 2 0 0 1 2-2h2.5a2.5 2.5 0 0 1 2.5 2.5v-16Z" />
    </template>
    <template v-else-if="name === 'document'">
      <path d="M6 3h8l4 4v14H6V3Z" /><path d="M14 3v5h5M9 12h6m-6 4h6" />
    </template>
    <template v-else-if="name === 'contents'">
      <path d="M8 6h12M8 12h12M8 18h12" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" />
    </template>
    <template v-else-if="name === 'film'">
      <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 5v14M17 5v14M3 9h4m10 0h4M3 15h4m10 0h4" />
    </template>
    <template v-else-if="name === 'travel'">
      <path d="M4 19 9.5 8l3 6 2-4L20 19H4Z" /><path d="M15.5 5.5a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z" />
    </template>
    <template v-else-if="name === 'sport'">
      <path d="M6 7h2l2 3 2.5-1.5 1.5-3L17 7l-1.5 4L19 14l-1 2-4.5-3-2 7H9l1-7-3-2-2 2-1.5-1.5L6 7Z" /><circle cx="14.8" cy="3.5" r="1.7" />
    </template>
    <template v-else-if="name === 'write'">
      <path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4M4 16l4 4" />
    </template>
    <template v-else-if="name === 'speech'">
      <path d="M12 14a4 4 0 0 0 4-4V7a4 4 0 0 0-8 0v3a4 4 0 0 0 4 4Z" /><path d="M5 10a7 7 0 0 0 14 0M12 17v4M9 21h6" />
    </template>
    <template v-else-if="name === 'research'">
      <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M8 8h5m-5 3h3" />
    </template>
    <template v-else-if="name === 'daily'">
      <path d="M4 20V10m5 10V6m5 14v-7m5 7V3" /><path d="m3 7 5-4 5 4 7-5" />
    </template>
    <template v-else-if="name === 'user'">
      <circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
    </template>
    <template v-else-if="name === 'send'">
      <path d="m3 11 17-8-7.5 18-2-7.5L3 11Z" /><path d="m10.5 13.5 4-4" />
    </template>
    <template v-else-if="name === 'arrow'">
      <path d="m9 18 6-6-6-6" />
    </template>
    <template v-else-if="name === 'back'">
      <path d="m15 18-6-6 6-6" />
    </template>
    <template v-else-if="name === 'menu'">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </template>
    <template v-else-if="name === 'close'">
      <path d="m6 6 12 12M18 6 6 18" />
    </template>
    <template v-else-if="name === 'image'">
      <rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9" r="1.5" /><path d="m4 17 5-5 4 4 2-2 5 4" />
    </template>
    <template v-else-if="name === 'video'">
      <rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2v-4Z" />
    </template>
    <template v-else-if="name === 'plus'">
      <path d="M12 5v14M5 12h14" />
    </template>
    <template v-else-if="name === 'edit'">
      <path d="M4 20h4L19 9l-4-4L4 16v4Z" />
    </template>
    <template v-else-if="name === 'delete'">
      <path d="M5 7h14M9 7V4h6v3m2 0-1 14H8L7 7m3 4v6m4-6v6" />
    </template>
    <template v-else>
      <circle cx="12" cy="12" r="8" />
    </template>
  </svg>
</template>

<style scoped>
.app-icon { display: block; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
</style>

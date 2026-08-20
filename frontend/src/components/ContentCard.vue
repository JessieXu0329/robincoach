<script setup lang="ts">
import type { ContentItem, SectionMeta } from '@/types'
import AppIcon from './AppIcon.vue'

defineProps<{ item: ContentItem; section: SectionMeta }>()
</script>

<template>
  <RouterLink :to="`/content/${item.id}`" class="content-card" :class="section.cardClass">
    <div class="card-visual">
      <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.title" loading="lazy" />
      <div v-else class="visual-placeholder">
        <span class="placeholder-ring"><AppIcon :name="section.icon" :size="32" /></span>
        <small>{{ section.eyebrow }}</small>
      </div>
      <span v-if="item.videoUrl" class="video-badge"><span class="play-triangle" />影像</span>
    </div>
    <div class="card-copy">
      <p>{{ section.name }}</p>
      <h3>{{ item.title }}</h3>
      <div v-if="item.description" class="card-description">{{ item.description }}</div>
      <div v-else class="card-description quiet">等待更多内容</div>
      <span class="card-action">{{ item.ebookUrl ? '开始阅读' : '查看内容' }} <AppIcon name="arrow" :size="16" /></span>
    </div>
  </RouterLink>
</template>

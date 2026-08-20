<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { contentApi, readableError } from '@/api'
import { sectionMap } from '@/config/sections'
import type { ContentItem } from '@/types'
import AppIcon from '@/components/AppIcon.vue'

const route = useRoute(); const router = useRouter()
const item = ref<ContentItem | null>(null)
const loading = ref(true); const error = ref('')
const section = computed(() => item.value ? sectionMap[item.value.section] : null)

onMounted(async () => {
  try { item.value = (await contentApi.get(String(route.params.id))).data }
  catch (e) { error.value = readableError(e, '没有找到这条内容') }
  finally { loading.value = false }
})
</script>

<template>
  <div class="detail-page">
    <button class="back-link" @click="router.back()"><AppIcon name="back" :size="18" />返回</button>
    <div v-if="loading" class="detail-loading"><div /><div /><div /></div>
    <div v-else-if="error || !item" class="state-panel"><h2>{{ error }}</h2><RouterLink to="/" class="secondary-button">回到首页</RouterLink></div>
    <article v-else>
      <header class="detail-heading">
        <p class="eyebrow">{{ section?.eyebrow }}</p>
        <h1>{{ item.title }}</h1>
        <p>{{ section?.name }}</p>
      </header>
      <div v-if="item.ebookUrl" class="detail-read-action">
        <RouterLink :to="`/read/${item.id}`" class="primary-button"><AppIcon name="book" :size="18" />开始阅读</RouterLink>
        <span>沉浸式 Markdown 电子书</span>
      </div>
      <figure v-if="item.imageUrl" class="detail-image"><img :src="item.imageUrl" :alt="item.title" /></figure>
      <div v-if="item.videoUrl" class="detail-video"><video :src="item.videoUrl" controls preload="metadata" :poster="item.imageUrl" /></div>
      <section v-if="item.description" class="detail-copy"><span class="copy-mark" /><p>{{ item.description }}</p></section>
      <section v-if="!item.imageUrl && !item.videoUrl && !item.description" class="detail-pending">
        <span><AppIcon :name="section?.icon || 'daily'" :size="36" /></span>
        <h2>更多内容，正在准备</h2>
        <p>先记住这个题目，下一次回来时也许会有新的相遇。</p>
      </section>
    </article>
  </div>
</template>

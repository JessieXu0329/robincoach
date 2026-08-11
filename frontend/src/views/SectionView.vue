<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { contentApi, readableError } from '@/api'
import { sectionMap } from '@/config/sections'
import type { ContentItem, SectionKey } from '@/types'
import ContentCard from '@/components/ContentCard.vue'
import AppIcon from '@/components/AppIcon.vue'

const route = useRoute()
const items = ref<ContentItem[]>([])
const loading = ref(true)
const error = ref('')
const section = computed(() => sectionMap[route.meta.section as SectionKey])

async function load() {
  loading.value = true; error.value = ''
  try { items.value = (await contentApi.list(section.value.key)).data }
  catch (e) { error.value = readableError(e, '内容暂时无法加载') }
  finally { loading.value = false }
}

onMounted(load)
watch(() => route.meta.section, load)
</script>

<template>
  <div class="section-page">
    <header class="section-heading">
      <div>
        <p class="eyebrow">{{ section.eyebrow }}</p>
        <h1>{{ section.name }}</h1>
        <p>{{ section.intro }}</p>
      </div>
      <div class="heading-emblem"><AppIcon :name="section.icon" :size="40" /></div>
    </header>
    <div class="section-rule"><span />精选内容<i>{{ String(items.length).padStart(2, '0') }}</i></div>
    <div v-if="loading" class="card-grid loading-grid">
      <div v-for="n in 6" :key="n" class="skeleton-card" />
    </div>
    <div v-else-if="error" class="state-panel"><p>{{ error }}</p><button class="secondary-button" @click="load">重新加载</button></div>
    <div v-else-if="items.length" class="card-grid" :class="section.cardClass.includes('portrait') ? 'portrait-grid' : ''">
      <ContentCard v-for="item in items" :key="item.id" :item="item" :section="section" />
    </div>
    <div v-else class="state-panel"><span class="state-icon"><AppIcon :name="section.icon" :size="36" /></span><h2>内容正在生长</h2><p>Robin 教练正在为这里准备新的分享。</p></div>
  </div>
</template>


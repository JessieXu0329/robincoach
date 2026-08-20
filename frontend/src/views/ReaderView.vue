<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { contentApi, readableError } from '@/api'
import { sectionMap } from '@/config/sections'
import type { ContentItem } from '@/types'
import AppIcon from '@/components/AppIcon.vue'

const route = useRoute(); const router = useRouter()
const item = ref<ContentItem | null>(null)
const markdown = ref(''); const loading = ref(true); const error = ref(''); const readerContent = ref<HTMLElement | null>(null)
const fontScale = ref(1)
const pdfUrl = ref('')

const rendered = computed(() => markdown.value ? DOMPurify.sanitize(marked.parse(markdown.value, { async: false }) as string, { USE_PROFILES: { html: true } }) : '')
const chapters = computed(() => {
  const result: Array<{ title: string; level: number }> = []
  for (const line of markdown.value.split(/\r?\n/)) {
    const match = /^(#{1,3})\s+(.+?)\s*$/.exec(line)
    if (match) result.push({ title: match[2].replace(/[*_`]/g, ''), level: match[1].length })
  }
  return result
})
const section = computed(() => item.value ? sectionMap[item.value.section] : null)

async function load() {
  try {
    item.value = (await contentApi.get(String(route.params.id))).data
    if (!item.value.ebookUrl || item.value.section !== 'books') throw new Error('这本书暂未提供电子书')
    const ebookType = item.value.ebookType || (item.value.ebookUrl.toLowerCase().split('?')[0].endsWith('.pdf') ? 'pdf' : 'md')
    const ebookResponse = await contentApi.getEbook(item.value.id)
    if (ebookType === 'pdf') {
      pdfUrl.value = URL.createObjectURL(new Blob([ebookResponse.data], { type: 'application/pdf' }))
      item.value = { ...item.value, ebookType: 'pdf' }
    } else {
      markdown.value = new TextDecoder().decode(ebookResponse.data)
      item.value = { ...item.value, ebookType: 'md' }
    }
    await nextTick()
    window.scrollTo({ top: 0 })
  } catch (e) { error.value = readableError(e, '电子书暂时无法打开') }
  finally { loading.value = false }
}

function jumpTo(index: number) {
  const headings = readerContent.value?.querySelectorAll('h1,h2,h3')
  headings?.[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(load)
onUnmounted(() => { if (pdfUrl.value) URL.revokeObjectURL(pdfUrl.value) })
</script>

<template>
  <div class="reader-page">
    <header class="reader-topbar">
      <button class="back-link" @click="router.back()"><AppIcon name="back" :size="18" />返回书架</button>
      <div v-if="item" class="reader-title"><span>{{ section?.eyebrow }}</span><strong>{{ item.title }}</strong></div>
      <div class="reader-tools"><button aria-label="减小字号" :disabled="fontScale <= .9" @click="fontScale = Math.max(.9, fontScale - .1)">A−</button><button aria-label="增大字号" :disabled="fontScale >= 1.3" @click="fontScale = Math.min(1.3, fontScale + .1)">A＋</button></div>
    </header>
    <div v-if="loading" class="reader-loading"><div /><div /><div /><div /></div>
    <div v-else-if="error" class="state-panel reader-state"><span class="state-icon"><AppIcon name="document" :size="35" /></span><h2>{{ error }}</h2><button class="secondary-button" @click="load">重新打开</button></div>
    <div v-else class="reader-layout">
      <aside v-if="chapters.length" class="reader-toc"><p class="eyebrow">CONTENTS</p><h2>目录</h2><button v-for="(chapter, index) in chapters" :key="`${chapter.title}-${index}`" :class="`level-${chapter.level}`" @click="jumpTo(index)">{{ chapter.title }}</button></aside>
      <article v-if="item?.ebookType !== 'pdf'" ref="readerContent" class="reader-content" :style="{ '--reader-scale': fontScale }" v-html="rendered" />
      <div v-else class="pdf-reader-content">
        <div class="pdf-reader-note"><AppIcon name="document" :size="18" />PDF 电子书阅读模式 <a :href="pdfUrl" target="_blank" rel="noopener">新窗口打开</a></div>
        <iframe :src="pdfUrl" title="PDF 电子书阅读器" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import ContentCard from '@/components/ContentCard.vue'
import { contentApi } from '@/api'
import { sections } from '@/config/sections'
import type { ContentItem, SectionKey } from '@/types'

const message = ref('')
const loading = ref(true)
const content = ref<Record<SectionKey, ContentItem[]>>({
  books: [], films: [], travel: [], sports: [], writing: [], speech: [], daily: [],
})

onMounted(async () => {
  const results = await Promise.allSettled(sections.map((section) => contentApi.list(section.key)))
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') content.value[sections[index].key] = result.value.data
  })
  loading.value = false
})
</script>

<template>
  <div class="home-page one-page-home">
    <section id="top" class="home-hero page-anchor">
      <div class="home-heading">
        <p class="eyebrow">SEVEN DIMENSIONS OF GROWTH</p>
        <h1>Robin教练，七度赋能</h1>
        <p>从一次真诚的对话开始，找到属于你的成长节奏。</p>
      </div>
      <section class="chat-shell" aria-label="Robin 教练对话区">
        <div class="chat-empty">
          <div class="chat-orbit"><span /><i /><b /></div>
          <p>智能对话即将启程</p>
          <small>未来，你可以在这里与 Robin 教练深入交流</small>
        </div>
        <div class="chat-composer">
          <textarea v-model="message" rows="1" disabled placeholder="智能体接入后，即可在这里开始对话…" />
          <button disabled aria-label="发送"><AppIcon name="send" /></button>
        </div>
        <p class="chat-note">对话功能正在准备中</p>
      </section>
    </section>

    <section
      v-for="(section, index) in sections"
      :id="section.key"
      :key="section.key"
      class="home-content-section page-anchor"
      :class="{ alternate: index % 2 === 1 }"
    >
      <div class="home-section-inner">
        <header class="section-heading home-section-heading">
          <div>
            <p class="eyebrow">{{ section.eyebrow }}</p>
            <h2>{{ section.name }}</h2>
            <p>{{ section.intro }}</p>
          </div>
          <div class="heading-emblem"><AppIcon :name="section.icon" :size="40" /></div>
        </header>
        <div class="section-rule"><span />精选内容<i>{{ String(content[section.key].length).padStart(2, '0') }}</i></div>
        <div v-if="loading" class="card-grid loading-grid" :class="section.cardClass.includes('portrait') ? 'portrait-grid' : ''">
          <div v-for="n in 4" :key="n" class="skeleton-card" />
        </div>
        <div v-else-if="content[section.key].length" class="card-grid" :class="section.cardClass.includes('portrait') ? 'portrait-grid' : ''">
          <ContentCard v-for="item in content[section.key]" :key="item.id" :item="item" :section="section" />
        </div>
        <div v-else class="compact-empty">
          <AppIcon :name="section.icon" :size="28" />
          <span>内容正在生长</span>
        </div>
      </div>
    </section>
  </div>
</template>

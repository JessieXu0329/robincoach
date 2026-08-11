<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'

const message = ref('')
</script>

<template>
  <div class="home-page">
    <section class="home-heading">
      <p class="eyebrow">SEVEN DIMENSIONS OF GROWTH</p>
      <h1>Robin教练，七度赋能</h1>
      <p>从一次真诚的对话开始，找到属于你的成长节奏。</p>
    </section>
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
  </div>
</template>


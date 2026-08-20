import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import DetailView from '@/views/DetailView.vue'
import AdminView from '@/views/AdminView.vue'
import ReaderView from '@/views/ReaderView.vue'
import { sections } from '@/config/sections'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, _from, savedPosition) => {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: 88, behavior: 'smooth' }
    return { top: 0 }
  },
  routes: [
    { path: '/', component: HomeView },
    ...sections.map((section) => ({ path: section.path, redirect: { path: '/', hash: `#${section.key}` } })),
    { path: '/content/:id', component: DetailView },
    { path: '/read/:id', component: ReaderView },
    { path: '/admin', component: AdminView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router

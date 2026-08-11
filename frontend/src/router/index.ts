import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import SectionView from '@/views/SectionView.vue'
import DetailView from '@/views/DetailView.vue'
import AdminView from '@/views/AdminView.vue'
import { sections } from '@/config/sections'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: HomeView },
    ...sections.map((section) => ({ path: section.path, component: SectionView, meta: { section: section.key } })),
    { path: '/content/:id', component: DetailView },
    { path: '/admin', component: AdminView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router


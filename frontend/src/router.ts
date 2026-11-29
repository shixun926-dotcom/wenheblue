import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', component: () => import('./pages/HomePage.vue'), meta: { lang: true } },
  {
    path: '/:lang(zh|en)',
    component: () => import('./pages/HomePage.vue'),
    meta: { lang: true }
  },
  { path: '/:lang(zh|en)/posts', component: () => import('./pages/PostListPage.vue') },
  { path: '/:lang(zh|en)/galaxy', component: () => import('./pages/GalaxyPage.vue') },
  { path: '/:lang(zh|en)/posts/:slug', component: () => import('./pages/PostDetailPage.vue') },
  { path: '/:lang(zh|en)/categories/:slug', component: () => import('./pages/PostListPage.vue'), props: { filterType: 'category' } },
  { path: '/:lang(zh|en)/tags/:slug', component: () => import('./pages/PostListPage.vue'), props: { filterType: 'tag' } },
  { path: '/:lang(zh|en)/projects', component: () => import('./pages/ProjectListPage.vue') },
  { path: '/:lang(zh|en)/projects/:slug', component: () => import('./pages/ProjectDetailPage.vue') },
  { path: '/:lang(zh|en)/games', component: () => import('./pages/GameListPage.vue') },
  { path: '/:lang(zh|en)/music', component: () => import('./pages/MusicPage.vue') },
  { path: '/:lang(zh|en)/music', component: () => import('./pages/MusicPage.vue') },
  { path: '/:lang(zh|en)/games/:slug', component: () => import('./pages/GameDetailPage.vue') },
  { path: '/:lang(zh|en)/archive', component: () => import('./pages/ArchivePage.vue') },
  { path: '/:lang(zh|en)/guestbook', component: () => import('./pages/GuestbookPage.vue') },
  { path: '/:lang(zh|en)/about', component: () => import('./pages/AboutPage.vue') },
  { path: '/:lang(zh|en)/contact', component: () => import('./pages/ContactPage.vue') },
  { path: '/:lang(zh|en)/search', component: () => import('./pages/SearchPage.vue') },
  { path: '/:pathMatch(.*)*', component: () => import('./pages/NotFoundPage.vue') }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 96, behavior: 'smooth' }
    if (to.path === from.path) return {}
    return { top: 0 }
  }
})

router.afterEach((to) => {
  const lang = (to.params.lang as string) || 'zh'
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
})

export default router

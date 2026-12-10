import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'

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
  { path: '/:lang(zh|en)/resources', component: () => import('./pages/ResourcesPage.vue') },
  { path: '/:lang(zh|en)/about', component: () => import('./pages/AboutPage.vue') },
  { path: '/:lang(zh|en)/me', component: () => import('./pages/ProfilePage.vue') },
  { path: '/:lang(zh|en)/contact', component: () => import('./pages/ContactPage.vue') },
  { path: '/:lang(zh|en)/search', component: () => import('./pages/SearchPage.vue') },
  { path: '/:pathMatch(.*)*', component: () => import('./pages/NotFoundPage.vue') }
]

/**
 * 分享预览的静态服务器没有 SPA 回退：/zh/guestbook 这类路径会直接 404。
 * 预览链接带 sharecode，刚好处在预览环境，改走 hash 路由，
 * 所有站内路径都落在 /#/... 上，服务器只看到根路径。
 * 正式站没有 sharecode，仍用 history 路由，URL 不变。
 */
const searchParams = new URLSearchParams(window.location.search)
const hashQuery = window.location.hash.includes('?')
  ? window.location.hash.split('?')[1]
  : ''
const previewShareCode =
  searchParams.get('sharecode') ||
  new URLSearchParams(hashQuery).get('sharecode')

if (
  previewShareCode &&
  window.location.pathname !== '/' &&
  !window.location.hash.startsWith('#/')
) {
  history.replaceState(
    null,
    '',
    `/#${window.location.pathname}${window.location.search}${window.location.hash}`
  )
}

const router = createRouter({
  history: previewShareCode ? createWebHashHistory() : createWebHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 96, behavior: 'smooth' }
    if (to.path === from.path) return {}
    return { top: 0 }
  }
})

/** 站内跳转继续带上 sharecode，刷新或新标签打开也能留存 */
if (previewShareCode) {
  router.beforeEach((to) => {
    if (to.query.sharecode === previewShareCode) return true
    return {
      path: to.path,
      query: { ...to.query, sharecode: previewShareCode },
      hash: to.hash
    }
  })
}

router.afterEach((to) => {
  const lang = (to.params.lang as string) || 'zh'
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
})

export default router

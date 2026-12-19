import StarGate from './pages/StarGate.vue'
import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import { badgeStore } from './lib/badgeStore'
import { auth } from './lib/auth'

const routes = [
  { path: '/:lang(zh|en)/galaxy/cards', component: StarGate },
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

/**
 * 懒加载路由分块失败兜底。
 * 典型场景：标签页开着旧版本，期间站点重新部署，旧哈希分块已被清理；
 * 此时点开尚未访问过的栏目（如「我的」）会因动态 import 404 而静默中止，表现为「点了没反应」。
 * 识别到分块加载错误后整页跳到目标地址，重新拿最新 index.html 与分块清单。
 */
const CHUNK_RELOAD_KEY = 'wh_chunk_reload_at'

function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error ?? '')
  return /dynamically imported module|Importing a module script failed|Loading chunk .* failed/i.test(message)
}

function recoverFromStaleChunk(targetPath?: string): void {
  const now = Date.now()
  let last = 0
  try {
    last = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0)
  } catch {
    // 隐私模式读不到 sessionStorage 时照常刷新
  }
  // 15 秒内只自动刷新一次，避免网络真断时反复刷新
  if (now - last < 15_000) return
  try {
    sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now))
  } catch {
    // 忽略存储失败
  }
  const target = targetPath && targetPath.startsWith('/') ? targetPath : window.location.pathname + window.location.search
  window.location.assign(target)
}

router.onError((error, to) => {
  if (!isChunkLoadError(error)) return
  recoverFromStaleChunk(to?.fullPath)
})

/** 主要栏目标识：进入这些页面即计入「探索」成就 */
const EXPLORE_ROUTES: Record<string, string> = {
  '/': 'home',
  '/posts': 'posts',
  '/galaxy': 'galaxy',
  '/projects': 'projects',
  '/games': 'games',
  '/music': 'music',
  '/guestbook': 'guestbook',
  '/resources': 'resources',
  '/about': 'about',
  '/archive': 'archive'
}

/** 每天只上报一次「到访」，用于访问天数成就（localStorage 去重，避免每次跳转都写库） */
const VISIT_KEY = 'wh_badge_visit_day'
function reportDailyVisit() {
  const today = new Date().toISOString().slice(0, 10)
  try {
    if (localStorage.getItem(VISIT_KEY) === today) return
    localStorage.setItem(VISIT_KEY, today)
  } catch {
    // 存储不可用时仍尝试上报，服务端按日期去重兜底
  }
  badgeStore.report('login', today)
}

router.afterEach((to) => {
  const lang = (to.params.lang as string) || 'zh'
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
  if (!auth.isLoggedIn.value) return
  reportDailyVisit()
  // 探索成就：按规范化的栏目路径去重
  const path = '/' + to.path.split('/').filter(Boolean).slice(1).join('/')
  const key = EXPLORE_ROUTES[path] || EXPLORE_ROUTES['/' + path.split('/')[1]]
  if (key) badgeStore.report('explore', key)
})

export default router

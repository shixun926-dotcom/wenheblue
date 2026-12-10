<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ThemeToggle from './ThemeToggle.vue'
import SearchPanel from './SearchPanel.vue'
import NavArrow from './NavArrow.vue'
import { t } from '../lib/i18n'
import { auth } from '../lib/auth'
import { getPost, getProject } from '../lib/content'
import type { Lang } from '../lib/types'

const route = useRoute()
const router = useRouter()

const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const otherLang = computed<Lang>(() => (lang.value === 'zh' ? 'en' : 'zh'))
const userInitial = computed(() => (auth.state.user?.nickname || '?').trim().slice(0, 1).toUpperCase())
/** 模板不会解包嵌套对象里的 ref，这里显式转成布尔值 */
const loggedIn = computed(() => auth.isLoggedIn.value)

const nav = computed(() => [
  { key: 'home', to: lang.value === 'zh' ? '/' : '/en', match: [] },
  { key: 'posts', to: `/${lang.value}/posts`, match: ['/posts', '/categories', '/tags'] },
  { key: 'galaxy', to: `/${lang.value}/galaxy`, match: ['/galaxy'] },
  { key: 'games', to: `/${lang.value}/games`, match: ['/games'] },
  { key: 'music', to: `/${lang.value}/music`, match: ['/music'] },
  { key: 'projects', to: `/${lang.value}/projects`, match: ['/projects'] },
  { key: 'guestbook', to: `/${lang.value}/guestbook`, match: ['/guestbook'] },
  { key: 'resources', to: `/${lang.value}/resources`, match: ['/resources'] },
  { key: 'about', to: `/${lang.value}/about`, match: ['/about'] },
  { key: 'me', to: `/${lang.value}/me`, match: ['/me'] }
])

function isActive(item: { key: string; to: string; match: string[] }): boolean {
  const rest = route.path.replace(/^\/(zh|en)/, '')
  if (item.key === 'home') return rest === '' || rest === '/'
  return item.match.some((m) => rest === m || rest.startsWith(m + '/'))
}

const scrolled = ref(false)
const drawerOpen = ref(false)
const searchOpen = ref(false)
const drawerEl = ref<HTMLElement | null>(null)
const burgerEl = ref<HTMLButtonElement | null>(null)

function onScroll() {
  scrolled.value = window.scrollY > 4
}

function toggleLang() {
  const target = otherLang.value
  const raw = route.path.replace(/^\/(zh|en)/, '')
  const rest = raw === '/' ? '' : raw
  const postMatch = /^\/posts\/(.+)$/.exec(rest)
  const projectMatch = /^\/projects\/(.+)$/.exec(rest)

  if (postMatch && !getPost(target, postMatch[1])) {
    router.push(`/${target}/posts`)
    return
  }
  if (projectMatch && !getProject(target, projectMatch[1])) {
    router.push(`/${target}/projects`)
    return
  }
  router.push(`/${target}${rest}${route.hash}`)
}

function toggleAuthFromDrawer() {
  if (auth.isLoggedIn.value) void auth.logout()
  else auth.openLogin()
  drawerOpen.value = false
}

function onKeydown(event: KeyboardEvent) {
  const isInput = ['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchOpen.value = true
    return
  }
  if (event.key === '/' && !isInput && !searchOpen.value) {
    event.preventDefault()
    searchOpen.value = true
  }
  if (event.key === 'Escape' && drawerOpen.value) {
    drawerOpen.value = false
    return
  }
  // 抽屉内的 Tab 循环：把焦点锁在面板里，关闭后交还给触发按钮
  if (event.key === 'Tab' && drawerOpen.value && drawerEl.value) {
    const focusable = drawerEl.value.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
    )
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}

let prevOverflow = ''
watch(drawerOpen, async (open) => {
  const body = document.body
  if (open) {
    prevOverflow = body.style.overflow
    const gap = window.innerWidth - document.documentElement.clientWidth
    body.style.overflow = 'hidden'
    if (gap > 0) body.style.paddingRight = `${gap}px`
    await nextTick()
    drawerEl.value?.querySelector<HTMLElement>('.drawer-close')?.focus()
  } else {
    body.style.overflow = prevOverflow
    body.style.paddingRight = ''
    burgerEl.value?.focus({ preventScroll: true })
  }
})

/** 移动端快捷栏：路由变化后把当前项滚入可见区，避免高亮项停在屏幕外 */
const quickEl = ref<HTMLElement | null>(null)
function centerActiveQuick() {
  const wrap = quickEl.value
  if (!wrap || wrap.scrollWidth <= wrap.clientWidth) return
  const active = wrap.querySelector<HTMLElement>('.active')
  if (!active) return
  // offsetLeft 相对定位祖先，需减去容器自身的偏移才是容器内坐标
  const target = active.offsetLeft - wrap.offsetLeft - (wrap.clientWidth - active.offsetWidth) / 2
  wrap.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
}
watch(() => route.fullPath, () => nextTick(centerActiveQuick))

onMounted(() => {
  onScroll()
  nextTick(centerActiveQuick)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
  document.body.style.paddingRight = ''
})
</script>

<template>
  <header class="site-header" :class="{ 'is-scrolled': scrolled }">
    <div class="container inner">
      <RouterLink :to="lang === 'zh' ? '/' : '/en'" class="brand" :aria-label="t(lang, 'site.name')">
        <span class="brand-mark" aria-hidden="true">
          <picture>
            <source srcset="/assets/avatar/avatar-160.webp" type="image/webp" />
            <img src="/assets/avatar/avatar-256.png" alt="" width="160" height="160" loading="eager" />
          </picture>
        </span>
        <span class="brand-text">
          <span class="brand-name">{{ t(lang, 'site.name') }}</span>
          <span class="brand-sub">STUDIO / NOTES</span>
        </span>
      </RouterLink>

      <nav class="nav-desktop" :aria-label="t(lang, 'nav.menu')">
        <RouterLink
          v-for="item in nav"
          :key="item.key"
          :to="item.to"
          class="nav-link"
          :class="{ active: isActive(item) }"
          :aria-current="isActive(item) ? 'page' : undefined"
        >
          {{ t(lang, 'nav.' + item.key) }}
        </RouterLink>
      </nav>

      <div class="tools">
        <button
          class="icon-btn"
          type="button"
          :aria-label="t(lang, 'nav.search')"
          :title="`${t(lang, 'nav.search')} · /`"
          @click="searchOpen = true"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
        </button>

        <button class="lang-btn" type="button" :aria-label="otherLang === 'en' ? 'Switch to English' : '切换到中文'" @click="toggleLang">
          <span :class="{ on: lang === 'zh' }">中</span>
          <span class="slash">/</span>
          <span :class="{ on: lang === 'en' }">EN</span>
        </button>

        <span v-if="!auth.state.ready" class="login-placeholder" aria-hidden="true" />

        <button
          v-else-if="!loggedIn"
          class="login-btn"
          type="button"
          @click="auth.openLogin()"
        >
          {{ t(lang, 'auth.login') }}
        </button>

        <div v-else class="user-chip" :title="auth.state.user?.nickname">
          <RouterLink :to="`/${lang}/me`" class="user-mark" aria-hidden="true">
            <img v-if="auth.state.user?.avatarUrl" :src="auth.state.user.avatarUrl" :alt="auth.state.user?.nickname || ''" />
            <template v-else>{{ userInitial }}</template>
          </RouterLink>
          <RouterLink :to="`/${lang}/me`" class="user-name">{{ auth.state.user?.nickname }}</RouterLink>
          <button
            type="button"
            class="user-logout-all"
            :title="t(lang, 'auth.logoutAll')"
            @click="auth.logoutAll()"
          >
            {{ t(lang, 'auth.logoutAllShort') }}
          </button>
          <button type="button" class="user-logout" @click="auth.logout()">
            {{ t(lang, 'auth.logout') }}
          </button>
        </div>

        <ThemeToggle :lang="lang" />

        <button
          ref="burgerEl"
          class="icon-btn burger"
          type="button"
          :aria-label="t(lang, 'nav.menu')"
          aria-controls="site-drawer"
          :aria-expanded="drawerOpen"
          @click="drawerOpen = true"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
            <path d="M4 8h16M4 16h16" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 移动端常驻模块快捷导航：与桌面 nav-desktop 共用 nav 配置 -->
    <nav ref="quickEl" class="nav-quick" :aria-label="t(lang, 'nav.quickLabel')">
      <RouterLink
        v-for="item in nav"
        :key="item.key"
        :to="item.to"
        class="quick-link"
        :class="{ active: isActive(item) }"
        :aria-current="isActive(item) ? 'page' : undefined"
      >
        {{ t(lang, 'nav.' + item.key) }}
      </RouterLink>
    </nav>
  </header>

  <Transition name="drawer">
    <div v-if="drawerOpen" id="site-drawer" ref="drawerEl" class="drawer" role="dialog" aria-modal="true" :aria-label="t(lang, 'nav.menu')">
      <div class="drawer-top container">
        <span class="brand-name">{{ t(lang, 'site.name') }}</span>
        <button class="icon-btn drawer-close" type="button" :aria-label="t(lang, 'nav.close')" @click="drawerOpen = false">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <nav class="drawer-nav container">
        <RouterLink
          v-for="(item, index) in nav"
          :key="item.key"
          :to="item.to"
          class="drawer-link"
          :class="{ active: isActive(item) }"
          :aria-current="isActive(item) ? 'page' : undefined"
          :style="{ '--i': index }"
          @click="drawerOpen = false"
        >
          <span class="drawer-no">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="drawer-label">{{ t(lang, 'nav.' + item.key) }}</span>
          <NavArrow name="up-right" variant="circle" class="drawer-arrow" :size="15" />
        </RouterLink>
      </nav>

      <div class="drawer-foot container">
        <button class="drawer-lang" type="button" @click="toggleLang(); drawerOpen = false">
          {{ lang === 'zh' ? 'Switch to English' : '切换到中文' }}
        </button>
        <div class="drawer-meta">
          <button type="button" @click="toggleAuthFromDrawer">
            {{ loggedIn ? t(lang, 'auth.logout') : t(lang, 'auth.login') }}
          </button>
          <a href="/feed.xml">RSS</a>
          <a href="https://github.com/shixun926-dotcom" target="_blank" rel="noopener">GitHub</a>
          <a href="mailto:2856890602@qq.com">Email</a>
        </div>
      </div>
    </div>
  </Transition>

  <SearchPanel v-model:open="searchOpen" :lang="lang" />
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: var(--header-bg);
  background-image: radial-gradient(56% 160% at 16% 0%, rgba(64, 112, 168, 0.14), transparent 62%);
  -webkit-backdrop-filter: blur(20px) saturate(1.25);
  backdrop-filter: blur(20px) saturate(1.25);
  border-bottom: 1px solid transparent;
  transition: border-color 200ms linear, background-color 200ms linear,
    box-shadow 240ms var(--ease);
}

.site-header.is-scrolled {
  background-color: var(--header-bg-strong);
  border-bottom-color: var(--glass-border);
  box-shadow: 0 10px 30px -22px rgba(0, 0, 0, 0.9);
}

/* 模块快捷导航：默认隐藏，≤1023px 在断点内启用 */
.nav-quick {
  display: none;
}

.inner {
  display: flex;
  align-items: center;
  height: var(--header-h);
  gap: 32px;
}

.brand {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex-shrink: 0;
}

.brand::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  /* 撑到 ≥44px 命中高度，视觉尺寸不变 */
  top: -8px;
  bottom: -8px;
}

.brand-mark {
  display: block;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--glass-border-strong);
  box-shadow: 0 0 12px var(--accent-soft), inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  transition: transform 300ms var(--ease), border-color 240ms linear;
}

.brand-mark picture,
.brand-mark img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.brand:hover .brand-mark {
  transform: rotate(-4deg) scale(1.04);
  border-color: var(--accent);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}

.brand-name {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.brand-sub {
  margin-top: 4px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.16em;
  color: var(--text-muted);
}

.nav-desktop {
  position: relative;
  display: flex;
  align-items: center;
  gap: 1px;
  margin-left: 4px;
  padding: 4px;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  background:
    radial-gradient(130% 190% at 10% 0%, rgba(64, 112, 168, 0.16), transparent 56%),
    var(--nav-surface);
  -webkit-backdrop-filter: blur(14px) saturate(1.15);
  backdrop-filter: blur(14px) saturate(1.15);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
  overflow: hidden;
}

:root[data-theme='light'] .nav-desktop {
  background: var(--nav-surface);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 1px 2px rgba(40, 34, 24, 0.06);
}

/* 细网格纹理 */
.nav-desktop::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(214, 227, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(214, 227, 255, 0.05) 1px, transparent 1px);
  background-size: 9px 9px;
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.8), transparent 90%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.8), transparent 90%);
  pointer-events: none;
}

:root[data-theme='light'] .nav-desktop::before {
  background-image:
    linear-gradient(rgba(22, 32, 50, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(22, 32, 50, 0.05) 1px, transparent 1px);
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 34px;
  padding: 0 15px;
  border-radius: 999px;
  font-size: 13px;
  letter-spacing: 0.01em;
  color: var(--text-secondary);
  transition: color 160ms linear, background-color 160ms linear;
}

.nav-link:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.06);
}

.nav-link.active {
  color: var(--accent);
  background: var(--accent-soft);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent);
}

:root[data-theme='light'] .nav-link:hover {
  background: rgba(22, 32, 50, 0.06);
}

.tools {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
}

.icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  color: var(--text-secondary);
  transition: color 160ms linear, background-color 160ms linear;
}

/* 命中区补到 44px，不改变 38px 的视觉圆钮 */
.icon-btn::after {
  content: '';
  position: absolute;
  inset: -3px;
}

.icon-btn:hover {
  color: var(--text-primary);
  background: var(--bg-subtle);
}

.lang-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 10px;
  margin: 0 6px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  color: var(--text-muted);
  transition: color 160ms linear, border-color 160ms linear;
}

/* 视觉尺寸不变，把点击区补到 44px */
.lang-btn::after {
  content: '';
  position: absolute;
  inset: -7px -4px;
}

.lang-btn:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.lang-btn .on {
  color: var(--accent);
}

.lang-btn .slash {
  color: var(--border-strong);
}

.login-btn {
  height: 30px;
  padding: 0 14px;
  border: 1px solid var(--accent);
  border-radius: 999px;
  font-size: 12px;
  color: var(--accent);
  white-space: nowrap;
  transition: color 160ms linear, background-color 160ms linear;
}

.login-btn:hover {
  color: var(--accent-contrast);
  background: var(--accent);
}

/* 首屏会话校验期间占位，避免「登录」按钮闪一下再变成头像 */
.login-placeholder {
  display: inline-block;
  width: 64px;
  height: 30px;
  border-radius: 999px;
  background: var(--bg-subtle);
  opacity: 0.6;
}

.user-chip {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  padding: 0 8px 0 3px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  font-size: 12px;
  color: var(--text-secondary);
}

.user-mark {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--accent-soft);
  color: var(--accent);
  font-family: var(--font-serif);
  font-size: 12px;
}

.user-mark img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-name {
  max-width: 88px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-logout {
  padding-left: 7px;
  border-left: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 11px;
}

.user-logout:hover {
  color: var(--accent);
}

.user-logout-all {
  padding-left: 6px;
  border-left: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 11px;
}

.user-logout-all:hover {
  color: var(--accent);
}

.burger {
  display: none;
}

.drawer {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: var(--glass-strong);
  -webkit-backdrop-filter: blur(28px) saturate(1.2);
  backdrop-filter: blur(28px) saturate(1.2);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.drawer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-h);
  border-bottom: 1px solid var(--border-subtle);
}

.drawer-nav {
  display: flex;
  flex-direction: column;
  padding-top: 24px;
}

.drawer-link {
  position: relative;
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 12px;
  padding: 18px 0;
  border-bottom: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  transition: color 160ms linear, padding-left 260ms var(--ease);
  animation: drawer-in 460ms var(--ease) both;
  animation-delay: calc(60ms + var(--i, 0) * 45ms);
}

.drawer-no {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.1em;
  color: var(--text-muted);
  transition: color 160ms linear;
}

.drawer-label {
  font-size: clamp(26px, 7.4vw, 42px);
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.03em;
}

.drawer-link:hover {
  padding-left: 6px;
}

.drawer-arrow {
  align-self: center;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid transparent;
  font-size: 13px;
  color: var(--text-muted);
  opacity: 0;
  transform: translate(-4px, 4px);
  transition: opacity 160ms linear, transform 200ms var(--ease),
    background-color 160ms linear, border-color 160ms linear, color 160ms linear;
}

.drawer-link:hover,
.drawer-link.active {
  color: var(--accent);
}

.drawer-link.active .drawer-no {
  color: var(--accent);
}

.drawer-link:hover .drawer-arrow,
.drawer-link.active .drawer-arrow {
  opacity: 1;
  transform: none;
  color: var(--accent-contrast);
  background: var(--accent);
  border-color: var(--accent);
}

@keyframes drawer-in {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.drawer-foot {
  margin-top: auto;
  padding: 40px 24px 48px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.drawer-lang {
  align-self: flex-start;
  font-size: 14px;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-strong);
  padding-bottom: 3px;
}

.drawer-meta {
  display: flex;
  gap: 20px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.drawer-meta a:hover,
.drawer-meta button:hover {
  color: var(--accent);
}

.drawer-meta button {
  font: inherit;
  letter-spacing: inherit;
  color: inherit;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: transform 380ms var(--ease), opacity 220ms linear;
}

.drawer-enter-from,
.drawer-leave-to {
  transform: translateY(16px);
  opacity: 0;
}

@media (max-width: 1023px) {
  .nav-desktop {
    display: none;
  }
  .burger {
    display: inline-flex;
  }
  .brand-sub {
    display: none;
  }
  .inner {
    gap: 16px;
  }
  .icon-btn {
    width: 44px;
    height: 44px;
  }

  /* 第二行常驻快捷栏：横向可滑，当前项高亮，隐藏滚动条 */
  .nav-quick {
    display: flex;
    align-items: center;
    gap: 4px;
    height: var(--quick-nav-h);
    padding: 0 var(--page-pad-x);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    scroll-snap-type: x proximity;
    border-top: 1px solid var(--border-subtle);
    background-color: var(--header-bg);
  }
  .nav-quick::-webkit-scrollbar {
    display: none;
  }
  .quick-link {
    position: relative;
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    height: 32px;
    padding: 0 14px;
    border-radius: 999px;
    font-size: 13px;
    color: var(--text-muted);
    white-space: nowrap;
    scroll-snap-align: center;
    transition: color 160ms linear, background-color 160ms linear;
  }
  /* 命中区补到 44px，视觉胶囊保持 32px */
  .quick-link::after {
    content: '';
    position: absolute;
    inset: -6px 0;
  }
  .quick-link.active {
    color: var(--accent-text);
    background: var(--accent-soft);
    font-weight: 600;
  }
}

@media (max-width: 639px) {
  .lang-btn {
    margin: 0 2px;
    padding: 0 9px;
    height: 30px;
  }
  .brand-name {
    font-size: 14px;
  }
  .brand-mark {
    width: 28px;
    height: 28px;
    border-radius: 8px;
  }
  .tools {
    gap: 0;
  }
  .user-name {
    display: none;
  }
  .drawer-foot {
    padding-bottom: calc(36px + env(safe-area-inset-bottom));
  }
}
</style>

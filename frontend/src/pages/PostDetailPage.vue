<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CoverImage from '../components/CoverImage.vue'
import NavArrow from '../components/NavArrow.vue'
import PostCard from '../components/PostCard.vue'
import TocNav from '../components/TocNav.vue'
import CommentSection from '../components/CommentSection.vue'
import LikeButton from '../components/LikeButton.vue'
import { getPost, neighbors, relatedPosts } from '../lib/content'
import { badgeStore } from '../lib/badgeStore'
import { categoryLabel, formatDate, t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'

const route = useRoute()
const router = useRouter()

const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const slug = computed(() => String(route.params.slug || ''))
const post = computed(() => getPost(lang.value, slug.value))

const progress = ref(0)
const showTop = ref(false)
const toolsVisible = ref(true)
const tocOpen = ref(false)
const lightbox = ref('')
const copied = ref('')

let lastY = 0

const prevNext = computed(() => (post.value ? neighbors(lang.value, post.value) : {}))
const related = computed(() => (post.value ? relatedPosts(lang.value, post.value, 3) : []))

usePageMeta(
  post.value?.title || t(lang.value, 'notFound.title'),
  post.value?.summary || '',
  post.value ? `/${lang.value}/posts/${post.value.slug}` : undefined
)

function onScroll() {
  const doc = document.documentElement
  const total = doc.scrollHeight - window.innerHeight
  const y = window.scrollY
  progress.value = total > 0 ? Math.min(1, y / total) : 0
  showTop.value = y > 480

  // 向下阅读时收起右下角浮层，避免两个圆形按钮压住正文；向上滚或回到顶部再出现
  if (Math.abs(y - lastY) > 10) {
    toolsVisible.value = y < lastY || y < 320
    lastY = y
  }
}

function enhanceCode() {
  const blocks = document.querySelectorAll<HTMLPreElement>('.md-body pre')
  blocks.forEach((pre) => {
    if (pre.querySelector('.copy-btn')) return
    const codeEl = pre.querySelector('code')
    const langMatch = /language-([\w-]+)/.exec(codeEl?.className || '')
    if (langMatch) {
      const tag = document.createElement('span')
      tag.className = 'code-lang'
      tag.textContent = langMatch[1]
      pre.appendChild(tag)
    }
    const button = document.createElement('button')
    button.className = 'copy-btn'
    button.type = 'button'
    button.textContent = lang.value === 'en' ? 'Copy' : '复制'
    button.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.textContent || ''
      try {
        await navigator.clipboard.writeText(code)
        button.textContent = lang.value === 'en' ? 'Copied' : '已复制'
      } catch {
        button.textContent = lang.value === 'en' ? 'Failed' : '复制失败'
      }
      window.setTimeout(() => {
        button.textContent = lang.value === 'en' ? 'Copy' : '复制'
      }, 1500)
    })
    pre.appendChild(button)
  })
}

watch(
  post,
  async (value) => {
    if (!value) {
      if (slug.value) return
      return
    }
    document.title = `${value.title} · 文和`
    await nextTick()
    enhanceCode()
    bindLightbox()
    onScroll()
    // 阅读成就埋点：仅登录用户计入，未登录时 badgeStore 请求会静默失败
    badgeStore.report('read_post', value.slug)
  },
  { immediate: true }
)

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

function goBack() {
  router.push(`/${lang.value}/posts`)
}

function backTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function bindLightbox() {
  const images = document.querySelectorAll<HTMLImageElement>('.md-body img')
  images.forEach((img) => {
    if (img.dataset.bound === '1') return
    img.dataset.bound = '1'
    img.loading = 'lazy'
    img.decoding = 'async'
    img.style.cursor = 'zoom-in'
    img.addEventListener('click', () => {
      lightbox.value = img.currentSrc || img.src
    })
  })
}
</script>

<template>
  <div class="route-root">
  <div v-if="post" class="article-page">
    <div class="progress" :style="{ transform: `scaleX(${progress})` }" />

    <div class="wrap">
      <div class="main">
        <nav class="crumbs" aria-label="breadcrumb">
          <RouterLink :to="`/${lang}`">{{ t(lang, 'site.name') }}</RouterLink>
          <span class="sep">/</span>
          <RouterLink :to="`/${lang}/categories/${post.category}`">{{ categoryLabel[lang][post.category] }}</RouterLink>
          <span class="sep">/</span>
          <span class="current">{{ post.title }}</span>
        </nav>

        <header class="head">
          <p class="page-kicker"><span class="dot" />{{ categoryLabel[lang][post.category] }} — {{ formatDate(lang, post.date) }}</p>
          <h1 class="title">{{ post.title }}</h1>
          <p v-if="post.summary" class="summary">{{ post.summary }}</p>

          <div class="meta">
            <span v-if="post.reprint" class="reprint">{{ t(lang, 'post.reprint') }}</span>
            <span>{{ t(lang, 'post.reading', { n: post.readingMinutes }) }}</span>
            <span class="dot">·</span>
            <span>BY {{ t(lang, 'site.name') }}</span>
            <template v-if="post.updated">
              <span class="dot">·</span>
              <span>{{ t(lang, 'post.updated') }} {{ formatDate(lang, post.updated) }}</span>
            </template>
            <button type="button" class="lang-switch" @click="router.push(`/${lang === 'zh' ? 'en' : 'zh'}/posts/${post.slug}`)">
              {{ lang === 'zh' ? 'EN — READ IN ENGLISH' : '中文 — 读中文版' }}
          <NavArrow name="up-right" variant="line" />
            </button>
          </div>
        </header>

        <p v-if="post.reprint" class="reprint-note">{{ t(lang, 'post.reprintNote') }}</p>

        <div v-if="post.cover" class="cover">
          <CoverImage :src="post.cover" :alt="post.coverAlt" :title="post.title" ratio="16/9" eager />
        </div>

        <div class="md-body" :class="{ 'has-cover': !!post.cover }" v-html="post.html" />

        <div class="article-actions">
          <LikeButton :page-key="post.slug" :lang="lang" />
        </div>

        <footer class="tail">
          <ul class="tags">
            <li v-for="tag in post.tags" :key="tag">
              <RouterLink :to="`/${lang}/tags/${encodeURIComponent(tag)}`" class="chip">#{{ tag }}</RouterLink>
            </li>
          </ul>

          <div class="author">
            <img src="/assets/avatar/avatar-96.png" :alt="t(lang, 'site.name')" width="56" height="56" class="author-avatar" />
            <div class="author-body">
              <p class="author-name">{{ t(lang, 'site.name') }}</p>
              <p class="author-desc">{{ t(lang, 'site.role') }}</p>
            </div>
            <div class="author-links">
              <a href="https://github.com/shixun926-dotcom" target="_blank" rel="noopener">GITHUB <NavArrow name="up-right" variant="line" /></a>
              <a href="mailto:2856890602@qq.com">EMAIL <NavArrow name="up-right" variant="line" /></a>
            </div>
          </div>

          <p class="license">{{ t(lang, 'post.license') }}</p>

          <div class="pager">
            <RouterLink
              v-if="prevNext.prev"
              :to="`/${lang}/posts/${prevNext.prev.slug}`"
              class="pager-item"
            >
              <span class="pager-label"><NavArrow name="left" variant="line" /> {{ t(lang, 'post.prev') }}</span>
              <span class="pager-title">{{ prevNext.prev.title }}</span>
            </RouterLink>
            <RouterLink
              v-if="prevNext.next"
              :to="`/${lang}/posts/${prevNext.next.slug}`"
              class="pager-item next"
            >
              <span class="pager-label">{{ t(lang, 'post.next') }} <NavArrow name="right" variant="line" /></span>
              <span class="pager-title">{{ prevNext.next.title }}</span>
            </RouterLink>
          </div>

          <section v-if="related.length" class="related">
            <div class="related-head">
              <span class="related-kicker">KEEP READING</span>
              <h2 class="block-title">{{ t(lang, 'post.related') }}</h2>
            </div>
            <div class="related-list">
              <PostCard v-for="item in related" :key="item.slug" :post="item" variant="compact" />
            </div>
          </section>

          <CommentSection :page-key="post.slug" :lang="lang" collapsible />
        </footer>
      </div>

      <aside v-if="post.toc.length > 1" class="side">
        <TocNav :items="post.toc" :label="t(lang, 'common.toc')" />
      </aside>
    </div>

    <button
      v-if="post.toc.length > 1"
      type="button"
      class="toc-fab"
      :class="{ 'is-hidden': !toolsVisible }"
      @click="tocOpen = true"
    >
      {{ t(lang, 'common.toc') }}
    </button>

    <Transition name="fade">
      <div v-if="lightbox" class="lightbox" @click.self="lightbox = ''">
        <img :src="lightbox" alt="" />
        <button type="button" class="lightbox-close" @click="lightbox = ''">{{ t(lang, 'nav.close') }}</button>
      </div>
    </Transition>

    <Transition name="sheet">
      <div v-if="tocOpen" class="sheet-mask" @click.self="tocOpen = false">
        <div class="sheet">
          <div class="sheet-head">
            <span>{{ t(lang, 'common.toc') }}</span>
            <button type="button" @click="tocOpen = false">{{ t(lang, 'nav.close') }}</button>
          </div>
          <TocNav :items="post.toc" label="" class="sheet-toc" @click="tocOpen = false" />
        </div>
      </div>
    </Transition>

    <button class="back-top" type="button" :class="{ 'is-visible': showTop && toolsVisible }" :aria-label="t(lang, 'common.backTop')" :tabindex="showTop && toolsVisible ? 0 : -1" @click="backTop">
      <NavArrow name="up" variant="line" :size="17" />
    </button>
  </div>

  <div v-else class="page container missing">
    <p class="page-kicker"><span class="dot" />NOT FOUND</p>
    <h1 class="page-title">{{ t(lang, 'notFound.title') }}</h1>
    <p class="page-desc">{{ t(lang, 'post.noTranslation') }}</p>
    <button type="button" class="btn" @click="goBack">{{ t(lang, 'common.backHome') }}</button>
  </div>
  </div>
</template>

<style scoped>
/* ——— Article shell ——— */
.article-page {
  position: relative;
}

.progress {
  position: fixed;
  top: var(--header-total-h);
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--accent-strong), var(--accent));
  box-shadow: 0 0 12px var(--glow);
  transform-origin: 0 50%;
  z-index: 95;
  transition: transform 80ms linear;
}

.wrap {
  max-width: 1120px;
  margin: 0 auto;
  padding: 40px 32px 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) var(--toc-width);
  gap: 56px;
  align-items: start;
}

.main {
  min-width: 0;
  padding: 40px 44px 72px;
  background: var(--glass);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-panel);
  box-shadow: var(--glass-shadow);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.18);
  backdrop-filter: blur(var(--glass-blur)) saturate(1.18);
}

.crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-bottom: 32px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.crumbs a {
  position: relative;
  transition: color 160ms linear;
}

/* 页内小字链接点击区补到 44px */
.crumbs a::after,
.lang-switch::after,
.author-links a::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -12px;
  bottom: -12px;
}

.crumbs a:hover {
  color: var(--accent);
}

.sep {
  color: var(--border-strong);
}

.current {
  max-width: 320px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.head {
  max-width: 100%;
  padding-bottom: 8px;
}

.title {
  margin-top: 20px;
  font-family: var(--font-serif);
  font-size: clamp(30px, 3.2vw, 40px);
  font-weight: 600;
  line-height: 1.26;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.summary {
  max-width: 34em;
  margin-top: 22px;
  font-family: var(--font-serif);
  font-size: var(--fs-lg);
  line-height: 1.8;
  color: var(--text-secondary);
  text-wrap: pretty;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.meta .dot {
  color: var(--border-strong);
}

.meta .reprint {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border: 1px solid var(--accent);
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: var(--fs-xs);
  letter-spacing: 0.12em;
}

.reprint-note {
  max-width: var(--prose);
  margin: 20px 0 0;
  padding: 10px 0 10px 14px;
  border-left: 2px solid var(--accent);
  font-size: var(--fs-sm, 13px);
  line-height: 1.7;
  color: var(--text-muted);
}

.lang-switch {
  position: relative;
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  text-align: left;
  color: var(--text-muted);
  transition: color 160ms linear;
}

.lang-switch:hover {
  color: var(--accent);
}

.cover {
  max-width: 100%;
  margin: 32px 0 40px;
}

.md-body {
  max-width: var(--prose);
  margin-top: 44px;
}

.md-body.has-cover {
  margin-top: 0;
}

.article-actions {
  display: flex;
  align-items: center;
  margin-top: 36px;
  padding-top: 24px;
  border-top: 1px solid var(--border-subtle);
}

.tail {
  max-width: var(--prose);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  margin: 64px 0 0;
  padding: 0;
}

.author {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 36px;
  padding: 24px 0;
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
}

.author-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  filter: saturate(0.85);
  flex-shrink: 0;
}

.author-name {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.author-desc {
  margin-top: 3px;
  font-size: 12px;
  color: var(--text-secondary);
}

.author-links {
  display: flex;
  gap: 16px;
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.author-links a {
  position: relative;
}

.author-links a:hover {
  color: var(--accent);
}

.license {
  margin-top: 20px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  line-height: 1.8;
  letter-spacing: 0.03em;
  color: var(--text-muted);
}

.pager {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  margin-top: 64px;
  padding-top: 24px;
  border-top: 1px solid var(--border-subtle);
}

.pager-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-subtle);
  transition: border-color 160ms linear;
}

.pager-item:hover {
  border-bottom-color: var(--accent);
}

.pager-item.next {
  grid-column: 2;
  text-align: right;
  align-items: flex-end;
}

.pager-item:only-child {
  grid-column: 1 / -1;
}

.pager-item:only-child.next {
  grid-column: 1 / -1;
  text-align: right;
  align-items: flex-end;
}

.pager-label {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.pager-title {
  font-size: 19px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.02em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 160ms linear;
}

.pager-item:hover .pager-title {
  color: var(--accent);
}

.related {
  margin-top: 72px;
}

.related-head {
  display: flex;
  align-items: baseline;
  gap: 16px;
  margin-bottom: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--border-subtle);
}

.related-kicker {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.18em;
  color: var(--accent);
}

.block-title {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.related-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.side {
  /* 目录与文章标题齐平，而不是贴卡片顶端 */
  padding-top: 108px;
  /* grid 默认 align-items:start 会让侧栏高度塌成内容高，
     sticky 的 .toc 就没有可滚动的行程；撑满行高后才能真正吸顶 */
  align-self: stretch;
}

.toc-fab {
  position: fixed;
  right: 20px;
  bottom: calc(86px + var(--player-offset, 0px));
  display: none;
  align-items: center;
  justify-content: center;
  height: 42px;
  padding: 0 16px;
  border-radius: 999px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-primary);
  box-shadow: var(--shadow-float);
  z-index: 80;
  transition: bottom 240ms var(--ease), background-color 160ms linear,
    opacity 220ms linear, transform 220ms var(--ease);
}

.toc-fab.is-hidden {
  opacity: 0;
  transform: translateY(8px);
  pointer-events: none;
}

.sheet-mask {
  position: fixed;
  inset: 0;
  background: var(--scrim);
  z-index: 250;
  display: flex;
  align-items: flex-end;
}

.sheet {
  width: 100%;
  background: var(--bg-elevated);
  border-top: 1px solid var(--border-strong);
  padding: 20px 20px calc(24px + env(safe-area-inset-bottom));
  max-height: 70vh;
  overflow-y: auto;
}

.sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.1em;
  color: var(--text-secondary);
}

.sheet-head button {
  min-height: 36px;
  padding: 0 6px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
  transition: color 160ms linear;
}

.sheet-head button:hover {
  color: var(--accent);
}

.sheet-toc {
  margin-top: 8px;
}

.sheet-toc :deep(.toc),
:deep(.toc.sheet-toc) {
  position: static;
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

.sheet-toc :deep(.toc-link),
:deep(.sheet-toc .toc-link) {
  padding-top: 13px;
  padding-bottom: 13px;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 15px;
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 200ms linear;
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.back-top {
  position: fixed;
  right: 20px;
  bottom: calc(24px + var(--player-offset, 0px));
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  box-shadow: var(--shadow-float);
  z-index: 80;
  opacity: 0;
  transform: translateY(8px);
  pointer-events: none;
  transition: color 160ms linear, border-color 160ms linear,
    bottom 240ms var(--ease), opacity 220ms linear, transform 220ms var(--ease);
}

.back-top .nav-arrow {
  margin-left: 0;
}

.back-top.is-visible {
  opacity: 1;
  transform: none;
  pointer-events: auto;
}

.back-top:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.lightbox {
  position: fixed;
  inset: 0;
  z-index: 400;
  background: rgba(4, 8, 18, 0.94);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
}

.lightbox img {
  max-width: 100%;
  max-height: 88vh;
  border-radius: var(--radius-img);
}

.lightbox-close {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 5px 12px;
  border: 1px solid rgba(241, 237, 228, 0.3);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: rgba(241, 237, 228, 0.8);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 160ms linear;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.missing {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
}

.missing .page-title {
  margin-bottom: 4px;
}

@media (max-width: 1023px) {
  .wrap {
    grid-template-columns: minmax(0, 1fr);
    max-width: 800px;
    padding-top: 28px;
  }
  .main {
    padding: 28px 26px 96px;
    border-radius: var(--radius-card);
  }
  .side {
    display: none;
  }
  .toc-fab {
    display: inline-flex;
  }
  .related-list {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }
}

@media (max-width: 639px) {
  .wrap {
    padding: 14px 12px 0;
  }
  .main {
    padding: 22px 17px 96px;
    border-radius: var(--radius-card);
  }
  .crumbs {
    margin-bottom: 24px;
    font-size: var(--fs-xs);
  }
  .head {
    padding-bottom: 32px;
  }
  .title {
    margin-top: 18px;
    font-size: clamp(24px, 7vw, 30px);
  }
  .summary {
    margin-top: 18px;
    font-size: 16px;
  }
  .meta {
    margin-top: 22px;
    gap: 6px;
    font-size: var(--fs-xs);
  }
  .lang-switch {
    width: 100%;
    margin-left: 0;
    margin-top: 6px;
  }
  .cover {
    margin: 28px 0 36px;
  }
  .md-body {
    margin-top: 36px;
  }
  .pager {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    margin-top: 48px;
  }
  .pager-item.next {
    grid-column: 1;
    text-align: left;
    align-items: flex-start;
  }
  .author {
    flex-wrap: wrap;
  }
  .author-links {
    width: 100%;
    margin-left: 68px;
  }
  .related {
    margin-top: 56px;
  }
}
</style>

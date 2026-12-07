<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { listPosts } from '../lib/content'
import { t, formatDate } from '../lib/i18n'
import type { Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const props = defineProps<{ lang: Lang }>()
const route = useRoute()

const latest = computed(() => listPosts(props.lang)[0])
const year = new Date().getFullYear()
const hideCta = computed(() => /^\/(zh|en)\/(about|contact)\/?$/.test(route.path))

function isCurrent(to: string): boolean {
  return route.path.replace(/\/$/, '') === to.replace(/\/$/, '')
}

interface FooterNavItem {
  key: string
  to: string
  label?: string
}

const nav = computed<FooterNavItem[]>(() => [
  { key: 'posts', to: `/${props.lang}/posts` },
  { key: 'galaxy', to: `/${props.lang}/galaxy` },
  { key: 'games', to: `/${props.lang}/games` },
  { key: 'music', to: `/${props.lang}/music` },
  { key: 'projects', to: `/${props.lang}/projects` },
  { key: 'guestbook', to: `/${props.lang}/guestbook` },
  { key: 'resources', to: `/${props.lang}/resources` },
  { key: 'about', to: `/${props.lang}/about` },
  { key: 'archive', to: `/${props.lang}/archive`, label: 'archive.title' }
])
</script>

<template>
  <footer class="site-footer" :class="{ 'no-cta': hideCta }">
    <div class="container">
      <div v-if="!hideCta" class="cta">
        <div class="cta-main">
          <p class="eyebrow"><span class="dot" />{{ t(lang, 'footer.ctaKicker') }}</p>
          <h2 class="cta-title">
            {{ t(lang, 'footer.ctaLine1') }}<br />
            <span>{{ t(lang, 'footer.ctaLine2') }}</span>
          </h2>
        </div>
        <div class="cta-side">
          <a class="cta-mail" href="mailto:2856890602@qq.com">
            <span>2856890602@qq.com</span>
            <span class="mail-arrow"><NavArrow name="up-right" variant="line" /></span>
          </a>
          <p class="cta-note">{{ t(lang, 'contact.desc') }}</p>
          <div class="cta-links">
            <a href="https://github.com/shixun926-dotcom" target="_blank" rel="noopener">GitHub <NavArrow name="up-right" variant="line" /></a>
            <RouterLink :to="`/${lang}/guestbook`">{{ t(lang, 'guestbook.title') }} <NavArrow name="up-right" variant="line" /></RouterLink>
            <a href="/feed.xml">RSS <NavArrow name="up-right" variant="line" /></a>
          </div>
        </div>
      </div>

      <div class="grid">
        <div class="col brand-col">
          <p class="brand-name">{{ t(lang, 'site.name') }}<span class="brand-en">STUDIO</span></p>
          <p class="brand-desc">{{ t(lang, 'footer.about') }}</p>
          <p class="brand-meta">{{ t(lang, 'site.location') }} · SINCE 2026</p>
          <p class="brand-credit">{{ t(lang, 'home.backgroundCredit') }}</p>
        </div>

        <div class="col">
          <p class="col-title">{{ t(lang, 'footer.nav') }}</p>
          <RouterLink
            v-for="item in nav"
            :key="item.key"
            :to="item.to"
            class="link"
            :aria-current="isCurrent(item.to) ? 'page' : undefined"
          >
            {{ t(lang, item.label || 'nav.' + item.key) }}
          </RouterLink>
        </div>

        <div class="col">
          <p class="col-title">{{ t(lang, 'footer.social') }}</p>
          <a class="link" href="https://github.com/shixun926-dotcom" target="_blank" rel="noopener">GitHub</a>
          <a class="link" href="mailto:2856890602@qq.com">2856890602@qq.com</a>
          <RouterLink :to="`/${lang}/contact`" class="link">{{ t(lang, 'contact.title') }}</RouterLink>
        </div>

        <div class="col">
          <p class="col-title">{{ t(lang, 'footer.subscribe') }}</p>
          <a class="link" href="/feed.xml">RSS</a>
          <p class="updated">
            <span>{{ t(lang, 'footer.updated') }}</span>
            <span>{{ latest ? formatDate(lang, latest.date) : '—' }}</span>
          </p>
        </div>
      </div>

      <div class="wordmark" aria-hidden="true">
        <span class="wordmark-cn">文和</span>
        <span class="wordmark-mid">PUBLIC NOTEBOOK — 2026</span>
        <span class="wordmark-latin">WENHE</span>
      </div>

      <div class="bottom">
        <span>© {{ year }} {{ t(lang, 'site.name') }}</span>
        <span class="sep">·</span>
        <span>CC BY-NC-SA 4.0</span>
        <span class="sep">·</span>
        <span>{{ t(lang, 'site.location') }}</span>
        <span class="sep">·</span>
        <span>wenheblue.cn</span>
      </div>

      <p class="legal">
        <a
          class="legal-link"
          href="https://beian.miit.gov.cn/"
          target="_blank"
          rel="noopener noreferrer"
        >皖ICP备2026026476号-2</a>
        <span class="sep">·</span>
        <span>主办单位 {{ t(lang, 'site.owner') }}</span>
      </p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: 96px;
  border-top: 1px solid var(--glass-border);
  background: var(--footer-bg);
  padding-top: 80px;
  padding-bottom: 84px;
  overflow: hidden;
}

.cta {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
  gap: 64px;
  align-items: end;
  padding-bottom: 72px;
  border-bottom: 1px solid var(--border-subtle);
}

.cta-title {
  margin-top: 24px;
  font-size: clamp(46px, 6vw, 88px);
  font-weight: 600;
  line-height: 0.98;
  letter-spacing: -0.045em;
}

.cta-title span {
  color: var(--accent);
}

.cta-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 6px;
}

.cta-mail {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  width: fit-content;
  font-size: clamp(19px, 2vw, 27px);
  font-weight: 500;
  letter-spacing: -0.02em;
  border-bottom: 1px solid var(--border-strong);
  padding-bottom: 6px;
  transition: color 160ms linear, border-color 160ms linear;
}

.cta-mail:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.mail-arrow {
  font-size: 0.75em;
  color: var(--text-muted);
}

.cta-note {
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-muted);
  max-width: 340px;
}

.cta-links {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 6px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.cta-links a {
  position: relative;
  transition: color 160ms linear;
}

.cta-links a::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -12px;
  bottom: -12px;
}

.cta-links a:hover {
  color: var(--accent);
}

.grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 32px;
  padding: 56px 0 40px;
}

.no-cta {
  padding-top: 48px;
  margin-top: 80px;
}

.no-cta .grid {
  padding-top: 0;
}

.col {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.brand-col {
  gap: 14px;
}

.brand-name {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.brand-en {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.16em;
  color: var(--text-muted);
}

.brand-desc {
  font-size: 13px;
  line-height: 1.75;
  color: var(--text-secondary);
  max-width: 260px;
}

.brand-meta {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.1em;
  color: var(--text-muted);
}

.brand-credit {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  line-height: 1.7;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  opacity: 0.8;
}

.col-title {
  margin-bottom: 5px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.link {
  position: relative;
  width: fit-content;
  font-size: 13px;
  color: var(--text-secondary);
  transition: color 160ms linear;
}

/* 页脚文字链接视觉不变，点击区补到 44px */
.link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -12px;
  bottom: -12px;
}

.link:hover {
  color: var(--accent);
}

.updated {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.wordmark {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 24px;
  margin: 24px 0 12px;
  font-family: var(--font-display);
  font-size: clamp(72px, 14vw, 190px);
  font-weight: 600;
  line-height: 0.78;
  letter-spacing: -0.06em;
  white-space: nowrap;
  color: transparent;
  -webkit-text-stroke: 1px var(--border-strong);
  user-select: none;
}

.wordmark-latin {
  font-family: var(--font-mono);
  font-size: 0.22em;
  font-weight: 400;
  letter-spacing: 0.18em;
  -webkit-text-stroke-width: 0.8px;
}

.wordmark-mid {
  align-self: center;
  font-family: var(--font-mono);
  font-size: 0.06em;
  font-weight: 400;
  letter-spacing: 0.18em;
  color: var(--text-muted);
  -webkit-text-stroke: 0;
  white-space: nowrap;
}

.bottom {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 20px;
  border-top: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.sep {
  color: var(--border-strong);
}

/* 备案信息：法定必须展示，全站页脚常驻 */
.legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.legal-link {
  position: relative;
  color: var(--text-secondary);
  transition: color 160ms linear;
}

.legal-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -12px;
  bottom: -12px;
}

.legal-link:hover {
  color: var(--accent);
}

@media (max-width: 1023px) {
  .cta {
    grid-template-columns: minmax(0, 1fr);
    gap: 32px;
    padding-bottom: 56px;
  }
  .grid {
    grid-template-columns: 1fr 1fr;
    gap: 32px 24px;
  }
}

@media (max-width: 639px) {
  .site-footer {
    margin-top: 80px;
    padding-top: 56px;
  }
  .cta {
    padding-bottom: 44px;
  }
  .cta-title {
    margin-top: 18px;
  }
  .grid {
    grid-template-columns: 1fr 1fr;
    padding: 40px 0 32px;
  }
  .brand-col {
    grid-column: 1 / -1;
  }
  .wordmark {
    font-size: 22vw;
    margin-top: 32px;
  }
  .wordmark-mid,
  .wordmark-latin {
    display: none;
  }
  .bottom {
    line-height: 1.8;
  }
}
</style>

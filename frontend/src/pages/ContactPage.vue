<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const copied = ref(false)

usePageMeta(t(lang.value, 'contact.title'), t(lang.value, 'contact.desc'))

async function copyEmail() {
  try {
    await navigator.clipboard.writeText('2856890602@qq.com')
    copied.value = true
    window.setTimeout(() => (copied.value = false), 1800)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="page container contact">
    <div class="glow" aria-hidden="true" />

    <header class="contact-head">
      <p class="page-kicker"><span class="dot" />CONTACT — EMAIL</p>
      <h1 class="title">
        {{ t(lang, 'footer.ctaLine1') }}<br />
        <span>{{ t(lang, 'footer.ctaLine2') }}</span>
      </h1>
      <p class="desc">{{ t(lang, 'contact.desc') }}</p>
    </header>

    <div class="mail-block">
      <p class="label">{{ t(lang, 'contact.email') }}</p>
      <div class="mail-row">
        <a href="mailto:2856890602@qq.com" class="mail">2856890602@qq.com</a>
        <button type="button" class="copy" @click="copyEmail">
          {{ copied ? t(lang, 'contact.copied') : t(lang, 'contact.copy') }}
        </button>
      </div>
    </div>

    <div class="grid">
      <div class="item">
        <p class="label">{{ t(lang, 'contact.github') }}</p>
        <a href="https://github.com/shixun926-dotcom" target="_blank" rel="noopener" class="value link">
          github.com/shixun926-dotcom <NavArrow name="up-right" variant="line" />
        </a>
      </div>

      <div class="item">
        <p class="label">{{ t(lang, 'contact.guestbook') }}</p>
        <RouterLink :to="`/${lang}/guestbook`" class="value link">{{ t(lang, 'guestbook.title') }} <NavArrow name="up-right" variant="line" /></RouterLink>
      </div>

      <div class="item">
        <p class="label">RSS</p>
        <a href="/feed.xml" class="value link">{{ t(lang, 'home.rss') }} <NavArrow name="up-right" variant="line" /></a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.contact {
  position: relative;
  overflow: hidden;
  min-height: 70vh;
}

.glow {
  position: absolute;
  top: -240px;
  right: -180px;
  width: 640px;
  height: 640px;
  background: radial-gradient(circle, var(--glow) 0%, transparent 64%);
  filter: blur(26px);
  pointer-events: none;
}

.contact-head {
  position: relative;
  z-index: 1;
  padding-top: 24px;
}

.title {
  margin-top: 28px;
  font-size: clamp(56px, 9vw, 132px);
  font-weight: 600;
  line-height: 0.94;
  letter-spacing: -0.055em;
}

.title span {
  color: var(--accent);
}

.desc {
  max-width: 480px;
  margin-top: 26px;
  font-size: 15px;
  line-height: 1.8;
  color: var(--text-secondary);
}

.mail-block {
  position: relative;
  z-index: 1;
  margin-top: 80px;
  padding-top: 24px;
  border-top: 1px solid var(--border-subtle);
}

.label {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.mail-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
  margin-top: 16px;
}

.mail {
  font-size: clamp(26px, 4.4vw, 54px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.04em;
  border-bottom: 1px solid var(--border-strong);
  padding-bottom: 4px;
  transition: color 180ms linear, border-color 180ms linear;
}

.mail:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.copy {
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  color: var(--text-secondary);
  transition: color 160ms linear, border-color 160ms linear;
}

.copy:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px;
  margin-top: 72px;
  padding: 28px 0;
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
}

.item {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.value {
  font-size: 15px;
  line-height: 1.6;
  color: var(--text-primary);
  word-break: break-word;
}

.link {
  width: fit-content;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 3px;
  transition: color 160ms linear, border-color 160ms linear;
}

.link:hover {
  color: var(--accent);
  border-color: var(--accent);
}

@media (max-width: 767px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    margin-top: 56px;
  }
  .mail-block {
    margin-top: 56px;
  }
  .mail-row {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
  }
}
</style>

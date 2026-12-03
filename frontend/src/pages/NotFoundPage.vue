<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

usePageMeta(t(lang.value, 'notFound.title'), t(lang.value, 'notFound.desc'))
</script>

<template>
  <div class="page container notfound">
    <div class="glow" aria-hidden="true" />

    <p class="page-kicker"><span class="dot" />404 — LOST SIGNAL</p>
    <p class="code">404</p>

    <h1 class="title">{{ t(lang, 'notFound.title') }}</h1>
    <p class="desc">{{ t(lang, 'notFound.desc') }}</p>

    <div class="actions">
      <RouterLink :to="`/${lang}`" class="btn">{{ t(lang, 'common.backHome') }}</RouterLink>
      <RouterLink :to="`/${lang}/posts`" class="btn btn-ghost">{{ t(lang, 'posts.title') }}</RouterLink>
      <RouterLink :to="`/${lang}/search`" class="text-link">{{ t(lang, 'search.title') }} <NavArrow name="up-right" variant="line" /></RouterLink>
    </div>
  </div>
</template>

<style scoped>
.notfound {
  position: relative;
  overflow: hidden;
  padding-top: 64px;
  padding-bottom: 160px;
}

.glow {
  position: absolute;
  top: -260px;
  right: -160px;
  width: 680px;
  height: 680px;
  background: radial-gradient(circle, var(--glow) 0%, transparent 64%);
  filter: blur(26px);
  pointer-events: none;
}

.code {
  position: relative;
  z-index: 1;
  margin-top: 24px;
  font-size: clamp(140px, 28vw, 380px);
  font-weight: 600;
  line-height: 0.72;
  letter-spacing: -0.08em;
  color: transparent;
  -webkit-text-stroke: 1px var(--border-strong);
  user-select: none;
}

.title {
  position: relative;
  z-index: 1;
  margin-top: 8px;
  font-size: clamp(32px, 4.4vw, 56px);
  font-weight: 600;
  letter-spacing: -0.03em;
}

.desc {
  position: relative;
  z-index: 1;
  margin-top: 16px;
  max-width: 440px;
  font-size: 15px;
  line-height: 1.8;
  color: var(--text-secondary);
}

.actions {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 36px;
}

.text-link {
  margin-left: 8px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
  transition: color 160ms linear;
}

.text-link:hover {
  color: var(--accent);
}

@media (max-width: 639px) {
  .notfound {
    padding-top: 32px;
    padding-bottom: 100px;
  }
  .code {
    margin-top: 20px;
  }
}
</style>

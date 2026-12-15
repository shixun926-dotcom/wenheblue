<script setup lang="ts">
import { onMounted, ref } from 'vue'
import NavArrow from './NavArrow.vue'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

const props = defineProps<{ lang: Lang }>()

/**
 * 动效实验室是独立的零依赖静态站（public/ui-lab），
 * 用 iframe 装载而不是编译进 Vue bundle：
 * 站点体积不增加，样式天然隔离，108 组按需在自己内部加载。
 */
const LAB = '/ui-lab/index.html?embed=1'
const REPO = 'https://github.com/shixun926-dotcom/motion-lab'

const loaded = ref(false)
const frame = ref<HTMLIFrameElement | null>(null)

onMounted(() => {
  // iframe 内部是深色展台，与本页主题互不影响
  frame.value?.addEventListener('load', () => (loaded.value = true))
})
</script>

<template>
  <section class="lab" aria-labelledby="lab-title">
    <header class="lab-bar">
      <div class="lab-id">
        <span class="dot" />
        <h2 id="lab-title">{{ t(props.lang, 'projects.lab.eyebrow') }}</h2>
        <span class="lab-note">{{ t(props.lang, 'projects.lab.note') }}</span>
      </div>
      <div class="lab-links">
        <a :href="REPO" target="_blank" rel="noopener">
          {{ t(props.lang, 'projects.lab.repo') }} <NavArrow name="up-right" variant="line" />
        </a>
        <a :href="LAB.replace('?embed=1', '')" target="_blank" rel="noopener">
          {{ t(props.lang, 'projects.lab.newWindow') }} <NavArrow name="up-right" variant="line" />
        </a>
      </div>
    </header>

    <div class="lab-stage">
      <p v-if="!loaded" class="lab-loading">{{ t(props.lang, 'projects.lab.loading') }}</p>
      <iframe
        ref="frame"
        :src="LAB"
        :class="{ ready: loaded }"
        title="motion-lab · 108 组 UI 交互动效"
        loading="eager"
        allow="clipboard-write"
      />
    </div>
  </section>
</template>

<style scoped>
.lab {
  margin: 56px 0 0;
}

.lab-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px 24px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-subtle);
}

.lab-id {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
  transform: translateY(-2px);
}

h2 {
  margin: 0;
  white-space: nowrap;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 400;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-primary);
}

.lab-note {
  font-size: 12.5px;
  color: var(--text-muted);
}

.lab-links {
  display: flex;
  gap: 18px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.04em;
}

.lab-links a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding-bottom: 2px;
  border-bottom: 1px solid var(--border-strong);
  color: var(--text-secondary);
}

.lab-links a:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.lab-stage {
  position: relative;
  margin-top: 16px;
  border: 1px solid var(--border-subtle);
  border-radius: 14px;
  overflow: hidden;
  background: #070707;
  /* 深色展台内部自带滚动，这里只固定外框高度 */
  height: clamp(560px, calc(100svh - var(--header-total-h) - 96px), 820px);
}

.lab-loading {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.1em;
  color: #5c5c5c;
}

iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  opacity: 0;
  transition: opacity 320ms ease;
}

iframe.ready {
  opacity: 1;
}

@media (max-width: 767px) {
  .lab {
    margin-top: 40px;
  }

  .lab-note {
    flex-basis: 100%;
    order: 3;
  }

  .lab-stage {
    height: clamp(480px, 74svh, 640px);
    border-radius: 10px;
  }
}
</style>

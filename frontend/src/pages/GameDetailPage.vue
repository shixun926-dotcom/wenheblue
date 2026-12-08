<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getGame } from '../lib/games'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const slug = computed(() => String(route.params.slug || ''))
const game = computed(() => getGame(lang.value, slug.value))

const stage = ref<HTMLDivElement | null>(null)
const loaded = ref(false)
const reloadKey = ref(0)
const isFullscreen = ref(false)
// 触屏设备命中键鼠游戏时先给出提示，避免「点开却无法操作」
const isTouch = ref(false)
const needsKeyboard = computed(() => game.value?.input === 'keyboard' && isTouch.value)

function reload() {
  loaded.value = false
  reloadKey.value += 1
}

async function toggleFullscreen() {
  const node = stage.value
  if (!node) return
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await node.requestFullscreen()
  } catch {
    /* 用户拒绝或浏览器不支持时静默处理 */
  }
}

function onFullscreenChange() {
  isFullscreen.value = document.fullscreenElement === stage.value
}

onMounted(() => {
  isTouch.value = window.matchMedia('(hover: none) and (pointer: coarse)').matches
  document.addEventListener('fullscreenchange', onFullscreenChange)
})
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', onFullscreenChange))

usePageMeta(
  game.value?.title || t(lang.value, 'notFound.title'),
  game.value?.summary || '',
  game.value ? `/${lang.value}/games/${game.value.slug}` : undefined
)
</script>

<template>
  <div v-if="game" class="page container">
    <nav class="crumbs">
      <RouterLink :to="`/${lang}`">{{ t(lang, 'nav.home') }}</RouterLink>
      <span>/</span>
      <RouterLink :to="`/${lang}/games`">{{ t(lang, 'games.title') }}</RouterLink>
      <span>/</span>
      <span class="current">{{ game.title }}</span>
    </nav>

    <header class="head">
      <p class="page-kicker">
        <span class="dot" />
        {{ t(lang, 'games.status.' + game.status) }}
        <template v-if="game.addedAt"> — {{ t(lang, 'games.added') }} {{ game.addedAt }}</template>
      </p>
      <h1 class="title">{{ game.title }}</h1>
      <p class="summary">{{ game.summary }}</p>
      <ul v-if="game.tags.length" class="tags">
        <li v-for="tag in game.tags" :key="tag">{{ tag }}</li>
        <li class="tag-input" :class="`is-${game.input}`">
          {{ t(lang, game.input === 'keyboard' ? 'games.input.keyboard' : 'games.input.touch') }}
        </li>
      </ul>
    </header>

    <p v-if="needsKeyboard" class="input-notice glass" role="status">
      {{ t(lang, 'games.keyboardNotice') }}
    </p>

    <section v-if="game.playable && game.embed" class="stage-wrap">
      <div ref="stage" class="stage" :style="{ aspectRatio: game.aspect }">
        <iframe
          :key="reloadKey"
          :src="game.embed"
          :title="game.title"
          allow="fullscreen; autoplay; gamepad"
          allowfullscreen
          @load="loaded = true"
        />
        <div v-if="!loaded" class="loader">
          <span class="spinner" />
          {{ t(lang, 'games.loading') }}
        </div>
        <!-- 全屏时舞台外的工具栏不可见，必须在舞台内部提供退出入口 -->
        <button
          v-if="isFullscreen"
          type="button"
          class="fs-exit"
          @click="toggleFullscreen"
        >
          ✕ {{ t(lang, 'games.exitFullscreen') }}
        </button>
      </div>

      <div class="bar">
        <button type="button" @click="reload">{{ t(lang, 'games.reload') }}</button>
        <button type="button" @click="toggleFullscreen">
          {{ isFullscreen ? t(lang, 'games.exitFullscreen') : t(lang, 'games.fullscreen') }}
        </button>
        <a :href="game.embed" target="_blank" rel="noopener">{{ t(lang, 'games.openNew') }} <NavArrow name="up-right" variant="line" /></a>
        <RouterLink :to="`/${lang}/games`" class="back">{{ t(lang, 'games.back') }}</RouterLink>
      </div>
    </section>

    <section v-else-if="game.playable && game.external" class="stage-wrap">
      <a :href="game.external" target="_blank" rel="noopener" class="btn">{{ t(lang, 'games.play') }} <NavArrow name="up-right" variant="line" /></a>
    </section>

    <section v-else class="notice glass">
      <p>{{ t(lang, game.status === 'developing' ? 'games.developingHint' : 'games.comingHint') }}</p>
    </section>

    <p v-if="game.controls" class="controls">
      <span class="label">{{ t(lang, 'games.controls') }}</span>
      {{ game.controls }}
    </p>
  </div>

  <div v-else class="page container">
    <h1 class="page-title">{{ t(lang, 'notFound.title') }}</h1>
    <p class="page-desc">{{ t(lang, 'notFound.desc') }}</p>
    <RouterLink :to="`/${lang}/games`" class="btn">{{ t(lang, 'games.back') }}</RouterLink>
  </div>
</template>

<style scoped>
.crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 28px;
}

.crumbs a:hover {
  color: var(--accent);
}

.current {
  color: var(--text-secondary);
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.head {
  max-width: 720px;
}

.title {
  font-family: var(--font-serif);
  font-size: clamp(38px, 5vw, 64px);
  line-height: 1.08;
  letter-spacing: -0.02em;
  margin: 14px 0 0;
}

.summary {
  margin-top: 18px;
  font-size: 17px;
  line-height: 1.8;
  color: var(--text-secondary);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  margin: 20px 0 0;
  padding: 0;
}

.tags li {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  padding: 3px 8px;
}

.tags li.tag-input.is-keyboard {
  color: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 40%, transparent);
}

.input-notice {
  max-width: 720px;
  margin: 20px 0 0;
  padding: 12px 16px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
  border-left: 2px solid var(--accent);
}

.stage-wrap {
  margin-top: 40px;
}

.stage {
  position: relative;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  border-radius: 12px;
  overflow: hidden;
  background: #070c18;
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow);
}

.stage iframe {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.loader {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 13px;
  color: var(--text-secondary);
  background: rgba(7, 12, 24, 0.9);
}

.spinner {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1.5px solid var(--border-strong);
  border-top-color: var(--accent);
  animation: spin 900ms linear infinite;
}

.fs-exit {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 5;
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid rgba(242, 236, 221, 0.4);
  background: rgba(38, 30, 18, 0.75);
  color: #f2ecdd;
  font-size: 13px;
  letter-spacing: 1px;
  backdrop-filter: blur(4px);
}

.fs-exit:hover {
  border-color: var(--accent);
  color: var(--accent);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  max-width: 960px;
  margin: 14px auto 0;
  font-size: 12px;
  color: var(--text-muted);
}

.bar button,
.bar a {
  padding: 6px 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  font-size: 12px;
  color: var(--text-secondary);
  transition: color 160ms linear, border-color 160ms linear;
}

.bar button:hover,
.bar a:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.bar .back {
  margin-left: auto;
  border-color: transparent;
}

.controls {
  max-width: 960px;
  margin: 28px auto 0;
  font-size: 13px;
  color: var(--text-muted);
}

.controls .label {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-right: 10px;
  color: var(--text-secondary);
}

.notice {
  max-width: 720px;
  margin-top: 32px;
  padding: 20px 24px;
  font-size: 14px;
  color: var(--text-secondary);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  padding: 10px 18px;
  border-radius: 6px;
  background: var(--accent);
  color: var(--accent-contrast);
  font-size: 13px;
  font-weight: 500;
}

@media (max-width: 767px) {
  .stage {
    height: clamp(360px, 60vh, 620px);
    height: clamp(360px, 60svh, 620px);
    aspect-ratio: auto !important;
    border-radius: 10px;
  }
  .bar {
    gap: 8px;
  }
  .bar .back {
    margin-left: 0;
  }
}

.stage:fullscreen {
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  max-width: none;
  margin: 0;
  aspect-ratio: auto !important;
  border: 0;
  border-radius: 0;
}
</style>

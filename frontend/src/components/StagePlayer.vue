<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import CoverImage from './CoverImage.vue'
import { formatClock, stage, closeStage, applyPlatformEvent } from '../lib/stage'
import { currentTrack, player, playTrack, seek, setVolume, toggle } from '../lib/player'
import { listTracks } from '../lib/music'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

const frame = ref<HTMLIFrameElement | null>(null)
const root = ref<HTMLElement | null>(null)

// 播放区在列表下方：切换曲目后若它不在视野内，轻轻滚过去
watch(
  () => stage.track?.slug,
  async () => {
    await nextTick()
    const el = root.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.top > window.innerHeight - 160) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }
)

function onMessage(event: MessageEvent) {
  if (!event.origin.includes('bilibili.com')) return
  applyPlatformEvent(event.data)
}
window.addEventListener('message', onMessage)
onBeforeUnmount(() => window.removeEventListener('message', onMessage))

const track = computed(() => stage.track)

// 每次打开重新生成地址：t=0 从头发起，_v 让浏览器与播放器不复用上次会话
const videoSrc = computed(() => {
  const base = track.value?.platform?.embed || ''
  if (!base) return ''
  const joiner = base.includes('?') ? '&' : '?'
  return `${base}${joiner}t=0&_v=${stage.nonce}`
})

const isAudio = computed(() => Boolean(track.value?.src))
const queue = computed(() => listTracks(lang.value).filter((item) => item.local))

const sameAsAudio = computed(() => Boolean(track.value && currentTrack.value?.slug === track.value.slug))
const playing = computed(() => sameAsAudio.value && player.playing)

/** 自托管：进度来自全局 audio，可精确跳转 */
const audioTime = computed(() => (sameAsAudio.value ? player.currentTime : 0))
const audioTotal = computed(() => (sameAsAudio.value && player.duration > 0 ? player.duration : 0))
const audioPercent = computed(() =>
  audioTotal.value > 0 ? Math.min(100, (audioTime.value / audioTotal.value) * 100) : 0
)

/** 平台：只有平台上报进度时才画真实进度条 */
const platformPercent = computed(() =>
  stage.duration > 0 ? Math.min(100, (stage.currentTime / stage.duration) * 100) : 0
)

function toggleAudio() {
  const item = track.value
  if (!item) return
  if (!sameAsAudio.value) {
    playTrack(item, queue.value)
    return
  }
  toggle()
}

function onSeek(event: Event) {
  const value = Number((event.target as HTMLInputElement).value)
  if (isAudio.value) seek(value)
  else frame.value?.contentWindow?.postMessage({ type: 'seek', data: value }, 'https://player.bilibili.com')
}

function onVolume(event: Event) {
  setVolume(Number((event.target as HTMLInputElement).value))
}

function seekable(event: Event) {
  onSeek(event)
}
</script>

<template>
  <section v-if="track" ref="root" class="stage">
    <header class="stage-head">
      <span class="stage-live"><span class="dot" />ON AIR</span>
      <p class="stage-title">{{ track.title }}</p>
      <p class="stage-meta">
        {{ track.artist
        }}<template v-if="track.platform?.label"> · {{ track.platform.label }}</template>
      </p>
      <a v-if="track.platform?.url" class="stage-link" :href="track.platform.url" target="_blank" rel="noopener">
        {{ t(lang, 'music.openPlatform', { name: track.platform?.label || '—' }) }} <NavArrow name="up-right" variant="line" />
      </a>
      <button type="button" class="stage-close" :aria-label="t(lang, 'music.stop')" @click="closeStage">✕</button>
    </header>

    <div class="stage-body">
      <!-- 自托管：本站音频，进度条自己画 -->
      <template v-if="isAudio">
        <div class="stage-cover">
          <CoverImage :src="track.cover" :alt="track.title" :title="track.title" ratio="16/9" />
        </div>
      </template>

      <!-- 平台：内嵌播放器，位置固定在这里 -->
      <template v-else>
        <div class="stage-video">
          <iframe
            ref="frame"
            class="stage-frame"
            :src="videoSrc"
            :title="track.title"
            frameborder="0"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerpolicy="no-referrer-when-downgrade"
          />
        </div>
      </template>

      <div class="stage-controls">
        <button
          v-if="isAudio"
          type="button"
          class="ctrl-play"
          :aria-label="playing ? t(lang, 'music.pause') : t(lang, 'music.play')"
          @click="toggleAudio"
        >
          <svg v-if="!playing" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l12 7-12 7z" /></svg>
          <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
        </button>

        <!-- 自托管进度条 -->
        <template v-if="isAudio">
          <span class="ctrl-time">{{ formatClock(audioTime) }}</span>
          <input
            class="ctrl-range"
            type="range"
            min="0"
            :max="audioTotal || 0.1"
            step="0.1"
            :value="audioTime"
            :style="{ '--pct': audioPercent + '%' }"
            :aria-label="t(lang, 'music.dockSeek')"
            @input="seekable"
          />
          <span class="ctrl-time">{{ formatClock(audioTotal) }}</span>
          <input
            class="ctrl-volume"
            type="range"
            min="0"
            max="1"
            step="0.01"
            :value="player.volume"
            :aria-label="t(lang, 'music.volume')"
            @input="onVolume"
          />
        </template>

        <!-- 平台：有上报则画，无上报则说明由平台控制 -->
        <template v-else-if="stage.live">
          <span class="ctrl-time">{{ formatClock(stage.currentTime) }}</span>
          <input
            class="ctrl-range"
            type="range"
            min="0"
            :max="stage.duration || 1"
            step="1"
            :value="stage.currentTime"
            :style="{ '--pct': platformPercent + '%' }"
            @input="seekable"
          />
          <span class="ctrl-time">{{ formatClock(stage.duration) }}</span>
        </template>

        <p v-else class="ctrl-hint">{{ t(lang, 'music.stageHint') }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.stage {
  margin-top: 32px;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
  overflow: hidden;
}

.stage-head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-subtle);
}

.stage-live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.12em;
  color: var(--accent);
  flex-shrink: 0;
}

.stage-live .dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
}

.stage-title {
  font-size: 14px;
  font-weight: 500;
}

.stage-meta {
  font-size: 12px;
  color: var(--text-muted);
}

.stage-link {
  margin-left: auto;
  font-size: var(--fs-xs);
  color: var(--text-muted);
  transition: color 120ms linear;
}

.stage-link:hover {
  color: var(--accent);
}

.stage-close {
  width: 24px;
  height: 24px;
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  color: var(--text-muted);
  font-size: var(--fs-xs);
  flex-shrink: 0;
}

.stage-close:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.stage-body {
  padding: 16px;
}

.stage-video,
.stage-cover {
  max-width: 640px;
  border-radius: 6px;
  overflow: hidden;
  background: #000;
}

.stage-frame {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  height: auto;
  border: 0;
}

.stage-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  max-width: 640px;
}

.ctrl-play {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  color: var(--text-primary);
  flex-shrink: 0;
}

.ctrl-play:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.ctrl-time {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.ctrl-range {
  flex: 1;
  height: 3px;
  appearance: none;
  border-radius: 2px;
  cursor: pointer;
  background: linear-gradient(
    to right,
    var(--accent) 0%,
    var(--accent) var(--pct, 0%),
    var(--border-strong) var(--pct, 0%),
    var(--border-strong) 100%
  );
}

.ctrl-range::-webkit-slider-thumb {
  appearance: none;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--accent);
  border: 2px solid var(--bg-base);
}

.ctrl-volume {
  width: 72px;
  height: 3px;
  appearance: none;
  border-radius: 2px;
  background: var(--border-strong);
  cursor: pointer;
  flex-shrink: 0;
}

.ctrl-volume::-webkit-slider-thumb {
  appearance: none;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--text-secondary);
}

.ctrl-hint {
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

@media (max-width: 767px) {
  .stage-head {
    flex-wrap: wrap;
    gap: 6px 10px;
  }
  .stage-link {
    order: 4;
    margin-left: 0;
  }
  .stage-close {
    margin-left: auto;
    order: 3;
  }
  .stage-body {
    padding: 12px;
  }
  .stage-controls {
    flex-wrap: wrap;
  }
  .ctrl-volume {
    display: none;
  }
}
</style>

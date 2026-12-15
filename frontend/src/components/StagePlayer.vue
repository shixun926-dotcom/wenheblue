<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute } from 'vue-router'
import CoverImage from './CoverImage.vue'
import { formatClock, stage, applyPlatformEvent } from '../lib/stage'
import { currentTrack, player, playTrack, seek, setVolume, toggle } from '../lib/player'
import { listTracks } from '../lib/music'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

const props = defineProps<{ startAt: number }>()
const emit = defineEmits<{ loaded: [] }>()

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

const frame = ref<HTMLIFrameElement | null>(null)

function onMessage(event: MessageEvent) {
  if (event.source !== frame.value?.contentWindow || event.origin !== 'https://player.bilibili.com') return
  applyPlatformEvent(event.data)
}
window.addEventListener('message', onMessage)
onBeforeUnmount(() => window.removeEventListener('message', onMessage))

const track = computed(() => stage.track)

// 只在切歌或恢复播放时生成新地址
const videoSrc = computed(() => {
  const base = track.value?.platform?.embed || ''
  if (!base) return ''
  const joiner = base.includes('?') ? '&' : '?'
  return `${base}${joiner}t=${Math.floor(props.startAt)}&_v=${stage.nonce}`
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
  <section v-if="track" class="stage">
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
            :key="stage.nonce"
            @load="emit('loaded')"
            class="stage-frame"
            :src="videoSrc"
            :title="track.title"
            frameborder="0"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerpolicy="no-referrer-when-downgrade"
          />
        </div>
      </template>

      <div v-if="isAudio || stage.live" class="stage-controls">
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
            :aria-label="t(lang, 'music.dockSeek')"
            :value="stage.currentTime"
            :style="{ '--pct': platformPercent + '%' }"
            @input="seekable"
          />
          <span class="ctrl-time">{{ formatClock(stage.duration) }}</span>
        </template>

      </div>
    </div>
  </section>
</template>

<style scoped>
.stage-video,
.stage-cover {
  width: 100%;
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
  width: 100%;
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

@media (max-width: 767px) {
  .stage-controls {
    flex-wrap: wrap;
  }
  .ctrl-volume {
    display: none;
  }
}
</style>

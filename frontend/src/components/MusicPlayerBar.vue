<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { currentTrack, next, player, prev, seek, setVolume, stop, toggle } from '../lib/player'
import { formatTime } from '../lib/music'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const track = currentTrack

watch(
  () => player.active,
  (active) => {
    document.body.style.paddingBottom = active ? '104px' : ''
    // 供页面内的浮动按钮（返回顶部、目录）让出播放条的高度
    document.documentElement.style.setProperty('--player-offset', active ? '104px' : '0px')
  }
)

onBeforeUnmount(() => {
  document.body.style.paddingBottom = ''
  document.documentElement.style.removeProperty('--player-offset')
})

const progress = computed(() => {
  if (!player.duration) return 0
  return Math.min(100, (player.currentTime / player.duration) * 100)
})

function onSeek(event: Event) {
  const value = Number((event.target as HTMLInputElement).value)
  seek((value / 100) * player.duration)
}

function onVolume(event: Event) {
  setVolume(Number((event.target as HTMLInputElement).value) / 100)
}
</script>

<template>
  <Transition name="player">
    <div v-if="player.active && track" class="player-bar" role="region" :aria-label="t(lang, 'music.playing')">
      <div class="bar-inner">
        <div class="now">
          <span class="disc" :class="{ spinning: player.playing }">
            <span class="disc-dot" />
          </span>
          <div class="now-text">
            <p class="now-title">{{ track.title }}</p>
            <p class="now-meta">{{ track.artist }}<template v-if="track.license"> · {{ track.license }}</template></p>
          </div>
        </div>

        <div class="controls">
          <button type="button" :aria-label="t(lang, 'music.prev')" @click="prev">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h2v14H7zM19 5v14l-9-7z" /></svg>
          </button>
          <button type="button" class="main" :aria-label="player.playing ? t(lang, 'music.pause') : t(lang, 'music.play')" @click="toggle">
            <svg v-if="!player.playing" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l12 7-12 7z" /></svg>
            <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
          </button>
          <button type="button" :aria-label="t(lang, 'music.next')" @click="next">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M15 5h2v14h-2zM5 5l9 7-9 7z" /></svg>
          </button>
        </div>

        <div class="timeline">
          <span class="time">{{ formatTime(player.currentTime) }}</span>
          <span class="track-line">
            <span class="track-fill" :style="{ width: progress + '%' }" />
            <input
              type="range"
              min="0"
              max="100"
              step="0.5"
              :value="progress"
              :aria-label="t(lang, 'music.playing')"
              @input="onSeek"
            />
          </span>
          <span class="time">{{ formatTime(player.duration) }}</span>
        </div>

        <div class="extra">
          <label class="volume">
            <span class="sr-only">{{ t(lang, 'music.volume') }}</span>
            <input
              type="range"
              min="0"
              max="100"
              :value="Math.round(player.volume * 100)"
              :aria-label="t(lang, 'music.volume')"
              @input="onVolume"
            />
          </label>
          <button type="button" class="close" :aria-label="t(lang, 'music.stop')" @click="stop">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <p v-if="player.error" class="err">{{ player.error }}</p>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.player-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 120;
  padding: 0 12px calc(10px + env(safe-area-inset-bottom));
}

.bar-inner {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 220px) auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 18px;
  max-width: var(--container);
  margin: 0 auto;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid var(--glass-border-strong);
  background: var(--glass-strong);
  -webkit-backdrop-filter: blur(20px) saturate(1.2);
  backdrop-filter: blur(20px) saturate(1.2);
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.36);
}

.now {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.disc {
  position: relative;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  flex-shrink: 0;
  background:
    radial-gradient(circle at 50% 50%, rgba(242, 196, 92, 0.9) 0 18%, transparent 19%),
    repeating-radial-gradient(circle at 50% 50%, #1b2334 0 2px, #121a29 2px 4px);
  border: 1px solid var(--glass-border);
}

.disc.spinning {
  animation: spin 6s linear infinite;
}

.disc-dot {
  position: absolute;
  inset: 46%;
  border-radius: 50%;
  background: var(--bg-base);
}

.now-text {
  min-width: 0;
}

.now-title {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.now-meta {
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.controls button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: var(--text-secondary);
  transition: color 160ms linear, background-color 160ms linear;
}

.controls button:hover {
  color: var(--accent);
}

.controls .main {
  width: 38px;
  height: 38px;
  background: var(--accent);
  color: var(--accent-contrast);
}

.controls .main:hover {
  color: var(--accent-contrast);
  filter: brightness(1.08);
}

.timeline {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.time {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.track-line {
  position: relative;
  flex: 1;
  height: 3px;
  border-radius: 3px;
  background: var(--border-subtle);
  min-width: 60px;
}

.track-fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 3px;
  background: var(--accent);
}

.track-line input {
  position: absolute;
  inset: -8px 0;
  width: 100%;
  opacity: 0;
  cursor: pointer;
}

.extra {
  display: flex;
  align-items: center;
  gap: 10px;
}

.volume {
  display: flex;
  align-items: center;
}

.volume input {
  width: 64px;
  height: 3px;
  accent-color: var(--accent);
  cursor: pointer;
}

.close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  color: var(--text-muted);
}

.close:hover {
  color: var(--text-primary);
}

.err {
  position: absolute;
  left: 14px;
  bottom: -18px;
  font-size: var(--fs-xs);
  color: #f09595;
}

.player-enter-active,
.player-leave-active {
  transition: transform 260ms var(--ease), opacity 200ms linear;
}

.player-enter-from,
.player-leave-to {
  transform: translateY(12px);
  opacity: 0;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 899px) {
  .bar-inner {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'now controls'
      'timeline timeline';
    gap: 8px 12px;
    padding: 10px 12px;
  }
  .now { grid-area: now; }
  .controls { grid-area: controls; }
  .timeline { grid-area: timeline; }
  .extra { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .disc.spinning {
    animation: none;
  }
}
</style>

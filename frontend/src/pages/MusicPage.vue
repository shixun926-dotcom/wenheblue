<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { listTracks, formatTime } from '../lib/music'
import StagePlayer from '../components/StagePlayer.vue'
import { currentTrack, playTrack, player } from '../lib/player'
import { openStage, stage } from '../lib/stage'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import type { Track } from '../lib/music'
import NavArrow from '../components/NavArrow.vue'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const tracks = computed(() => listTracks(lang.value))
const localTracks = computed(() => tracks.value.filter((track) => track.local))


const nowPlaying = computed(() => currentTrack.value)

function isCurrent(track: Track): boolean {
  if (!track.local) return stage.track?.slug === track.slug
  return nowPlaying.value?.slug === track.slug
}

function isPlaying(track: Track): boolean {
  return isCurrent(track) && player.playing
}

function onPlay(track: Track) {
  // 平台曲目：载入列表下方的固定播放区
  if (!track.local) {
    openStage(track)
    return
  }
  openStage(track)
  // 即使是当前这首，也重新载入并从头播；暂停请用播放区里的按钮
  playTrack(track, localTracks.value)
}

function badge(track: Track): string {
  return track.local ? track.license || '' : t(lang.value, 'music.platformBadge')
}

function pad(index: number): string {
  return String(index + 1).padStart(2, '0')
}

usePageMeta(t(lang.value, 'music.title'), t(lang.value, 'music.desc'))
</script>

<template>
  <div class="page container">
    <header class="page-head">
      <p class="page-kicker"><span class="dot" />LISTEN — SOUNDTRACK</p>
      <div class="page-title-row">
        <h1 class="page-title">{{ t(lang, 'music.title') }}</h1>
      </div>
      <p class="page-desc">{{ t(lang, 'music.desc') }}</p>
    </header>

    <ol v-if="tracks.length" class="tracks">
      <li
        v-for="(track, index) in tracks"
        :key="track.slug"
        class="track"
        :class="{ current: isCurrent(track) }"
      >
        <span class="idx">{{ pad(index) }}</span>

        <button
          type="button"
          class="row"
          :aria-label="isPlaying(track) ? t(lang, 'music.pause') : t(lang, 'music.play')"
          @click="onPlay(track)"
        >
          <span class="main">
            <span class="title">{{ track.title }}</span>
            <span class="by">{{ track.artist }}<template v-if="track.album"> — {{ track.album }}</template></span>
          </span>

          <span class="meta">
            <span v-if="badge(track)" class="license" :title="track.licenseUrl || ''">{{ badge(track) }}</span>
            <span class="duration">{{ track.duration || formatTime(player.duration) }}</span>
            <span class="action">
              <svg v-if="!isPlaying(track)" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l12 7-12 7z" /></svg>
              <svg v-else width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
            </span>
          </span>
        </button>

        <p v-if="isCurrent(track) && track.note" class="note">{{ track.note }}</p>

      </li>
    </ol>

    <p v-else class="empty">{{ t(lang, 'music.empty') }}</p>

    <StagePlayer />

    <section class="credits">
      <h2 class="credits-title">{{ t(lang, 'music.credits') }}</h2>
      <p class="credits-body">{{ t(lang, 'music.creditsBody') }}</p>
      <ul class="credits-list">
        <li v-for="track in tracks" :key="`c-${track.slug}`">
          <span class="c-title">{{ track.title }}</span>
          <span class="c-by">{{ track.artist }}</span>
          <a v-if="track.licenseUrl" :href="track.licenseUrl" target="_blank" rel="noopener" class="c-license">{{ track.license }} <NavArrow name="up-right" variant="line" /></a>
          <a v-if="track.source" :href="track.source" target="_blank" rel="noopener" class="c-source">{{ t(lang, 'music.source') }} <NavArrow name="up-right" variant="line" /></a>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.tracks {
  list-style: none;
  margin: 40px 0 0;
  padding: 0;
  border-top: 1px solid var(--border-subtle);
}

.track {
  position: relative;
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  align-items: start;
  gap: 0 18px;
  border-bottom: 1px solid var(--border-subtle);
  transition: background-color 160ms linear;
}

.track:hover {
  background: rgba(255, 255, 255, 0.02);
}

.track.current {
  background: var(--accent-soft);
}

.idx {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.1em;
  color: var(--text-muted);
  padding: 22px 0 0 10px;
}

.row {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
  padding: 16px 10px 16px 0;
  text-align: left;
}

.main {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  flex: 1;
}

.title {
  font-size: 17px;
  font-weight: 500;
  line-height: 1.35;
  transition: color 160ms linear;
}

.track.current .title {
  color: var(--accent);
}

.row:hover .title {
  color: var(--accent);
}

.by {
  font-size: 12px;
  color: var(--text-muted);
}

.meta {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
}

.license {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  padding: 2px 6px;
}

.duration {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  min-width: 34px;
  text-align: right;
}

.action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  transition: color 160ms linear, border-color 160ms linear;
}

.row:hover .action,
.track.current .action {
  color: var(--accent);
  border-color: var(--accent);
}

.note {
  grid-column: 2;
  padding: 0 10px 14px 0;
  font-size: var(--fs-xs);
  line-height: 1.6;
  color: var(--text-muted);
}

.credits {
  margin-top: 64px;
  padding-top: 24px;
  border-top: 1px solid var(--border-subtle);
  max-width: 720px;
}

.credits-title {
  font-size: 14px;
  font-weight: 500;
}

.credits-body {
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.8;
  color: var(--text-muted);
}

.credits-list {
  list-style: none;
  margin: 18px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.credits-list li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  font-size: 12px;
  color: var(--text-secondary);
}

.c-title {
  color: var(--text-primary);
}

.c-by {
  color: var(--text-muted);
}

.c-license,
.c-source {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
}

.c-license:hover,
.c-source:hover {
  color: var(--accent);
}

.empty {
  padding: 64px 0;
  font-size: 14px;
  color: var(--text-muted);
}

@media (max-width: 767px) {
  .track {
    grid-template-columns: 26px minmax(0, 1fr);
    gap: 0 10px;
  }
  .idx {
    padding: 20px 0 0 4px;
  }
  .row {
    gap: 10px;
    padding: 14px 8px 14px 0;
  }
  .title {
    font-size: 15px;
  }
  .license {
    display: none;
  }
  .note {
    padding-bottom: 12px;
  }
}
</style>

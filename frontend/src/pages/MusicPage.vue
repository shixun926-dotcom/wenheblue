<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { listTracks } from '../lib/music'
import StagePlayer from '../components/StagePlayer.vue'
import { currentTrack, playTrack, player, stop, toggle } from '../lib/player'
import { openStage, stage } from '../lib/stage'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import type { Track } from '../lib/music'
import NavArrow from '../components/NavArrow.vue'

import { Play, Pause, SkipBack, SkipForward, Shuffle, AudioLines, ArrowUpRight, ChevronDown } from 'lucide-vue-next'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const tracks = computed(() => listTracks(lang.value))
const localTracks = computed(() => tracks.value.filter((track) => track.local))

const zh = computed(() => lang.value === 'zh')
const deck = ref<HTMLElement>()
const paused = ref(false)
const offset = ref(0)
let startedAt: number | null = null
const playing = computed(() => !!stage.track && (stage.track.local ? player.playing : !paused.value))

function frameLoaded() {
  startedAt = performance.now()
}

function toggleMain() {
  if (!stage.track || song.value.local) return choose(song.value)
  if (!paused.value) {
    // Bilibili may not report progress. Count only time after the frame loads.
    const elapsed = startedAt === null ? 0 : (performance.now() - startedAt) / 1000
    const position = stage.live && stage.currentTime > 0 ? stage.currentTime : offset.value + elapsed
    const [min, sec] = (song.value.duration || '0:00').split(':').map(Number)
    const duration = stage.duration || min * 60 + sec
    offset.value = duration && position >= duration ? 0 : position
    startedAt = null
  } else {
    openStage(song.value)
  }
  paused.value = !paused.value
}

const selected = computed(() => tracks.value.findIndex(item => item.slug === stage.track?.slug))
const song = computed(() => tracks.value[selected.value] ?? tracks.value[0])
const minutes = computed(() => Math.round(tracks.value.reduce((sum, item) => {
  const [m, s] = (item.duration || '0:00').split(':').map(Number)
  return sum + m * 60 + s
}, 0) / 60))

watch(currentTrack, item => {
  if (stage.track?.local && item) stage.track = item
})

async function choose(item: Track) {
  if (item.slug !== stage.track?.slug) {
    if (!item.local && player.active) stop()
    paused.value = false
    offset.value = 0
    startedAt = null
    openStage(item)
    if (item.local) playTrack(item, localTracks.value)
  } else if (item.local) toggle()
  else if (paused.value) toggleMain()

  await nextTick()
  const rect = deck.value?.getBoundingClientRect()
  if (rect && (rect.top < 108 || rect.bottom > window.innerHeight)) {
    deck.value?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
}

function change(offset: number) {
  const count = tracks.value.length
  choose(tracks.value[(Math.max(selected.value, 0) + offset + count) % count])
}

function randomSong() {
  const count = tracks.value.length
  change(selected.value < 0 ? Math.floor(Math.random() * count) : 1 + Math.floor(Math.random() * (count - 1)))
}

usePageMeta(t(lang.value, 'music.title'), t(lang.value, 'music.desc'))
</script>

<template>
  <div class="page container">
    <header class="page-head">
      <p class="page-kicker"><span class="dot" />LISTEN — SOUNDTRACK</p>
      <h1 class="page-title">{{ t(lang, 'music.title') }}</h1>
      <p class="subtitle">{{ zh ? '写东西时反复听的几首。' : 'Songs I keep coming back to while writing.' }}</p>
    </header>

    <div v-if="song" class="studio">
      <section ref="deck" class="deck">
        <StagePlayer v-if="stage.track && !paused" :start-at="offset" @loaded="frameLoaded" />
        <button v-else class="sleeve" :aria-label="t(lang, 'music.play') + ' ' + song.title" @click="choose(song)">
          <span class="record"></span>
          <span class="stamp">WENHE<br>RADIO</span>
          <span class="start"><Play :size="16" fill="currentColor" />{{ paused ? (zh ? '继续播放' : 'Resume') : (zh ? '开始听歌' : 'Start listening') }}</span>
        </button>
        <div class="info" aria-live="polite">
          <div>
            <h2>{{ song.title }}</h2>
            <p>{{ song.artist }}</p>
          </div>
          <a v-if="song.platform" :href="song.platform.url" target="_blank" rel="noopener">
            {{ song.platform.label }}<ArrowUpRight :size="15" />
          </a>
        </div>
        <div class="controls">
          <button :aria-label="t(lang, 'music.prev')" @click="change(-1)"><SkipBack /></button>
          <button class="primary" :aria-label="t(lang, playing ? 'music.pause' : 'music.play')" @click="toggleMain">
            <Pause v-if="playing" fill="currentColor" /><Play v-else fill="currentColor" />
          </button>
          <button :aria-label="t(lang, 'music.next')" @click="change(1)"><SkipForward /></button>
        </div>
        <p v-if="stage.track && song.platform" class="hint">{{ zh ? '音量和进度可在视频内调节，续播位置可能有偏差' : 'Adjust volume and seek in the video. Resume position may be approximate.' }}</p>
      </section>

      <section>
        <div class="list-head">
          <h2>{{ zh ? '歌单' : 'Playlist' }}</h2>
          <span>{{ t(lang, 'music.count', { n: tracks.length }) }} · {{ minutes }} {{ zh ? '分钟' : 'min' }}</span>
          <button @click="randomSong"><Shuffle :size="16" />{{ zh ? '随机一首' : 'Surprise me' }}</button>
        </div>
        <ol class="tracks">
          <li v-for="(item, i) in tracks" :key="item.slug">
            <button class="row" :aria-current="i === selected ? 'true' : undefined" @click="choose(item)">
              <span class="number">{{ String(i+1).padStart(2,'0') }}</span>
              <span class="details">
                <strong>{{ item.title }}</strong>
                <span>{{ item.artist }}<template v-if="item.album"> · {{ item.album }}</template></span>
              </span>
              <span class="time">{{ item.duration }}</span>
              <span class="icon">
                <AudioLines v-if="i === selected && item.platform && !paused" :aria-label="zh ? '已选中' : 'Selected'" />
                <Pause v-else-if="i === selected && player.playing" :size="15" :aria-label="t(lang,'music.pause')" />
                <Play v-else :size="15" fill="currentColor" :aria-label="t(lang,'music.play')" />
              </span>
            </button>
          </li>
        </ol>
      </section>
    </div>
    <p v-else>{{ t(lang, 'music.empty') }}</p>
    <details class="credits">
      <summary>{{ t(lang, 'music.credits') }}<ChevronDown :size="16" /></summary>
      <p v-if="stage.track && song?.note" class="credits-body">{{ song.note }}</p>
      <p class="credits-body">{{ t(lang, 'music.creditsBody') }}</p>
      <ul class="credits-list">
        <li v-for="track in tracks" :key="`c-${track.slug}`">
          <span class="c-title">{{ track.title }}</span>
          <span class="c-by">{{ track.artist }}</span>
          <a v-if="track.licenseUrl" :href="track.licenseUrl" target="_blank" rel="noopener" class="c-license">{{ track.license }} <NavArrow name="up-right" variant="line" /></a>
          <a v-if="track.platform?.url || track.source" :href="track.platform?.url || track.source" target="_blank" rel="noopener" class="c-source">{{ t(lang, 'music.source') }} <NavArrow name="up-right" variant="line" /></a>
        </li>
      </ul>
    </details>
  </div>
</template>

<style scoped>
.page { padding-block: 36px 32px; }
.page-head { padding: 0 0 26px; border: none; }
.page-title { display: inline-block; font-size: clamp(36px,5vw,60px); margin-top: 14px; }
.subtitle { display: inline-block; margin-left: 22px; color: var(--text-secondary); }
.studio { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(24px,4vw,64px); }
.studio section { min-width: 0; }
.deck { scroll-margin-top: 112px; }
.sleeve {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: 100%;
  aspect-ratio: 16/9;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  padding: 7%;
  color: #fff7da;
  text-align: left;
  border-radius: 16px;
  background: linear-gradient(90deg,#081a36bd,transparent),url('/assets/background/starry-night.jpg') center/cover;
}
.record {
  position: absolute;
  z-index: -1;
  width: 72%;
  aspect-ratio: 1;
  right: -17%;
  top: 7%;
  border-radius: 50%;
  background: radial-gradient(circle,#141621 1.5%,#f0c57c 1.7% 14%,#b98140 14.3% 15%,#f0c57c 15.3% 20%,transparent 20.4%),
    repeating-radial-gradient(circle,transparent 0 2px,#ffffff18 3px,transparent 4px),
    repeating-conic-gradient(from 40deg,#0b0c10,#414652 32deg,#101118 70deg,#08090c 120deg);
  box-shadow: 0 8px 32px #02081699;
  transition: transform .7s;
}
@media (prefers-reduced-motion:no-preference) {
  .sleeve:hover .record { transform: rotate(35deg); }
}
.stamp { font: 800 clamp(24px,3.35vw,54px)/.97 var(--font-mono); letter-spacing: -.05em; }
.start, .controls, .info, .info a, .list-head, .row, summary, .list-head button, .controls button, .icon {
  display: flex;
  align-items: center;
  gap: 8px;
}
.start, .primary { color: #182238; background: #fff4d7; }
.start, .list-head button { padding: 0 16px; min-height: 42px; border-radius: 28px; font-size: 14px; }
.info { justify-content: space-between; margin: 18px 0 12px; }
.info h2 { font-size: 22px; }
.info p, .info a, .hint, .details span, .list-head span, .number, .time { font-size: 13px; color: var(--text-secondary); }
.info a { flex-shrink: 0; min-height: 44px; }
.controls { justify-content: center; gap: 18px; }
.controls button, .icon { justify-content: center; border-radius: 32px; min-width: 46px; min-height: 46px; }
.controls .primary { background: var(--text-primary); color: var(--bg-base); width: 54px; height: 54px; }
.hint { text-align: center; margin-top: 10px; }
.list-head { gap: 12px; margin-bottom: 10px; }
.list-head h2 { font-size: 19px; }
.list-head button { color: var(--accent); background: var(--accent-soft); }
.list-head button { margin-left: auto; }
.tracks { list-style: none; padding: 0; margin: 0; }
.row { width: 100%; text-align: left; gap: 16px; padding: 17px 12px; border-radius: 12px; }
.number, .time { font-family: var(--font-mono); }
.details { display: grid; gap: 5px; flex: 1; min-width: 0; }
.details span, .details strong { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.details strong { font-size: 17px; font-weight: 550; }
.icon { min-width: 34px; min-height: 34px; border: 1px solid var(--border-strong); }
.row:hover, .row[aria-current], .controls button:not(.primary):hover { background: var(--accent-soft); color: var(--accent); }
.row[aria-current] .icon, .list-head button:hover, .controls .primary:hover { background: var(--text-primary); color: var(--bg-base); }
.credits { margin-top: 30px; border-top: 1px solid var(--border-subtle); }
summary { cursor: pointer; padding-top: 18px; font-size: 14px; }
.credits[open] summary svg { transform: rotate(180deg); }
.info a:hover, summary:hover { color: var(--accent); }
@media(max-width:900px) {
  .studio { grid-template-columns: 1fr; }
  .page { padding-block: 22px; }
  .page-head { padding-bottom: 18px; }
  .subtitle { margin: 8px 0 0; display: block; font-size: 14px; }
  .row { padding: 13px 5px; gap: 9px; }
  .list-head { flex-wrap: wrap; gap: 8px; }
  .list-head button, .start { padding: 0 12px; font-size: 13px; }
  .stamp { font-size: 7vw; }
  .info { margin: 10px 0; }
  .info h2 { font-size: 18px; }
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

</style>

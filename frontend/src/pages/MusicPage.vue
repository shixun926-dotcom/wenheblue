<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { formatTime, listTracks } from '../lib/music'
import LyricsPanel from '../components/LyricsPanel.vue'
import { currentTrack, playTrack, player, seek, setVolume, toggle } from '../lib/player'
import { t } from '../lib/i18n'
import { auth } from '../lib/auth'
import { listens, loadTrackCount, resetListens } from '../lib/listens'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import type { Track } from '../lib/music'
import NavArrow from '../components/NavArrow.vue'

import { Play, Pause, SkipBack, SkipForward, Shuffle, Volume2, ArrowUpRight, ChevronDown } from 'lucide-vue-next'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const tracks = computed(() => listTracks(lang.value))

const zh = computed(() => lang.value === 'zh')
const loggedIn = computed(() => auth.isLoggedIn.value)
const authReady = computed(() => auth.state.ready)
const deck = ref<HTMLElement>()
const trackList = ref<HTMLElement>()
const selected = computed(() => tracks.value.findIndex(item => item.slug === currentTrack.value?.slug))
const song = computed(() => tracks.value[selected.value] ?? tracks.value[0])
/** 当前曲目在登录账号下的听取次数；undefined 表示加载中 */
const listenedCount = computed(() => listens.counts[song.value.slug])

// 登录态或当前曲目变化时，拉取这首的个人听取次数；登出清空缓存避免串号
watch(loggedIn, (value) => {
  if (!value) resetListens()
})
watch([loggedIn, () => song.value.slug], ([value, slug]) => {
  if (value && slug) void loadTrackCount(slug)
}, { immediate: true })
const minutes = computed(() => Math.round(tracks.value.reduce((sum, item) => {
  const [m, s] = (item.duration || '0:00').split(':').map(Number)
  return sum + m * 60 + s
}, 0) / 60))

// 切换曲目时把当前项滚入列表可视区，仅滚动歌单容器，不影响页面
watch(selected, async (i) => {
  if (i < 0) return
  await nextTick()
  const box = trackList.value
  const row = box?.children[i] as HTMLElement | undefined
  if (!box || !row) return
  const top = row.offsetTop - box.offsetTop
  const bottom = top + row.offsetHeight
  if (top < box.scrollTop) box.scrollTo({ top, behavior: 'smooth' })
  else if (bottom > box.scrollTop + box.clientHeight) box.scrollTo({ top: bottom - box.clientHeight, behavior: 'smooth' })
})

async function choose(item: Track) {
  if (item.slug === currentTrack.value?.slug && !player.error) toggle()
  else playTrack(item, tracks.value)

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
      <p class="subtitle">{{ zh ? '分享一些我喜欢的音乐，请支持正版' : 'A few songs I love — please support the official releases.' }}</p>
    </header>

    <div v-if="song" class="studio">
      <section ref="deck" class="deck">
        <LyricsPanel :slug="song.slug" :time="player.currentTime" :zh="zh"
          :enabled="player.duration > 0" @seek="seek" />
        <div class="info" aria-live="polite">
          <div>
            <h2>{{ song.title }}</h2>
            <p>{{ song.artist }}</p>
          </div>
          <a v-if="song.platform" :href="song.platform.url" target="_blank" rel="noopener">
            {{ song.platform.credit || song.platform.label }}<ArrowUpRight :size="15" />
          </a>
        </div>
        <div class="timeline">
          <span>{{ formatTime(player.currentTime) }}</span>
          <input type="range" min="0" :max="player.duration || 1" step="0.1" :disabled="!player.duration"
            :value="player.currentTime" :aria-label="zh ? '播放进度' : 'Progress'"
            @input="seek(($event.target as HTMLInputElement).valueAsNumber)" />
          <span>{{ player.duration ? formatTime(player.duration) : song.duration }}</span>
        </div>
        <div class="controls">
          <label class="volume">
            <Volume2 :size="16" />
            <input type="range" min="0" max="1" step="0.01" :value="player.volume" :aria-label="t(lang,'music.volume')"
              @input="setVolume(($event.target as HTMLInputElement).valueAsNumber)" />
          </label>
          <div class="transport">
            <button :aria-label="t(lang, 'music.prev')" @click="change(-1)"><SkipBack /></button>
            <button class="primary" :aria-label="t(lang, player.playing ? 'music.pause' : 'music.play')" @click="choose(song)">
              <Pause v-if="player.playing" fill="currentColor" /><Play v-else fill="currentColor" />
            </button>
            <button :aria-label="t(lang, 'music.next')" @click="change(1)"><SkipForward /></button>
          </div>
          <p class="listen" aria-live="polite">
            <template v-if="loggedIn">
              <template v-if="zh">已听 <strong>{{ listenedCount ?? '…' }}</strong> 遍</template>
              <template v-else>Listened <strong>{{ listenedCount ?? '…' }}</strong> {{ listenedCount === 1 ? 'time' : 'times' }}</template>
            </template>
            <button v-else-if="authReady" type="button" class="listen-link" @click="auth.openLogin()">
              {{ zh ? '快去登录看看你听了几遍吧!' : "Log in to see how many times you've listened" }}
            </button>
          </p>
        </div>
        <p v-if="player.error && player.active" class="hint" role="alert">{{ zh ? '音频加载失败，点击播放重试' : 'Audio unavailable. Press play to retry.' }}</p>
      </section>

      <section>
        <div class="list-head">
          <h2>{{ zh ? '歌单' : 'Playlist' }}</h2>
          <span>{{ t(lang, 'music.count', { n: tracks.length }) }} · {{ minutes }} {{ zh ? '分钟' : 'min' }}</span>
          <button @click="randomSong"><Shuffle :size="16" />{{ zh ? '随机一首' : 'Surprise me' }}</button>
        </div>
        <ol class="tracks" ref="trackList">
          <li v-for="(item, i) in tracks" :key="item.slug">
            <button class="row" :aria-current="i === selected ? 'true' : undefined" @click="choose(item)">
              <span class="number">{{ String(i+1).padStart(2,'0') }}</span>
              <span class="details">
                <strong>{{ item.title }}</strong>
                <span>{{ item.artist }}<template v-if="item.album"> · {{ item.album }}</template></span>
              </span>
              <span class="time">{{ item.duration }}</span>
              <span class="icon">
                <Pause v-if="i === selected && player.playing" :size="15" :aria-label="t(lang,'music.pause')" />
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
      <p class="credits-body">{{ t(lang, 'music.creditsBody') }}</p>
      <ul class="credits-list">
        <li v-for="track in tracks" :key="`c-${track.slug}`">
          <span class="c-title">{{ track.title }}</span>
          <span class="c-by">{{ track.artist }}</span>
          <a v-if="track.licenseUrl" :href="track.licenseUrl" target="_blank" rel="noopener" class="c-license">{{ track.license }} <NavArrow name="up-right" variant="line" /></a>
          <a v-if="track.platform?.url || track.source" :href="track.platform?.url || track.source" target="_blank" rel="noopener" class="c-source">{{ track.platform?.credit || t(lang, 'music.source') }} <NavArrow name="up-right" variant="line" /></a>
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
.timeline, .volume { display:flex; align-items:center; gap:10px; color:var(--text-secondary); font:12px var(--font-mono) }
.timeline { margin-bottom:12px }
input[type=range] { min-width:0; flex:1; cursor:pointer; accent-color:var(--accent); height:22px }
.controls {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  grid-template-areas: "volume transport listen";
  align-items: center;
  column-gap: 12px;
}
.volume { grid-area: volume; justify-self: start; width: min(100%, 110px); gap: 5px; }
.transport { grid-area: transport; display: flex; align-items: center; justify-content: center; gap: 18px; }
.listen {
  grid-area: listen;
  justify-self: end;
  width: max-content;
  max-width: 100%;
  margin: 0;
  overflow-wrap: anywhere;
  text-align: right;
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-secondary);
}
.listen strong { margin: 0 2px; font-family: var(--font-mono); font-size: 13px; font-weight: 600; color: var(--text-primary); }
.listen-link { padding: 0; border: none; background: none; color: inherit; font: inherit; line-height: inherit; cursor: pointer; }
.listen-link:hover { color: var(--accent); }
@media(max-width:520px) {
  .controls { grid-template-columns: auto 1fr; grid-template-areas: "transport transport" "volume listen"; row-gap: 10px; }
  .volume { width: 100px; }
}
.info { flex-wrap:wrap }
.info, .info a, .list-head, .row, summary, .list-head button, .transport button, .icon {
  display: flex;
  align-items: center;
  gap: 8px;
}
.primary { color: #182238; background: #fff4d7; }
.list-head button { padding: 0 16px; min-height: 42px; border-radius: 28px; font-size: 14px; }
.info { justify-content: space-between; margin: 18px 0 12px; }
.info h2 { font-size: 22px; }
.info p, .info a, .hint, .details span, .list-head span, .number, .time { font-size: 13px; color: var(--text-secondary); }
.info a { flex-shrink: 0; min-height: 44px; }
.transport button, .icon { justify-content: center; border-radius: 32px; min-width: 46px; min-height: 46px; }
.transport .primary { background: var(--text-primary); color: var(--bg-base); width: 54px; height: 54px; }
.hint { text-align: center; margin-top: 10px; }
.list-head { gap: 12px; margin-bottom: 10px; }
.list-head h2 { font-size: 19px; }
.list-head button { color: var(--accent); background: var(--accent-soft); }
.list-head button { margin-left: auto; }
.tracks {
  list-style: none;
  padding: 0 6px 0 0;
  margin: 0;
  max-height: 462px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scroll-snap-type: y proximity;
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
}
.tracks::-webkit-scrollbar { width: 6px; }
.tracks::-webkit-scrollbar-track { background: transparent; }
.tracks::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 6px; }
.tracks::-webkit-scrollbar-thumb:hover { background: var(--accent); }
.tracks li { scroll-snap-align: start; }
.row { width: 100%; text-align: left; gap: 16px; padding: 17px 12px; border-radius: 12px; }
.number, .time { font-family: var(--font-mono); }
.details { display: grid; gap: 5px; flex: 1; min-width: 0; }
.details span, .details strong { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.details strong { font-size: 17px; font-weight: 550; }
.icon { min-width: 34px; min-height: 34px; border: 1px solid var(--border-strong); }
.row:hover, .row[aria-current], .transport button:not(.primary):hover { background: var(--accent-soft); color: var(--accent); }
.row[aria-current] .icon, .list-head button:hover, .transport .primary:hover { background: var(--text-primary); color: var(--bg-base); }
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
  .tracks { max-height: 340px; }
  .list-head { flex-wrap: wrap; gap: 8px; }
  .list-head button { padding: 0 12px; font-size: 13px; }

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

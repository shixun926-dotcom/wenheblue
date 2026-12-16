import { computed, reactive } from 'vue'
import type { Track } from './music'
import { recordListen } from './listens'

const VOLUME_KEY = 'wh-volume'

function readVolume(): number {
  const saved = Number(localStorage.getItem(VOLUME_KEY) ?? 0.8)
  return Number.isFinite(saved) && saved >= 0 && saved <= 1 ? saved : 0.8
}

export const player = reactive({
  queue: [] as Track[],
  index: -1,
  playing: false,
  loading: false,
  active: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  error: ''
})

let audio: HTMLAudioElement | null = null
/** 当前这次播放是否已计入「已听」：切歌 / 重播 / 失败重试才重新计数，暂停后继续不重复累加 */
let playCounted = false

function ensure(): HTMLAudioElement {
  if (audio) return audio
  player.volume = readVolume()
  const el = new Audio()
  el.preload = 'none'
  el.volume = player.volume
  el.addEventListener('loadedmetadata', () => {
    player.duration = Number.isFinite(el.duration) ? el.duration : 0
    player.loading = false
  })
  el.addEventListener('timeupdate', () => {
    player.currentTime = el.currentTime
  })
  el.addEventListener('play', () => {
    player.playing = true
    // 每次「开始听一首」只记一次：切歌、自动下一首、播完重播算新的一次；暂停后再继续不重复计数
    if (playCounted) return
    playCounted = true
    const track = player.queue[player.index]
    if (track) void recordListen(track.slug)
  })
  el.addEventListener('pause', () => {
    player.playing = false
  })
  el.addEventListener('ended', () => {
    next()
  })
  el.addEventListener('error', () => {
    player.loading = false
    player.playing = false
    player.error = '音频加载失败'
    playCounted = false
  })
  audio = el
  return el
}

export const currentTrack = computed<Track | null>(() =>
  player.index >= 0 ? player.queue[player.index] || null : null
)

function load(index: number, autoplay = true) {
  if (index < 0 || index >= player.queue.length) return
  const el = ensure()
  player.index = index
  player.error = ''
  player.currentTime = 0
  player.duration = 0
  player.loading = true
  player.active = true
  playCounted = false
  el.src = player.queue[index].src
  el.load()
  if (autoplay) {
    el.play().catch(() => {
      player.loading = false
      player.playing = false
    })
  }
}

export function playQueue(queue: Track[], index = 0) {
  player.queue = queue
  load(index)
}

export function playTrack(track: Track, queue: Track[]) {
  const index = queue.findIndex((item) => item.slug === track.slug)
  player.queue = queue
  load(index >= 0 ? index : 0)
}

export function toggle() {
  const el = ensure()
  if (!el.src) {
    if (player.queue.length) load(player.index >= 0 ? player.index : 0)
    return
  }
  if (el.paused) el.play().catch(() => (player.playing = false))
  else el.pause()
}

export function next() {
  if (!player.queue.length) return
  load((player.index + 1) % player.queue.length)
}

export function prev() {
  if (!player.queue.length) return
  const el = ensure()
  if (el.currentTime > 3) {
    el.currentTime = 0
    return
  }
  load((player.index - 1 + player.queue.length) % player.queue.length)
}

export function seek(seconds: number) {
  const el = ensure()
  if (!Number.isFinite(seconds) || !el.duration) return
  el.currentTime = Math.max(0, Math.min(seconds, el.duration))
  player.currentTime = el.currentTime
}

export function setVolume(value: number) {
  const v = Math.max(0, Math.min(1, value))
  ensure().volume = v
  player.volume = v
  try {
    localStorage.setItem(VOLUME_KEY, String(v))
  } catch {
    /* 隐私模式下忽略 */
  }
}

export function stop() {
  if (audio) {
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
  }
  player.playing = false
  player.active = false
  player.index = -1
  player.currentTime = 0
  player.duration = 0
  playCounted = false
}

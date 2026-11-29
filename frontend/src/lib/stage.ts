import { reactive } from 'vue'
import type { Track } from './music'

/**
 * 音乐页固定播放区状态。
 * 位置固定在曲目列表下方，不浮动、不跟随滚动。
 * 自托管曲目走全局 audio（切页不断）；平台曲目走内嵌 iframe。
 */
export const stage = reactive({
  track: null as Track | null,
  /** 平台播放器是否通过 postMessage 上报了进度 */
  live: false,
  currentTime: 0,
  duration: 0,
  /** 每次打开自增，用来生成新的播放器地址，强制从头加载 */
  nonce: 0
})

export function openStage(track: Track) {
  // 同一首也重新加载：每次都从 0 开始，不续播上次位置
  stage.track = track
  stage.nonce += 1
  stage.live = false
  stage.currentTime = 0
  stage.duration = 0
}

export function closeStage() {
  stage.track = null
  stage.live = false
  stage.currentTime = 0
  stage.duration = 0
}

/** 平台播放器若上报时间，用它驱动进度条；字段名各家不一，做宽松解析 */
export function applyPlatformEvent(payload: unknown) {
  if (!payload || typeof payload !== 'object') return
  const data = payload as Record<string, unknown>
  const time = Number(data.currentTime ?? data.time ?? data.progress ?? NaN)
  const total = Number(data.duration ?? data.total ?? NaN)
  if (Number.isFinite(time) && time >= 0) {
    stage.currentTime = time
    stage.live = true
  }
  if (Number.isFinite(total) && total > 0) {
    stage.duration = total
    stage.live = true
  }
}

export function formatClock(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '0:00'
  const minutes = Math.floor(value / 60)
  const seconds = Math.floor(value % 60)
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

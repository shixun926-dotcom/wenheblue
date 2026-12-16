import raw from '../../content/music.json'
import type { Lang } from './types'

interface LocaleText {
  zh: string
  en: string
}

/** 原视频链接及投稿人署名。 */
export interface PlatformRef {
  kind: string
  url: string
  embed?: string
  label?: string
  /** 播放器宽高比；有值时按比例渲染视频，缺省渲染 86px 高的音频条 */
  aspect?: string
  /** 来源署名，例如「视频来源 · 哔哩哔哩 @UP」 */
  credit?: string
}

interface TrackConfig {
  slug: string
  title: LocaleText
  artist: LocaleText
  album?: LocaleText
  src?: string
  platform?: {
    kind: string
    url: string
    embed?: string
    label?: LocaleText
    aspect?: string
    credit?: LocaleText
  }
  cover?: string
  duration?: string
  license?: string
  licenseUrl?: string
  source?: string
  note?: LocaleText
  addedAt?: string
}

export interface Track {
  slug: string
  title: string
  artist: string
  album?: string
  /** 本站自托管的音频地址；平台曲目为空 */
  src: string
  /** 是否本站托管（决定能否进入本地播放队列） */
  local: boolean
  /** 音频来源信息 */
  platform?: PlatformRef
  cover?: string
  duration?: string
  license?: string
  licenseUrl?: string
  source?: string
  note?: string
  addedAt?: string
}

// OSS 目录与 public/music 共用文件名，未配置时走站内路径。
const musicBase = import.meta.env.VITE_MUSIC_BASE_URL?.trim().replace(/\/+$/, '')
function audioUrl(src = '') {
  return musicBase && src.startsWith('/music/') ? musicBase + src.slice('/music'.length) : src
}

const config = raw as { tracks: TrackConfig[] }

function pick(text: LocaleText | undefined, lang: Lang): string {
  if (!text) return ''
  return text[lang] || text.zh || text.en || ''
}

export function listTracks(lang: Lang): Track[] {
  return config.tracks.map((item) => ({
    slug: item.slug,
    title: pick(item.title, lang),
    artist: pick(item.artist, lang),
    album: item.album ? pick(item.album, lang) : undefined,
    src: audioUrl(item.src),
    local: Boolean(item.src),
    platform: item.platform
      ? {
          kind: item.platform.kind,
          url: item.platform.url,
          embed: item.platform.embed,
          label: item.platform.label ? pick(item.platform.label, lang) : undefined,
          aspect: item.platform.aspect,
          credit: item.platform.credit ? pick(item.platform.credit, lang) : undefined
        }
      : undefined,
    cover: item.cover || undefined,
    duration: item.duration,
    license: item.license,
    licenseUrl: item.licenseUrl,
    source: item.source,
    note: item.note ? pick(item.note, lang) : undefined,
    addedAt: item.addedAt
  }))
}

export function trackCount(): number {
  return config.tracks.length
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

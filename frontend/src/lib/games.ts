import raw from '../../content/games.json'
import type { Lang } from './types'

export type GameStatus = 'playable' | 'beta' | 'developing' | 'coming'
/** 主要输入方式：touch=触屏可玩，keyboard=需键盘鼠标 */
export type GameInput = 'touch' | 'keyboard'

interface LocaleText {
  zh: string
  en: string
}

interface GameConfig {
  slug: string
  title: LocaleText
  summary: LocaleText
  status: GameStatus
  input?: GameInput
  embed?: string
  external?: string
  aspect?: string
  cover?: string
  coverTitle?: string
  coverSubtitle?: LocaleText
  coverNote?: LocaleText
  coverFit?: 'bleed' | 'plate'
  coverPosition?: string
  tags?: string[]
  controls?: LocaleText
  addedAt?: string
  featured?: boolean
}

export interface Game {
  slug: string
  title: string
  summary: string
  status: GameStatus
  input: GameInput
  embed?: string
  external?: string
  aspect: string
  cover?: string
  coverTitle?: string
  coverSubtitle?: string
  coverNote?: string
  coverFit?: 'bleed' | 'plate'
  coverPosition?: string
  tags: string[]
  controls?: string
  addedAt?: string
  featured: boolean
  playable: boolean
}

const config = raw as { games: GameConfig[] }

function pick(text: LocaleText | undefined, lang: Lang): string {
  if (!text) return ''
  return text[lang] || text.zh || text.en || ''
}

function normalize(item: GameConfig, lang: Lang): Game {
  const playable = (item.status === 'playable' || item.status === 'beta') && Boolean(item.embed || item.external)
  return {
    slug: item.slug,
    title: pick(item.title, lang),
    summary: pick(item.summary, lang),
    status: item.status,
    input: item.input || 'touch',
    embed: item.embed || undefined,
    external: item.external || undefined,
    aspect: item.aspect || '16/9',
    cover: item.cover || undefined,
    coverTitle: item.coverTitle || undefined,
    coverSubtitle: item.coverSubtitle ? pick(item.coverSubtitle, lang) : undefined,
    coverNote: item.coverNote ? pick(item.coverNote, lang) : undefined,
    coverFit: item.coverFit === 'plate' ? 'plate' : item.cover ? 'bleed' : undefined,
    coverPosition: item.coverPosition || undefined,
    tags: item.tags || [],
    controls: item.controls ? pick(item.controls, lang) : undefined,
    addedAt: item.addedAt,
    featured: Boolean(item.featured),
    playable
  }
}

export function listGames(lang: Lang): Game[] {
  return config.games
    .map((item) => normalize(item, lang))
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1
      return (b.addedAt || '') < (a.addedAt || '') ? -1 : 1
    })
}

export function getGame(lang: Lang, slug: string): Game | undefined {
  const item = config.games.find((game) => game.slug === slug)
  return item ? normalize(item, lang) : undefined
}

export function gameCount(): number {
  return config.games.length
}

export function playableCount(): number {
  return config.games.filter((game) => (game.status === 'playable' || game.status === 'beta') && (game.embed || game.external)).length
}

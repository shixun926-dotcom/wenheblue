export type Lang = 'zh' | 'en'
export type Category = 'tech' | 'reading' | 'life'

export interface TocItem {
  id: string
  text: string
}

export interface PostMeta {
  title: string
  slug: string
  lang: Lang
  date: string
  updated?: string
  category: Category
  tags: string[]
  summary: string
  cover?: string
  coverAlt?: string
  /** 首页 3:2 缩略图专用封面；缺省时复用 cover 裁切 */
  coverThumb?: string
  featured?: boolean
  /** 转载标记：为 true 时详情页与列表卡片显示「转载」标识 */
  reprint?: boolean
  draft?: boolean
  readingMinutes: number
}

export interface Post extends PostMeta {
  html: string
  toc: TocItem[]
  plain: string
}

export interface ProjectMeta {
  title: string
  slug: string
  lang: Lang
  summary: string
  cover?: string
  /** 封面叠字（可替换文案）：不填时回落到 title */
  coverTitle?: string
  coverSubtitle?: string
  coverNote?: string
  coverFit?: 'bleed' | 'plate'
  coverPosition?: string
  stack: string[]
  role: string
  period: string
  status: 'active' | 'developing' | 'live' | 'completed' | 'archived'
  repo?: string
  demo?: string
  order?: number
}

export interface Project extends ProjectMeta {
  html: string
  toc: TocItem[]
}

export interface Comment {
  id: number
  pageKey: string
  nickname: string
  website?: string
  content: string
  parentId?: number
  lang: Lang
  imageUrl?: string
  createdAt: string
  status: 'approved' | 'pending'
  replies?: Comment[]
}

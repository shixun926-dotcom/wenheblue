import raw from '../../content/resources.json'
import { getPost } from './content'
import type { Lang, Post } from './types'

export type ResourceCategory = 'document' | 'software' | 'archive' | 'other'

interface LocaleText {
  zh: string
  en: string
}

interface ResourceConfig {
  slug: string
  title: LocaleText
  summary: LocaleText
  fileName: string
  ext: string
  category: ResourceCategory
  size: string
  url: string
  sha256?: string
  post?: string
  date?: string
  tags?: string[]
}

export interface Resource {
  slug: string
  title: string
  summary: string
  fileName: string
  ext: string
  category: ResourceCategory
  size: string
  url: string
  sha256?: string
  post?: string
  date: string
  tags: string[]
  sourcePost?: Post
}

const config = raw as { resources: ResourceConfig[] }

function pick(text: LocaleText | undefined, lang: Lang): string {
  if (!text) return ''
  return text[lang] || text.zh || text.en || ''
}

function normalize(item: ResourceConfig, lang: Lang): Resource {
  const sourcePost = item.post
    ? getPost(lang, item.post) || getPost('zh', item.post) || getPost('en', item.post)
    : undefined
  return {
    slug: item.slug,
    title: pick(item.title, lang),
    summary: pick(item.summary, lang),
    fileName: item.fileName,
    ext: item.ext,
    category: item.category,
    size: item.size,
    url: item.url,
    sha256: item.sha256 || undefined,
    post: sourcePost ? `/${sourcePost.lang}/posts/${sourcePost.slug}` : undefined,
    date: item.date || '',
    tags: item.tags || [],
    sourcePost
  }
}

export function listResources(lang: Lang): Resource[] {
  return config.resources
    .map((item) => normalize(item, lang))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
}

/** 索引搜索：标题、摘要、文件名、格式、大小、标签、校验值与来源文章标题 */
export function searchResources(
  lang: Lang,
  query: string,
  category: ResourceCategory | 'all' = 'all'
): Resource[] {
  const q = query.trim().toLowerCase()
  return listResources(lang).filter((item) => {
    if (category !== 'all' && item.category !== category) return false
    if (!q) return true
    const fields = [
      item.title,
      item.summary,
      item.fileName,
      item.ext,
      item.size,
      item.sha256 || '',
      item.sourcePost?.title || '',
      ...item.tags
    ]
    return fields.some((field) => field.toLowerCase().includes(q))
  })
}

export function resourceCount(): number {
  return config.resources.length
}

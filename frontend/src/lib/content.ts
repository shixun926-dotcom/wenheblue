import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import java from 'highlight.js/lib/languages/java'
import sql from 'highlight.js/lib/languages/sql'
import bash from 'highlight.js/lib/languages/bash'
import json from 'highlight.js/lib/languages/json'
import xml from 'highlight.js/lib/languages/xml'
import css from 'highlight.js/lib/languages/css'
import yaml from 'highlight.js/lib/languages/yaml'

import type { Category, Lang, Post, PostMeta, Project, ProjectMeta, TocItem } from './types'

hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('java', java)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('shell', bash)
hljs.registerLanguage('json', json)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('html', xml)
hljs.registerLanguage('css', css)
hljs.registerLanguage('yaml', yaml)

const md = new MarkdownIt({
  html: true,
  linkify: true,
  breaks: false,
  highlight(code: string, lang: string): string {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value
      } catch (e) {
        /* fall through */
      }
    }
    return md.utils.escapeHtml(code)
  }
})

/* 手机端给表格 / 代码块加横向滚动提示：不改变桌面 DOM 与样式 */
const SCROLL_HINT = '<span class="scroll-x__hint" aria-hidden="true">↔ 滑动 / swipe</span>'
const defaultTableOpen =
  md.renderer.rules.table_open ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
const defaultTableClose =
  md.renderer.rules.table_close ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
md.renderer.rules.table_open = (tokens, idx, options, env, self) =>
  `<div class="scroll-x">${SCROLL_HINT}` + defaultTableOpen(tokens, idx, options, env, self)
md.renderer.rules.table_close = (tokens, idx, options, env, self) =>
  defaultTableClose(tokens, idx, options, env, self) + '</div>'
const defaultFence = md.renderer.rules.fence!
md.renderer.rules.fence = (tokens, idx, options, env, self) =>
  `<div class="scroll-x scroll-x--code">${SCROLL_HINT}` +
  defaultFence(tokens, idx, options, env, self) +
  '</div>'

// 知识库正文由 knowledge.ts 懒加载，这里显式排除，避免约 2MB 文本进入首屏 chunk
const raw = import.meta.glob(['../../content/**/*.md', '!../../content/knowledge/**'], {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>

type RawValue = string | string[] | boolean

function parseFrontmatter(source: string): { data: Record<string, RawValue>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source)
  if (!match) return { data: {}, body: source }

  const data: Record<string, RawValue> = {}
  const lines = match[1].split(/\r?\n/)
  let currentKey = ''

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue

    const item = /^\s*-\s+(.*)$/.exec(line)
    if (item && currentKey) {
      const prev = data[currentKey]
      const arr = Array.isArray(prev) ? prev : []
      arr.push(stripQuotes(item[1]))
      data[currentKey] = arr
      continue
    }

    const pair = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (pair) {
      const key = pair[1]
      const value = pair[2].trim()
      currentKey = key
      if (!value) {
        data[key] = []
      } else if (value.startsWith('[') && value.endsWith(']')) {
        data[key] = value
          .slice(1, -1)
          .split(',')
          .map((v) => stripQuotes(v.trim()))
          .filter(Boolean)
      } else if (value === 'true' || value === 'false') {
        data[key] = value === 'true'
      } else {
        data[key] = stripQuotes(value)
      }
    }
  }

  return { data, body: source.slice(match[0].length) }
}

function stripQuotes(value: string): string {
  return value.replace(/^["'](.*)["']$/, '$1').trim()
}

function countReadingMinutes(text: string): number {
  const cjk = (text.match(/[\u4e00-\u9fa5]/g) || []).length
  const words = (text.match(/[A-Za-z0-9]+/g) || []).length
  return Math.max(1, Math.round(cjk / 320 + words / 200))
}

function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// 规则只注册一次，标题归属通过 env 传递，避免多次渲染时互相累积
md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  const inline = tokens[idx + 1]
  const headings = (env as { headings?: TocItem[] } | undefined)?.headings
  if (token.tag === 'h2' && inline && inline.type === 'inline' && headings) {
    const text = inline.content.replace(/[*_`]/g, '')
    const id = `s-${headings.length + 1}`
    token.attrSet('id', id)
    headings.push({ id, text })
  }
  return self.renderToken(tokens, idx, options)
}

function renderWithToc(body: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = []
  const html = md.render(body, { headings: toc })
  return { html, toc }
}

function toArray(value: RawValue | undefined): string[] {
  if (Array.isArray(value)) return value
  if (typeof value === 'string' && value.trim()) return [value.trim()]
  return []
}

function fileName(path: string): string {
  return path.split('/').pop()!.replace(/\.md$/, '')
}

function buildPost(path: string, source: string, lang: Lang): Post {
  const { data, body } = parseFrontmatter(source)
  const { html, toc } = renderWithToc(body)
  const meta: PostMeta = {
    title: String(data.title || fileName(path)),
    slug: String(data.slug || fileName(path)),
    lang,
    date: String(data.date || '1970-01-01'),
    updated: data.updated ? String(data.updated) : undefined,
    category: (String(data.category || 'tech') as Category),
    tags: toArray(data.tags),
    summary: String(data.summary || stripMarkdown(body).slice(0, 90)),
    cover: data.cover ? String(data.cover) : undefined,
    coverAlt: data.coverAlt ? String(data.coverAlt) : undefined,
    coverThumb: data.coverThumb ? String(data.coverThumb) : undefined,
    featured: data.featured === true,
    reprint: data.reprint === true,
    draft: data.draft === true,
    readingMinutes: countReadingMinutes(body)
  }
  return { ...meta, html, toc, plain: stripMarkdown(body) }
}

function buildProject(path: string, source: string, lang: Lang): Project {
  const { data, body } = parseFrontmatter(source)
  const { html, toc } = renderWithToc(body)
  const meta: ProjectMeta = {
    title: String(data.title || fileName(path)),
    slug: String(data.slug || fileName(path)),
    lang,
    summary: String(data.summary || ''),
    cover: data.cover ? String(data.cover) : undefined,
    coverTitle: data.coverTitle ? String(data.coverTitle) : undefined,
    coverSubtitle: data.coverSubtitle ? String(data.coverSubtitle) : undefined,
    coverNote: data.coverNote ? String(data.coverNote) : undefined,
    coverFit: data.coverFit === 'plate' ? 'plate' : data.cover ? 'bleed' : undefined,
    coverPosition: data.coverPosition ? String(data.coverPosition) : undefined,
    stack: toArray(data.stack),
    role: String(data.role || ''),
    period: String(data.period || ''),
    status: (String(data.status || 'live') as ProjectMeta['status']),
    repo: data.repo ? String(data.repo) : undefined,
    demo: data.demo ? String(data.demo) : undefined,
    order: data.order ? Number(data.order) : 0
  }
  return { ...meta, html, toc }
}

const posts: Post[] = []
const projects: Project[] = []

for (const [path, source] of Object.entries(raw)) {
  const isZh = path.includes('/zh/')
  const lang: Lang = isZh ? 'zh' : 'en'
  if (path.includes('/posts/')) {
    posts.push(buildPost(path, source, lang))
  } else if (path.includes('/projects/')) {
    projects.push(buildProject(path, source, lang))
  }
}

posts.sort((a, b) => (a.date < b.date ? 1 : -1))
projects.sort((a, b) => (b.order || 0) - (a.order || 0) || (a.period < b.period ? -1 : 1))

export function listPosts(lang: Lang): Post[] {
  return posts.filter((p) => p.lang === lang && !p.draft)
}

export function getPost(lang: Lang, slug: string): Post | undefined {
  return posts.find((p) => p.lang === lang && p.slug === slug && !p.draft)
}

export function getFeatured(lang: Lang, limit = 3): Post[] {
  const all = listPosts(lang)
  const featured = all.filter((p) => p.featured)
  return (featured.length ? featured : all).slice(0, limit)
}

export function listProjects(lang: Lang): Project[] {
  return projects.filter((p) => p.lang === lang)
}

export function getProject(lang: Lang, slug: string): Project | undefined {
  return projects.find((p) => p.lang === lang && p.slug === slug)
}

export function postsByCategory(lang: Lang, category: string): Post[] {
  return listPosts(lang).filter((p) => p.category === category)
}

export function postsByTag(lang: Lang, tag: string): Post[] {
  return listPosts(lang).filter((p) => p.tags.includes(tag))
}

export function allTags(lang: Lang): { name: string; count: number }[] {
  const map = new Map<string, number>()
  for (const post of listPosts(lang)) {
    for (const tag of post.tags) map.set(tag, (map.get(tag) || 0) + 1)
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
}

export function categoryCount(lang: Lang): { key: Category; count: number }[] {
  const keys: Category[] = ['tech', 'reading', 'life']
  return keys.map((key) => ({
    key,
    count: listPosts(lang).filter((p) => p.category === key).length
  }))
}

export function relatedPosts(lang: Lang, current: Post, limit = 3): Post[] {
  const others = listPosts(lang).filter((p) => p.slug !== current.slug)
  const scored = others.map((p) => {
    const shared = p.tags.filter((t) => current.tags.includes(t)).length
    const sameCategory = p.category === current.category ? 1 : 0
    return { post: p, score: shared * 2 + sameCategory }
  })
  scored.sort((a, b) => b.score - a.score || (a.post.date < b.post.date ? 1 : -1))
  return scored.slice(0, limit).map((s) => s.post)
}

export function neighbors(lang: Lang, current: Post): { prev?: Post; next?: Post } {
  const all = listPosts(lang)
  const index = all.findIndex((p) => p.slug === current.slug)
  return {
    prev: index > 0 ? all[index - 1] : undefined,
    next: index >= 0 && index < all.length - 1 ? all[index + 1] : undefined
  }
}

export function archiveGroups(lang: Lang): { year: string; items: Post[] }[] {
  const groups = new Map<string, Post[]>()
  for (const post of listPosts(lang)) {
    const year = post.date.slice(0, 4)
    if (!groups.has(year)) groups.set(year, [])
    groups.get(year)!.push(post)
  }
  return [...groups.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([year, items]) => ({ year, items }))
}

export function searchPosts(lang: Lang, query: string): Post[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return listPosts(lang)
    .map((post) => {
      const inTitle = post.title.toLowerCase().includes(q) ? 6 : 0
      const inSummary = post.summary.toLowerCase().includes(q) ? 3 : 0
      const inTags = post.tags.some((t) => t.toLowerCase().includes(q)) ? 2 : 0
      const inBody = post.plain.toLowerCase().includes(q) ? 1 : 0
      return { post, score: inTitle + inSummary + inTags + inBody }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || (a.post.date < b.post.date ? 1 : -1))
    .map((item) => item.post)
}

export function snippet(text: string, query: string, size = 80): string {
  const q = query.trim()
  if (!q) return text.slice(0, size)
  const index = text.toLowerCase().indexOf(q.toLowerCase())
  if (index < 0) return text.slice(0, size)
  const start = Math.max(0, index - 24)
  return (start > 0 ? '…' : '') + text.slice(start, start + size)
}

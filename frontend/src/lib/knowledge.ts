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

import type { TocItem } from './types'
// 类型、清单与索引都在轻量层维护：首页只取统计时不会连带 markdown-it / hljs
import { manifest, nodes, nodeById, titleIndex } from './knowledge-index'
import type { KnowledgeNode } from './knowledge-index'

export * from './knowledge-index'

// ---- 正文懒加载（按需分块） ----

const sources = import.meta.glob('../../content/knowledge/**/*.md', {
  query: '?raw',
  import: 'default'
}) as Record<string, () => Promise<string>>

export function hasKnowledgeSource(id: string): boolean {
  return Object.keys(sources).some((k) => k.endsWith(`/${id}.md`))
}

export async function getKnowledgeSource(id: string): Promise<string> {
  const key = Object.keys(sources).find((k) => k.endsWith(`/${id}.md`))
  if (!key) throw new Error(`知识文档不存在：${id}`)
  return sources[key]()
}

// ---- Markdown 渲染（保留原格式；双链转为站内导航） ----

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

const kbMd = new MarkdownIt({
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
    return kbMd.utils.escapeHtml(code)
  }
})

const SCROLL_HINT = '<span class="scroll-x__hint" aria-hidden="true">↔ 滑动 / swipe</span>'
const defaultTableOpen =
  kbMd.renderer.rules.table_open ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
const defaultTableClose =
  kbMd.renderer.rules.table_close ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
kbMd.renderer.rules.table_open = (tokens, idx, options, env, self) =>
  `<div class="scroll-x">${SCROLL_HINT}` + defaultTableOpen(tokens, idx, options, env, self)
kbMd.renderer.rules.table_close = (tokens, idx, options, env, self) =>
  defaultTableClose(tokens, idx, options, env, self) + '</div>'
const defaultFence = kbMd.renderer.rules.fence!
kbMd.renderer.rules.fence = (tokens, idx, options, env, self) =>
  `<div class="scroll-x scroll-x--code">${SCROLL_HINT}` +
  defaultFence(tokens, idx, options, env, self) +
  '</div>'

function resolveDocId(target: string): string | undefined {
  const t = target.replace(/\.md$/i, '').trim()
  const candidates = titleIndex.get(t)
  if (!candidates || candidates.length === 0) return undefined
  return candidates[0]
}

function escapeHtmlAttr(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** 双链预处理：[[#标题]] → 页内锚；[[文档]] → 站内知识节点链接 */
function preprocessWikilinks(body: string, anchorMap: Map<string, string>): string {
  return body.replace(/\[\[([^\]]+)\]\]/g, (m, inner: string) => {
    const label = inner.split('|')[0].trim()
    if (label.startsWith('#')) {
      const text = inner.split('|')[1] || label.slice(1)
      const anchor = anchorMap.get(label.slice(1).trim())
      if (!anchor) return escapeHtmlAttr(text)
      return `<a class="kb-anchor-link" href="#${anchor}">${escapeHtmlAttr(text)}</a>`
    }
    const hashIndex = label.indexOf('#')
    const docName = hashIndex >= 0 ? label.slice(0, hashIndex) : label
    const docId = resolveDocId(docName)
    const text = inner.split('|')[1] || docName
    if (!docId) return escapeHtmlAttr(text)
    return `<a class="kb-wikilink" href="javascript:void(0)" data-doc-id="${escapeHtmlAttr(docId)}">${escapeHtmlAttr(text)}</a>`
  })
}

// 标题归属通过 env 传递；h2/h3 都进目录，id 与双链锚点对齐
kbMd.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  const inline = tokens[idx + 1]
  const state = env as { headings?: TocItem[]; anchorMap?: Map<string, string> } | undefined
  if ((token.tag === 'h2' || token.tag === 'h3') && inline && inline.type === 'inline' && state?.headings && state.anchorMap) {
    const text = inline.content.replace(/[*_`]/g, '').trim()
    let id = state.anchorMap.get(text)
    if (!id) {
      id = `kh-${state.anchorMap.size + 1}`
      state.anchorMap.set(text, id)
    }
    token.attrSet('id', id)
    if (token.tag === 'h2' || token.tag === 'h3') {
      state.headings.push({ id, text })
    }
  }
  return self.renderToken(tokens, idx, options)
}

export function renderKnowledge(body: string): { html: string; toc: TocItem[] } {
  const anchorMap = new Map<string, string>()
  // 预扫描标题建立锚点表（与渲染时顺序一致）
  const headingsInOrder: string[] = []
  for (const m of body.matchAll(/^#{2,3}\s+(.+)$/gm)) {
    const text = m[1].replace(/[*_`]/g, '').trim()
    if (text && !anchorMap.has(text)) {
      anchorMap.set(text, `kh-${anchorMap.size + 1}`)
      headingsInOrder.push(text)
    }
  }
  const processed = preprocessWikilinks(body, anchorMap)
  const toc: TocItem[] = []
  const html = kbMd.render(processed, { headings: toc, anchorMap })
  return { html, toc }
}

// ---- 搜索 ----

export function searchKnowledgeNodes(query: string): KnowledgeNode[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return nodes
    .map((node) => {
      const inTitle = node.title.toLowerCase().includes(q) ? 6 : 0
      const inHeadings = node.headings.some((h) => h.toLowerCase().includes(q)) ? 3 : 0
      const inSummary = node.summary.toLowerCase().includes(q) ? 2 : 0
      return { node, score: inTitle + inHeadings + inSummary }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.node.words - a.node.words)
    .map((item) => item.node)
}

// ---- Obsidian 直开 ----

export function obsidianUrl(node: KnowledgeNode): string {
  return `obsidian://open?vault=${encodeURIComponent(manifest.vault)}&file=${encodeURIComponent(node.id)}`
}

// ---- 编辑保存（仅开发环境有 /__kb/save 中间件） ----

export function isDevSaveAvailable(): boolean {
  return import.meta.env.DEV
}

export async function saveKnowledgeSource(id: string, content: string): Promise<void> {
  const res = await fetch('/__kb/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, content })
  })
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(data?.error || `保存失败（HTTP ${res.status}）`)
  }
}

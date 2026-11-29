/**
 * 知识库的「轻索引」层。
 *
 * 只依赖清单 JSON，不引入 markdown-it / highlight.js。
 * 首页、星图概览这类只需要统计与标题的场景从这里取数，
 * 避免为了显示「138 个知识点」把整条 Markdown 渲染链拉进首屏。
 */
import manifestJson from '../../content/knowledge-manifest.json'

export interface KnowledgeNode {
  id: string
  title: string
  topic: string
  dir: string
  summary: string
  headings: string[]
  words: number
  links: string[]
  mtime: string
  sourcePath: string
}

export interface KnowledgeEdge {
  source: string
  target: string
  kind: 'link' | 'mention'
  weight: number
}

export interface KnowledgeTopic {
  name: string
  count: number
  color: string
}

export interface KnowledgeManifest {
  version: number
  generatedAt: string
  sourceRoot: string
  vault: string
  nodes: KnowledgeNode[]
  edges: KnowledgeEdge[]
  topics: KnowledgeTopic[]
}

export const manifest = manifestJson as unknown as KnowledgeManifest

export const nodes = manifest.nodes

export const nodeById = new Map(nodes.map((n) => [n.id, n]))

const degree = new Map<string, number>()
for (const e of manifest.edges) {
  degree.set(e.source, (degree.get(e.source) || 0) + 1)
  degree.set(e.target, (degree.get(e.target) || 0) + 1)
}

export const titleIndex = new Map<string, string[]>()
for (const n of nodes) {
  if (!titleIndex.has(n.title)) titleIndex.set(n.title, [])
  titleIndex.get(n.title)!.push(n.id)
}

const topicColorMap = new Map(manifest.topics.map((t) => [t.name, t.color]))
const FALLBACK_COLOR = '#8fa3c7'

export function listKnowledgeNodes(): KnowledgeNode[] {
  return nodes
}

export function getKnowledgeNode(id: string): KnowledgeNode | undefined {
  return nodeById.get(id)
}

export function knowledgeDegree(id: string): number {
  return degree.get(id) || 0
}

export function knowledgeEdgeCount(): number {
  return manifest.edges.length
}

export function knowledgeEdges(): KnowledgeEdge[] {
  return manifest.edges
}

export function knowledgeTopics(): KnowledgeTopic[] {
  return manifest.topics
}

export function knowledgeMeta(): { generatedAt: string; vault: string; sourceRoot: string } {
  return { generatedAt: manifest.generatedAt, vault: manifest.vault, sourceRoot: manifest.sourceRoot }
}

export function topicColor(topic: string): string {
  return topicColorMap.get(topic) || FALLBACK_COLOR
}

export function backlinksOf(id: string): { node: KnowledgeNode; kind: KnowledgeEdge['kind'] }[] {
  const out: { node: KnowledgeNode; kind: KnowledgeEdge['kind'] }[] = []
  for (const e of manifest.edges) {
    if (e.target === id && e.source !== id) {
      const node = nodeById.get(e.source)
      if (node) out.push({ node, kind: e.kind })
    }
  }
  return out.sort((a, b) => (a.kind === 'link' ? -1 : 1) - (b.kind === 'link' ? -1 : 1))
}

export function outgoingOf(id: string): { node: KnowledgeNode; kind: KnowledgeEdge['kind'] }[] {
  const out: { node: KnowledgeNode; kind: KnowledgeEdge['kind'] }[] = []
  for (const e of manifest.edges) {
    if (e.source === id && e.target !== id) {
      const node = nodeById.get(e.target)
      if (node) out.push({ node, kind: e.kind })
    }
  }
  return out.sort((a, b) => (a.kind === 'link' ? -1 : 1) - (b.kind === 'link' ? -1 : 1))
}

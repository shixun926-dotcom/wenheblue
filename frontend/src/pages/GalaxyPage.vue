<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import {auth} from '../lib/auth'
import GalaxyStudy from '../components/GalaxyStudy.vue'
import GalaxyCanvas from '../components/GalaxyCanvas.vue'
import KnowledgePanel from '../components/KnowledgePanel.vue'
import { listKnowledgeNodes, knowledgeEdges, knowledgeTopics, topicColor, searchKnowledgeNodes, knowledgeMeta, getKnowledgeNode } from '../lib/knowledge'
import type { KnowledgeNode } from '../lib/knowledge'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

const stars = ref<Record<string,number>>({})
const nodes = listKnowledgeNodes()
const edges = knowledgeEdges()
const topics = knowledgeTopics()
const meta = knowledgeMeta()

const topicColors = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {}
  for (const tp of topics) map[tp.name] = tp.color
  return map
})

// ---- 筛选 ----
const query = ref('')
const activeTopics = ref<Set<string>>(new Set())
const selectedId = ref<string | null>(null)

const matchedNodes = computed(() => searchKnowledgeNodes(query.value))
const matchedSet = computed<Set<string> | null>(() => (query.value.trim() ? new Set(matchedNodes.value.map((n) => n.id)) : null))
const visibleSet = computed<Set<string> | null>(() => (activeTopics.value.size ? new Set(nodes.filter((n) => activeTopics.value.has(n.topic)).map((n) => n.id)) : null))

const selectedNode = computed<KnowledgeNode | null>(() => (selectedId.value ? getKnowledgeNode(selectedId.value) || null : null))

function toggleTopic(name: string) {
  const next = new Set(activeTopics.value)
  if (next.has(name)) next.delete(name)
  else next.add(name)
  activeTopics.value = next
}

function clearTopics() {
  activeTopics.value = new Set()
}

function resetAll() {
  query.value = ''
  clearTopics()
  selectedId.value = null
  canvasRef.value?.resetView()
}

// ---- 抽屉 ----
const panelNode = ref<KnowledgeNode | null>(null)

function onSelect(id: string) {
  selectedId.value = id
  panelNode.value = getKnowledgeNode(id) || null
}

function onNavigate(id: string) {
  selectedId.value = id
  panelNode.value = getKnowledgeNode(id) || null
  canvasRef.value?.focusNode(id)
}

function onSearchEnter() {
  const first = matchedNodes.value[0]
  if (first) onNavigate(first.id)
}

// ---- 快捷键 ----
function onKeydown(event: KeyboardEvent) {
  const isInput = ['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)
  // 编辑中的文本域里 Escape 不关闭面板，避免误丢未保存内容
  if (event.key === 'Escape' && !isInput) {
    panelNode.value = null
    selectedId.value = null
  }
  if (isInput) return
  if (event.key === '+' || event.key === '=') canvasRef.value?.zoomBy(1.25)
  if (event.key === '-') canvasRef.value?.zoomBy(0.8)
  if (event.key === '0') canvasRef.value?.fitView()
}

const canvasRef = ref<InstanceType<typeof GalaxyCanvas> | null>(null)

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="galaxy-page">
    <div class="galaxy-stage glass">
      <GalaxyCanvas
        ref="canvasRef"
        :nodes="nodes"
        :stars="stars"
        :edges="edges"
        :topic-colors="topicColors"
        :visible="visibleSet"
        :matched="matchedSet"
        :selected-id="selectedId"
        @select="onSelect"
      />

      <div class="galaxy-toolbar">
        <div class="gt-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          <input
            v-model="query"
            type="search"
            :placeholder="t(lang, 'galaxy.searchHint')"
            @keydown.enter="onSearchEnter"
          />
        </div>
        <div class="gt-topics">
          <button
            v-for="tp in topics"
            :key="tp.name"
            class="gt-chip"
            :class="{ active: activeTopics.has(tp.name) }"
            type="button"
            @click="toggleTopic(tp.name)"
          >
            <span class="dot" :style="{ background: tp.color }" />{{ tp.name }}
            <em>{{ tp.count }}</em>
          </button>
          <button v-if="activeTopics.size" class="gt-chip clear" type="button" @click="clearTopics">{{ t(lang, 'galaxy.clearFilter') }}</button>
        </div>
        <div class="gt-zoom">
          <button type="button" :title="'-'" @click="canvasRef?.zoomBy(0.8)">−</button>
          <button type="button" :title="'+'" @click="canvasRef?.zoomBy(1.25)">+</button>
          <button type="button" :title="t(lang, 'galaxy.fit')" @click="canvasRef?.fitView()">⤢</button>
          <button type="button" :title="t(lang, 'galaxy.reset')" @click="resetAll">↺</button>
        </div>
      </div>

      <GalaxyStudy :key="auth.state.user?.pid" :en="lang === 'en'" @stars="stars = $event" @read="onNavigate" />

      <KnowledgePanel
        v-if="panelNode"
        :node="panelNode"
        :lang="lang"
        @close="panelNode = null; selectedId = null"
        @navigate="onNavigate"
      />

      <div class="galaxy-status">
        <span>{{ nodes.length }} {{ t(lang, 'galaxy.unitNodes') }} · {{ edges.length }} {{ t(lang, 'galaxy.unitEdges') }}</span>
        <span class="sep">·</span>
        <span class="hint-desktop">{{ t(lang, 'galaxy.hint') }}</span>
        <span class="hint-touch">{{ t(lang, 'galaxy.hintTouch') }}</span>
        <span class="sep">·</span>
        <span class="muted">{{ t(lang, 'galaxy.sourceNote') }} {{ meta.generatedAt.slice(0, 10) }}</span>
      </div>
    </div>
  </div>
</template>

<style>
/* 知识面板内的双链与图片（v-html 内容拿不到 scoped 属性，需全局规则限定作用域） */
.kb-markdown .kb-wikilink,
.kb-markdown .kb-anchor-link {
  color: var(--accent);
  text-decoration: none;
  border-bottom: 1px dashed currentColor;
  cursor: pointer;
}

.kb-markdown .kb-wikilink:hover,
.kb-markdown .kb-anchor-link:hover {
  color: var(--accent-strong);
}

.kb-markdown img {
  max-width: 100%;
  border-radius: var(--radius-img);
}

.kb-markdown .md-body {
  font-size: 15.5px;
}

.kb-markdown p {
  margin: 0 0 14px;
}
</style>

<style scoped>
.galaxy-page {
  padding: 12px 14px 12px;
  max-width: var(--container);
  margin: 0 auto;
}

.galaxy-stage {
  position: relative;
  height: calc(100dvh - var(--header-total-h) - 28px);
  min-height: 520px;
  border-radius: var(--radius-panel);
  border: 1px solid var(--glass-border);
  background: var(--glass);
  backdrop-filter: blur(var(--glass-blur));
  box-shadow: var(--glass-shadow);
  overflow: hidden;
}

/* 舞台固定深空底色：白天模式下也保留星系效果，只有详情面板沿用全站主题 */
.galaxy-stage {
  background: radial-gradient(1200px 800px at 28% 18%, rgba(19, 28, 61, 0.92) 0%, rgba(11, 17, 38, 0.95) 55%, rgba(7, 11, 24, 0.97) 100%);
  border-color: rgba(120, 145, 210, 0.16);
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.45), inset 0 0 90px rgba(40, 70, 160, 0.08);
}

/* 悬浮在深空上的控件改用深色读字与玻璃底，避免白天主题下浅字浅底看不清 */
.galaxy-toolbar,
.galaxy-status {
  --glass-strong: rgba(9, 15, 29, 0.9);
  --glass-border: rgba(214, 227, 255, 0.14);
  --text-primary: #f4f1e8;
  --text-secondary: #c3c6cb;
  --text-muted: #a9b2c1;
  --accent: #f2c45c;
  --accent-strong: #ffd97e;
}

.galaxy-toolbar {
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 4;
  pointer-events: none;
}

.galaxy-toolbar > * {
  pointer-events: auto;
}

.gt-search {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  padding: 8px 16px;
  width: min(340px, 100%);
  color: var(--text-muted);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.25);
}

.gt-search input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-size: 13px;
}

.gt-topics {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-width: min(640px, 72%);
}

.gt-chip { flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  background: var(--glass-strong);
  color: var(--text-secondary);
  cursor: pointer;
  backdrop-filter: blur(8px);
}

.gt-chip em {
  font-style: normal;
  color: var(--text-muted);
  font-size: var(--fs-xs);
}

.gt-chip.active {
  border-color: var(--accent);
  color: var(--accent);
}

.gt-chip.clear {
  color: var(--text-muted);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.gt-zoom {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  gap: 6px;
  z-index: 4; /* 详情抽屉打开时被面板盖住，避免悬空误触 */
}

.gt-zoom button {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--glass-border);
  background: var(--glass-strong);
  color: var(--text-secondary);
  font-size: 15px;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: color 160ms, border-color 160ms, transform 160ms;
}

.gt-zoom button:hover {
  color: var(--accent);
  border-color: var(--accent);
  transform: scale(1.08);
}

.galaxy-status {
  position: absolute;
  left: 16px;
  bottom: 12px;
  font-size: 12px;
  color: var(--text-muted);
  z-index: 4;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.galaxy-status .muted {
  opacity: 0.75;
}

@media (max-width: 1199px) {
  .galaxy-toolbar {
    right: 12px;
  }
}

@media (max-width: 899px) {
  .galaxy-page {
    padding: 8px 6px;
  }

  .galaxy-stage {
    min-height: 480px;
  }

  .galaxy-status .sep, .galaxy-status .muted, .galaxy-status .hint-desktop { display:none; }
  .gt-zoom { top: 94px; left: 0; right: auto; }
  .gt-search { box-sizing: border-box; }
  .gt-topics {
    max-width: 100%; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none;
  }
}
</style>

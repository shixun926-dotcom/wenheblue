<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { getKnowledgeSource, renderKnowledge, topicColor, isDevSaveAvailable, saveKnowledgeSource, obsidianUrl, backlinksOf, outgoingOf, knowledgeDegree } from '../lib/knowledge'
import type { KnowledgeNode } from '../lib/knowledge'
import { t } from '../lib/i18n'
import type { Lang, TocItem } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const props = withDefaults(defineProps<{ node: KnowledgeNode | null; lang: Lang; sheetExpanded?: boolean }>(), { sheetExpanded: undefined })
const emit = defineEmits<{ close: []; navigate: [id: string]; saved: [id: string]; expandSheet: [] }>()

const tab = ref<'read' | 'edit'>('read')
const loading = ref(false)
const error = ref('')
const html = ref('')
const toc = ref<TocItem[]>([])
const body = ref('')
const editText = ref('')
const previewing = ref(false)
const saving = ref(false)
const savedTip = ref(false)
const wide = ref(false)
const fullscreen = computed(() => props.sheetExpanded ?? wide.value)
function toggleSize() {
  if (props.sheetExpanded !== undefined) emit('expandSheet')
  else wide.value = !wide.value
}
const bodyEl = ref<HTMLElement | null>(null)

const outLinks = computed(() => (props.node ? outgoingOf(props.node.id) : []))
const inLinks = computed(() => (props.node ? backlinksOf(props.node.id) : []))
const degree = computed(() => (props.node ? knowledgeDegree(props.node.id) : 0))
const devSave = isDevSaveAvailable()

async function load(node: KnowledgeNode) {
  loading.value = true
  error.value = ''
  savedTip.value = false
  tab.value = 'read'
  previewing.value = false
  try {
    const source = await getKnowledgeSource(node.id)
    body.value = source
    editText.value = source
    const rendered = renderKnowledge(stripFrontmatter(source))
    html.value = rendered.html
    toc.value = rendered.toc
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
}

function stripFrontmatter(source: string): string {
  const m = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(source)
  return m ? source.slice(m[0].length) : source
}

watch(
  () => props.node?.id,
  (id) => {
    if (id && props.node) load(props.node)
  },
  { immediate: true }
)

async function onSave() {
  if (!props.node || saving.value) return
  saving.value = true
  error.value = ''
  try {
    await saveKnowledgeSource(props.node.id, editText.value)
    body.value = editText.value
    const rendered = renderKnowledge(stripFrontmatter(editText.value))
    html.value = rendered.html
    toc.value = rendered.toc
    savedTip.value = true
    previewing.value = false
    tab.value = 'read'
    emit('saved', props.node.id)
    setTimeout(() => (savedTip.value = false), 2600)
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    saving.value = false
  }
}

function onGiveUp() {
  editText.value = body.value
  previewing.value = false
  tab.value = 'read'
}

function scrollToHeading(id: string) {
  const target = bodyEl.value?.querySelector(`#${CSS.escape(id)}`)
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function onBodyClick(event: MouseEvent) {
  const target = event.target as HTMLElement
  const anchor = target.closest('a')
  if (!anchor) return
  const docId = anchor.getAttribute('data-doc-id')
  if (docId) {
    event.preventDefault()
    emit('navigate', docId)
    return
  }
  const href = anchor.getAttribute('href') || ''
  if (href.startsWith('#') && href.length > 1) {
    event.preventDefault()
    scrollToHeading(href.slice(1))
  }
}

function updatedAt(): string {
  return props.node ? props.node.mtime.slice(0, 10) : ''
}
</script>

<template>
  <aside class="kb-panel glass" :class="{ fullscreen }">
    <template v-if="node">
      <header class="kb-head">
        <div class="kb-head-top">
          <span class="kb-topic" :style="{ color: topicColor(node.topic), borderColor: topicColor(node.topic) }">{{ node.topic }}</span>
          <span class="kb-degree">{{ degree }} {{ t(lang, 'galaxy.links') }}</span>
          <div class="kb-head-actions">
            <a class="kb-mini-btn" :href="obsidianUrl(node)" :title="t(lang, 'galaxy.openObsidian')">Obsidian <NavArrow name="up-right" variant="line" /></a>
            <button class="kb-mini-btn" type="button" @click="toggleSize()">
              {{ fullscreen ? t(lang, 'galaxy.exitFullscreen') : t(lang, 'galaxy.fullscreen') }}
            </button>
            <button class="kb-close" type="button" :aria-label="t(lang, 'nav.close')" @click="emit('close')">✕</button>
          </div>
        </div>
        <h2 class="kb-title">{{ node.title }}</h2>
        <p class="kb-meta">
          {{ node.dir || node.topic }} · {{ node.words }} {{ t(lang, 'galaxy.chars') }} · {{ t(lang, 'galaxy.updated') }} {{ updatedAt() }}
        </p>
      </header>

      <div class="kb-tabs" role="tablist">
        <button :class="{ active: tab === 'read' }" type="button" @click="tab = 'read'">{{ t(lang, 'galaxy.read') }}</button>
        <button :class="{ active: tab === 'edit' }" type="button" @click="tab = 'edit'">{{ t(lang, 'galaxy.edit') }}</button>
      </div>

      <div ref="bodyEl" class="kb-body" @click="onBodyClick">
        <div v-if="loading" class="kb-state">{{ t(lang, 'common.loading') }}…</div>
        <div v-else-if="error" class="kb-state kb-error">{{ error }}</div>

        <template v-else-if="tab === 'read'">
          <div v-if="savedTip" class="kb-saved">{{ t(lang, 'galaxy.saved') }}</div>
          <div class="kb-markdown md-body" v-html="html" />
        </template>

        <template v-else>
          <div class="kb-edit-bar">
            <button class="kb-btn" type="button" :disabled="saving || !devSave" @click="onSave">
              {{ saving ? t(lang, 'galaxy.saving') : t(lang, 'galaxy.save') }}
            </button>
            <button class="kb-btn ghost" type="button" @click="previewing = !previewing">
              {{ previewing ? t(lang, 'galaxy.backEdit') : t(lang, 'galaxy.preview') }}
            </button>
            <button class="kb-btn ghost" type="button" @click="onGiveUp">{{ t(lang, 'galaxy.giveUp') }}</button>
            <span v-if="!devSave" class="kb-readonly">{{ t(lang, 'galaxy.readOnly') }}</span>
            <span v-else class="kb-readonly ok"><NavArrow name="right" variant="line" /> {{ node.sourcePath }}</span>
          </div>
          <textarea v-if="!previewing" v-model="editText" class="kb-editor" spellcheck="false" />
          <div v-else class="kb-markdown md-body" v-html="renderKnowledge(stripFrontmatter(editText)).html" />
        </template>
      </div>

      <footer class="kb-foot">
        <div v-if="toc.length" class="kb-toc">
          <p class="kb-foot-label">{{ t(lang, 'galaxy.toc') }}</p>
          <ul>
            <li v-for="item in toc" :key="item.id" :class="'lv-' + (item.id.startsWith('s-') ? '2' : '3')">
              <button type="button" @click="scrollToHeading(item.id)">{{ item.text }}</button>
            </li>
          </ul>
        </div>
        <div class="kb-links">
          <div v-if="outLinks.length">
            <p class="kb-foot-label">{{ t(lang, 'galaxy.outgoing') }}</p>
            <ul>
              <li v-for="l in outLinks" :key="l.node.id">
                <button type="button" @click="emit('navigate', l.node.id)">
                  <span class="dot" :style="{ background: topicColor(l.node.topic) }" />{{ l.node.title }}
                </button>
              </li>
            </ul>
          </div>
          <div v-if="inLinks.length">
            <p class="kb-foot-label">{{ t(lang, 'galaxy.incoming') }}</p>
            <ul>
              <li v-for="l in inLinks.slice(0, 8)" :key="l.node.id">
                <button type="button" @click="emit('navigate', l.node.id)">
                  <span class="dot" :style="{ background: topicColor(l.node.topic) }" />{{ l.node.title }}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </template>
  </aside>
</template>

<style scoped>
.kb-panel {
  position: absolute;
  top: 12px;
  right: 12px;
  bottom: 12px;
  width: min(460px, calc(100vw - 24px));
  border-radius: var(--radius-panel);
  border: 1px solid var(--glass-border);
  background: var(--glass);
  backdrop-filter: blur(var(--glass-blur));
  box-shadow: var(--glass-shadow);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 5;
}

.kb-panel.fullscreen {
  width: calc(100% - 24px);
}

.kb-head {
  padding: 16px 18px 10px;
  border-bottom: 1px solid var(--border-subtle);
}

.kb-head-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.kb-topic {
  font-size: 12px;
  padding: 2px 10px;
  border: 1px solid;
  border-radius: var(--radius-chip);
}

.kb-degree {
  font-size: 12px;
  color: var(--text-muted);
}

.kb-head-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.kb-mini-btn {
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--glass-soft);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-btn);
  padding: 4px 10px;
  cursor: pointer;
  text-decoration: none;
}

.kb-mini-btn:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.kb-close {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 15px;
  cursor: pointer;
  padding: 2px 4px;
}

.kb-close:hover {
  color: var(--text-primary);
}

.kb-title {
  margin: 10px 0 4px;
  font-size: 19px;
  line-height: 1.35;
  color: var(--text-primary);
}

.kb-meta {
  margin: 0;
  font-size: 12px;
  color: var(--text-muted);
}

.kb-tabs {
  display: flex;
  gap: 4px;
  padding: 8px 18px 0;
}

.kb-tabs button {
  border: none;
  background: none;
  color: var(--text-muted);
  font-size: 13px;
  padding: 6px 12px;
  border-radius: var(--radius-btn) var(--radius-btn) 0 0;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}

.kb-tabs button.active {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.kb-body {
  flex: 1;
  overflow-y: auto;
  padding: 14px 18px 22px;
}

.kb-state {
  color: var(--text-muted);
  font-size: 13px;
  padding: 24px 0;
  text-align: center;
}

.kb-error {
  color: #e0806d;
}

.kb-saved {
  font-size: 12px;
  color: var(--accent);
  background: var(--accent-soft);
  border-radius: var(--radius-btn);
  padding: 6px 12px;
  margin-bottom: 12px;
}

.kb-edit-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.kb-btn {
  font-size: 13px;
  padding: 6px 14px;
  border-radius: var(--radius-btn);
  border: 1px solid var(--accent);
  background: var(--accent);
  color: var(--accent-contrast);
  cursor: pointer;
}

.kb-btn:disabled {
  opacity: 0.6;
  cursor: default;
}

.kb-btn.ghost {
  background: none;
  color: var(--text-secondary);
  border-color: var(--border-subtle);
}

.kb-readonly {
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.kb-readonly.ok {
  color: var(--text-secondary);
}

.kb-editor {
  width: 100%;
  min-height: 420px;
  resize: vertical;
  background: var(--glass-soft);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-btn);
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.7;
  padding: 12px;
}

.kb-foot {
  border-top: 1px solid var(--border-subtle);
  padding: 12px 18px 16px;
  max-height: 38%;
  overflow-y: auto;
}

.kb-foot-label {
  margin: 8px 0 4px;
  font-size: var(--fs-xs);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.kb-toc ul,
.kb-links ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.kb-toc button,
.kb-links button {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 12.5px;
  padding: 3px 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  text-align: left;
}

.kb-toc button:hover,
.kb-links button:hover {
  color: var(--accent);
}

.kb-toc li.lv-3 button {
  padding-left: 14px;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
}

@media (max-width: 899px) {
  .kb-panel {
    top: auto;
    left: 12px;
    height: 72%;
  }
}
</style>

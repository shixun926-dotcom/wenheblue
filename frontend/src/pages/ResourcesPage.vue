<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute } from 'vue-router'
import { downloadApi } from '../lib/api'
import { auth } from '../lib/auth'
import { listResources, searchResources } from '../lib/resources'
import type { Resource, ResourceCategory } from '../lib/resources'
import { t, formatDate } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

const all = computed(() => listResources(lang.value))
const query = ref('')
const category = ref<ResourceCategory | 'all'>('all')
const results = computed(() => searchResources(lang.value, query.value, category.value))

const filters = computed(() => [
  { key: 'all' as const, label: t(lang.value, 'resources.all') },
  { key: 'document' as const, label: t(lang.value, 'resources.category.document') },
  { key: 'software' as const, label: t(lang.value, 'resources.category.software') },
  { key: 'archive' as const, label: t(lang.value, 'resources.category.archive') },
  { key: 'other' as const, label: t(lang.value, 'resources.category.other') }
])

usePageMeta(t(lang.value, 'resources.title'), t(lang.value, 'resources.desc'))

function pad(index: number): string {
  return String(index + 1).padStart(2, '0')
}

function reset() {
  query.value = ''
  category.value = 'all'
}

const copied = ref('')
const downloading = ref('')
const downloadError = ref('')
let timer: number | undefined

/** 登录后才换取一次性下载票据；票据不暴露会话 token，也不允许前端指定任意 URL。 */
async function download(item: Resource) {
  if (!auth.requireLogin()) return
  downloading.value = item.slug
  downloadError.value = ''
  try {
    const { ticket } = await downloadApi.ticket(item.slug)
    const link = document.createElement('a')
    link.href = `/api/downloads/file?ticket=${encodeURIComponent(ticket)}`
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    document.body.appendChild(link)
    link.click()
    link.remove()
  } catch (e) {
    downloadError.value = (e as Error).message
  } finally {
    downloading.value = ''
  }
}

async function copyHash(item: Resource) {
  if (!item.sha256) return
  try {
    await navigator.clipboard.writeText(item.sha256)
    copied.value = item.slug
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      copied.value = ''
    }, 1800)
  } catch {
    // 剪贴板不可用时保持安静，不影响下载
  }
}

onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <div class="page container">
    <header class="page-head">
      <p class="page-kicker"><span class="dot" />FILES — FROM THE POSTS</p>
      <div class="page-title-row">
        <h1 class="page-title">{{ t(lang, 'resources.title') }}</h1>
        <span class="count">{{ t(lang, 'resources.count', { n: all.length }) }}</span>
      </div>
      <p class="page-desc">{{ t(lang, 'resources.desc') }}</p>
    </header>

    <div class="toolbar">
      <label class="search">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
        <input
          v-model="query"
          type="search"
          :placeholder="t(lang, 'resources.searchHint')"
          :aria-label="t(lang, 'resources.searchHint')"
        />
        <button v-if="query" type="button" class="clear" :aria-label="t(lang, 'resources.clear')" @click="query = ''">×</button>
      </label>

      <div class="filters" role="group" :aria-label="t(lang, 'resources.filterLabel')">
        <button
          v-for="item in filters"
          :key="item.key"
          type="button"
          class="chip"
          :class="{ active: category === item.key }"
          :aria-pressed="category === item.key"
          @click="category = item.key"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <ol v-if="results.length" class="list">
      <li v-for="(item, index) in results" :key="item.slug" class="item">
        <span class="idx">{{ pad(index) }}</span>

        <div class="body">
          <div class="headline">
            <span class="name">{{ item.title }}</span>
            <span class="format">{{ item.ext.toUpperCase() }}</span>
          </div>

          <div class="details">
            <p class="summary">{{ item.summary }}</p>

            <div class="meta">
              <span class="meta-label">{{ t(lang, 'resources.file') }}</span>
              <span class="file" :title="item.fileName">{{ item.fileName }}</span>
              <span class="meta-dot">·</span>
              <span>{{ item.size }}</span>
              <template v-if="item.sourcePost">
                <span class="meta-dot">·</span>
                <RouterLink :to="item.post!" class="source">
                  {{ t(lang, 'resources.source') }}：{{ item.sourcePost.title }}
                </RouterLink>
              </template>
              <template v-if="item.date">
                <span class="meta-dot">·</span>
                <span>{{ formatDate(lang, item.date) }}</span>
              </template>
            </div>

            <details v-if="item.sha256" class="hash">
              <summary>{{ t(lang, 'resources.sha256') }}</summary>
              <code>{{ item.sha256 }}</code>
              <button type="button" class="copy" @click="copyHash(item)">
                {{ copied === item.slug ? t(lang, 'resources.copied') : t(lang, 'resources.copyHash') }}
              </button>
            </details>
          </div>
        </div>

        <button
          class="download"
          type="button"
          :disabled="downloading === item.slug"
          :aria-label="`${t(lang, 'resources.download')} ${item.fileName}`"
          @click="download(item)"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5" />
            <path d="M4 17v3h16v-3" />
          </svg>
          <span>{{ downloading === item.slug ? t(lang, 'resources.preparing') : t(lang, 'resources.download') }}</span>
        </button>
      </li>
    </ol>

    <div v-else class="empty">
      <p>{{ t(lang, 'resources.empty') }}</p>
      <button type="button" class="reset" @click="reset">{{ t(lang, 'resources.clear') }}</button>
    </div>

    <p v-if="downloadError" class="download-error" role="alert">{{ downloadError }}</p>
    <p class="note">{{ t(lang, 'resources.note') }}</p>
  </div>
</template>

<style scoped>
.count {
  align-self: center;
  padding: 5px 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 30px 0 8px;
}

.search {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(360px, 100%);
  height: 40px;
  padding: 0 14px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  color: var(--text-muted);
  background: var(--bg-subtle);
  transition: border-color 160ms linear, color 160ms linear;
}

.search:focus-within {
  border-color: var(--accent);
  color: var(--accent);
}

.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 13px;
  color: var(--text-primary);
}

.search input::placeholder {
  color: var(--text-muted);
}

.search input::-webkit-search-cancel-button {
  display: none;
}

.clear {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  font-size: 16px;
  line-height: 1;
  color: var(--text-muted);
}

.clear:hover {
  color: var(--accent);
  background: var(--accent-soft);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  padding: 7px 14px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  font-size: 12px;
  color: var(--text-secondary);
  transition: color 160ms linear, border-color 160ms linear, background-color 160ms linear;
}

.chip:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.chip.active {
  color: var(--accent-contrast);
  border-color: var(--accent);
  background: var(--accent);
}

.list {
  list-style: none;
  margin: 34px 0 0;
  padding: 0;
  border-top: 1px solid var(--border-subtle);
}

.item {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) auto;
  align-items: start;
  gap: 20px;
  padding: 26px 0 28px;
  border-bottom: 1px solid var(--border-subtle);
  transition: background-color 160ms linear;
}

.item:hover {
  background: rgba(255, 255, 255, 0.02);
}

:root[data-theme='light'] .item:hover {
  background: rgba(22, 32, 50, 0.025);
}

.idx {
  display: grid;
  place-items: center;
  width: 36px;
  height: 28px;
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
  background: var(--bg-subtle);
}

.body {
  min-width: 0;
}

.headline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.name {
  font-size: 19px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: -0.01em;
  color: var(--text-primary);
  transition: color 160ms linear;
}

.item:hover .name {
  color: var(--accent);
}

.format {
  padding: 3px 8px;
  border: 1px solid transparent;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--accent);
  background: var(--accent-soft);
}

.details {
  margin-top: 14px;
  padding-left: 16px;
  border-left: 1px solid var(--border-subtle);
}

.summary {
  margin-top: 0;
  font-size: 13px;
  line-height: 1.75;
  color: var(--text-secondary);
  text-wrap: pretty;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  margin-top: 12px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.meta-label {
  padding: 2px 6px;
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  background: var(--bg-subtle);
}

.file {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 500;
  color: var(--text-secondary);
  overflow-wrap: anywhere;
}

.meta-dot {
  opacity: 0.45;
}

.source {
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-subtle);
  transition: color 160ms linear, border-color 160ms linear;
}

.source:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.hash {
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px dashed var(--border-subtle);
  font-size: 11px;
  color: var(--text-muted);
}

.hash summary {
  display: inline-block;
  cursor: pointer;
  font-family: var(--font-mono);
  letter-spacing: 0.06em;
}

.hash summary::-webkit-details-marker {
  display: none;
}

.hash summary::before {
  content: '+';
  display: inline-block;
  width: 12px;
  color: var(--accent);
  font-weight: 600;
}

.hash[open] summary::before {
  content: '−';
}

.hash summary:hover {
  color: var(--accent);
}

.hash code {
  display: block;
  margin-top: 8px;
  padding: 8px 10px;
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1.7;
  overflow-wrap: anywhere;
  color: var(--text-secondary);
  background: var(--bg-subtle);
}

.copy {
  margin-top: 6px;
  font-size: 11px;
  color: var(--accent);
  border-bottom: 1px solid currentColor;
}

.download {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 16px;
  border: 1px solid var(--accent);
  border-radius: 999px;
  font-size: 13px;
  color: var(--accent-contrast);
  background: var(--accent);
  white-space: nowrap;
  transition: opacity 160ms linear, transform 200ms var(--ease);
}

.download:hover {
  opacity: 0.86;
  transform: translateY(-1px);
}

.download:disabled {
  opacity: 0.6;
  cursor: wait;
  transform: none;
}

.download-error {
  margin-top: 20px;
  font-size: 12px;
  color: var(--accent);
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  padding: 80px 0;
  font-size: 14px;
  color: var(--text-muted);
}

.reset {
  padding: 8px 16px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  font-size: 12px;
  color: var(--text-secondary);
}

.reset:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.note {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 40px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--text-muted);
}

@media (max-width: 767px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  .search {
    width: 100%;
  }
  .item {
    grid-template-columns: 36px minmax(0, 1fr);
    gap: 12px;
  }
  .download {
    grid-column: 2;
    justify-self: start;
  }
  .details {
    padding-left: 12px;
  }
}

@media (max-width: 639px) {
  .format {
    font-size: var(--fs-chip);
  }
  .file {
    font-size: 12px;
  }
  .copy {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-height: 36px;
    font-size: 12px;
    margin-top: 2px;
  }
  /* 文字链接视觉不变，点击区补到 44px */
  .copy::after {
    content: '';
    position: absolute;
    inset: -4px -8px;
  }
  .download {
    height: 44px;
  }
}
</style>

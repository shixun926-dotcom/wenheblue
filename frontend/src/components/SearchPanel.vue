<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { listPosts, searchPosts, snippet } from '../lib/content'
import { t, formatDate } from '../lib/i18n'
import type { Lang, Post } from '../lib/types'

const props = defineProps<{ lang: Lang }>()
const open = defineModel<boolean>('open', { default: false })

const router = useRouter()
const query = ref('')
const active = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)
let timer: number | undefined

const results = computed<Post[]>(() => {
  if (!query.value.trim()) return listPosts(props.lang).slice(0, 5)
  return searchPosts(props.lang, query.value).slice(0, 8)
})

const isSearching = computed(() => query.value.trim().length > 0)

watch(query, () => {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    active.value = 0
  }, 200)
})

watch(open, async (value) => {
  document.body.style.overflow = value ? 'hidden' : ''
  if (value) {
    query.value = ''
    active.value = 0
    await nextTick()
    inputRef.value?.focus()
  }
})

onBeforeUnmount(() => {
  window.clearTimeout(timer)
  document.body.style.overflow = ''
})

function close() {
  open.value = false
}

function highlight(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  const q = query.value.trim()
  if (!q) return escaped
  const index = escaped.toLowerCase().indexOf(q.toLowerCase())
  if (index < 0) return escaped
  return (
    escaped.slice(0, index) +
    '<mark>' +
    escaped.slice(index, index + q.length) +
    '</mark>' +
    escaped.slice(index + q.length)
  )
}

function go(post: Post) {
  router.push(`/${props.lang}/posts/${post.slug}`)
  close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    close()
    return
  }
  if (!results.value.length) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    active.value = (active.value + 1) % results.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    active.value = (active.value - 1 + results.value.length) % results.value.length
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const target = results.value[active.value]
    if (target) go(target)
  }
}

function onPanelKeydown(event: KeyboardEvent) {
  if (event.key !== 'Tab') return
  const focusables = (event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(
    'input, button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
  )
  if (!focusables.length) return
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="overlay" @click.self="close">
        <div class="panel" role="dialog" aria-modal="true" :aria-label="t(lang, 'search.title')" @keydown="onPanelKeydown">
          <div class="field-row">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.5 4.5" />
            </svg>
            <input
              ref="inputRef"
              v-model="query"
              type="search"
              :placeholder="t(lang, 'search.placeholder')"
              :aria-label="t(lang, 'search.placeholder')"
              @keydown="onKeydown"
            />
            <button class="esc" type="button" @click="close">
              <span class="hint-desktop">Esc</span><span class="hint-touch">{{ t(lang, 'nav.close') }}</span>
            </button>
          </div>

          <div class="results">
            <p class="results-label">{{ isSearching ? t(lang, 'search.title') : t(lang, 'search.recent') }}</p>
            <ul v-if="results.length" role="listbox">
              <li v-for="(post, index) in results" :key="post.slug">
                <button
                  type="button"
                  class="result"
                  :class="{ active: index === active }"
                  role="option"
                  :aria-selected="index === active"
                  @mouseenter="active = index"
                  @click="go(post)"
                >
                  <span class="result-title" v-html="highlight(post.title)" />
                  <span class="result-meta">{{ formatDate(lang, post.date) }}</span>
                  <span v-if="isSearching" class="result-snippet" v-html="highlight(snippet(post.plain, query))" />
                </button>
              </li>
            </ul>
            <p v-else class="empty">{{ t(lang, 'search.empty') }}</p>
          </div>

          <p class="hint-bar">{{ t(lang, 'search.hint') }}</p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 300;
  background: var(--scrim);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 14vh 16px 16px;
}

.panel {
  width: 100%;
  max-width: 660px;
  max-height: 66vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-elevated);
  border: 1px solid var(--glass-border-strong);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-float);
  overflow: hidden;
  animation: panel-in 260ms var(--ease) both;
}

@keyframes panel-in {
  from {
    opacity: 0;
    transform: translateY(-8px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.field-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 22px;
  border-bottom: 1px solid var(--border-subtle);
  color: var(--accent);
}

.field-row input {
  flex: 1;
  min-width: 0;
  border: none;
  background: none;
  font-family: var(--font-display);
  font-size: 19px;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  outline: none;
}

.field-row input::placeholder {
  color: var(--text-muted);
  opacity: 0.7;
}

.esc {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  padding: 5px 10px;
  transition: color 160ms linear, border-color 160ms linear;
}

.esc:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.results {
  overflow-y: auto;
  padding: 4px 12px 12px;
}

.results-label {
  padding: 14px 10px 8px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.result {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 4px 14px;
  width: 100%;
  text-align: left;
  padding: 11px 13px;
  border-left: 1px solid transparent;
  border-radius: 10px;
  transition: background-color 140ms linear, border-color 140ms linear;
}

.result.active {
  background: var(--bg-subtle);
  border-left-color: var(--accent);
}

.result-title {
  font-size: 15.5px;
  font-weight: 500;
  color: var(--text-primary);
}

.result-meta {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.result-snippet {
  grid-column: 1 / -1;
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.7;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.result :deep(mark) {
  background: var(--accent-soft);
  color: var(--accent);
  border-radius: 2px;
  padding: 0 1px;
}

.empty {
  padding: 28px 10px;
  font-size: 14px;
  color: var(--text-muted);
}

.hint-bar {
  padding: 11px 20px;
  border-top: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 160ms linear;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

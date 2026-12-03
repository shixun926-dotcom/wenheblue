<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PostCard from '../components/PostCard.vue'
import { listPosts, searchPosts } from '../lib/content'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'

const route = useRoute()
const router = useRouter()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

const query = ref(String(route.query.q || ''))
const input = ref<HTMLInputElement | null>(null)
const debounced = ref(query.value)
let timer: number | undefined

watch(query, (value) => {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    debounced.value = value
    router.replace({ query: value ? { q: value } : {} })
  }, 200)
})

const results = computed(() => (debounced.value.trim() ? searchPosts(lang.value, debounced.value) : []))
const recent = computed(() => listPosts(lang.value).slice(0, 5))
const shown = computed(() => (debounced.value.trim() ? results.value : recent.value))
const isSearching = computed(() => debounced.value.trim().length > 0)

usePageMeta(t(lang.value, 'search.title'), t(lang.value, 'search.placeholder'))

onMounted(() => input.value?.focus())

function pad(index: number): string {
  return String(index + 1).padStart(2, '0')
}
</script>

<template>
  <div class="page container">
    <header class="page-head">
      <p class="page-kicker"><span class="dot" />SEARCH — LOCAL</p>
      <div class="page-title-row">
        <h1 class="page-title">{{ t(lang, 'search.title') }}</h1>
      </div>
      <p class="page-desc">{{ t(lang, 'search.placeholder') }}</p>
    </header>

    <div class="search-box">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l4.5 4.5" />
      </svg>
      <input
        ref="input"
        v-model="query"
        type="search"
        :placeholder="t(lang, 'search.placeholder')"
        :aria-label="t(lang, 'search.placeholder')"
      />
      <span class="slash">/</span>
    </div>

    <p class="results-label">
      {{ isSearching ? t(lang, 'posts.count', { n: results.length }) : t(lang, 'search.recent') }}
    </p>

    <div v-if="shown.length" class="list">
      <PostCard
        v-for="(post, index) in shown"
        :key="post.slug"
        :post="post"
        variant="row"
        :index="pad(index)"
      />
    </div>

    <p v-else-if="isSearching" class="empty">{{ t(lang, 'search.empty') }}</p>
  </div>
</template>

<style scoped>
.page-head {
  border-bottom: none;
  padding-bottom: 8px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px 0;
  border-bottom: 1px solid var(--border-strong);
  color: var(--text-muted);
  transition: border-color 180ms linear;
}

.search-box:focus-within {
  border-color: var(--accent);
  color: var(--accent);
}

.search-box input {
  flex: 1;
  min-width: 0;
  padding: 6px 0;
  border: none;
  background: none;
  outline: none;
  font-family: var(--font-display);
  font-size: clamp(24px, 3.4vw, 42px);
  font-weight: 500;
  letter-spacing: -0.03em;
  color: var(--text-primary);
}

.search-box input::placeholder {
  color: var(--text-muted);
  opacity: 0.6;
}

.slash {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--border-strong);
}

.results-label {
  margin-top: 36px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.list {
  border-bottom: 1px solid var(--border-subtle);
}

.empty {
  margin-top: 56px;
  font-size: 14px;
  color: var(--text-muted);
}

@media (max-width: 639px) {
  .search-box {
    gap: 12px;
  }
  .search-box input {
    font-size: 22px;
  }
}
</style>

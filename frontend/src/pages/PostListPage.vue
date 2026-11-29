<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import PostCard from '../components/PostCard.vue'
import { categoryCount, listPosts, postsByCategory, postsByTag, allTags } from '../lib/content'
import { categoryLabel, t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang, Post } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

const sort = ref<'new' | 'old'>('new')
const page = ref(1)
const PAGE_SIZE = 10

const filterKind = computed<'category' | 'tag' | null>(() => {
  if (route.path.includes('/categories/')) return 'category'
  if (route.path.includes('/tags/')) return 'tag'
  return null
})

const filterValue = computed(() => decodeURIComponent((route.params.slug as string) || ''))

const all = computed<Post[]>(() => {
  if (filterKind.value === 'category') return postsByCategory(lang.value, filterValue.value)
  if (filterKind.value === 'tag') return postsByTag(lang.value, filterValue.value)
  return listPosts(lang.value)
})

const sorted = computed(() => {
  const items = [...all.value]
  return sort.value === 'new'
    ? items.sort((a, b) => (a.date < b.date ? 1 : -1))
    : items.sort((a, b) => (a.date > b.date ? 1 : -1))
})

const paged = computed(() => sorted.value.slice(0, page.value * PAGE_SIZE))
const hasMore = computed(() => paged.value.length < sorted.value.length)

const heading = computed(() => {
  if (filterKind.value === 'category') return categoryLabel[lang.value][filterValue.value] || filterValue.value
  if (filterKind.value === 'tag') return `# ${filterValue.value}`
  return t(lang.value, 'posts.title')
})

const kicker = computed(() => {
  if (filterKind.value === 'category') return 'CATEGORY — INDEX'
  if (filterKind.value === 'tag') return 'TAG — INDEX'
  return 'WRITING — INDEX'
})

const categories = computed(() => categoryCount(lang.value).filter((c) => c.count > 0))
const tags = computed(() => allTags(lang.value).slice(0, 10))

watch(
  () => route.fullPath,
  () => {
    page.value = 1
  }
)

usePageMeta(heading.value, t(lang.value, 'posts.desc'))

function pad(index: number): string {
  return String(index + 1).padStart(2, '0')
}
</script>

<template>
  <div class="page container">
    <header class="page-head">
      <p class="page-kicker"><span class="dot" />{{ kicker }}</p>
      <div class="page-title-row">
        <h1 class="page-title">{{ heading }}</h1>
      </div>
      <p class="page-desc">{{ t(lang, 'posts.desc') }}</p>
    </header>

    <div class="filters">
      <div class="tabs">
        <RouterLink :to="`/${lang}/posts`" class="tab" :class="{ 'is-active': !filterKind }">
          {{ t(lang, 'posts.all') }}
          <span>{{ String(listPosts(lang).length).padStart(2, '0') }}</span>
        </RouterLink>
        <RouterLink
          v-for="cat in categories"
          :key="cat.key"
          :to="`/${lang}/categories/${cat.key}`"
          class="tab"
          :class="{ 'is-active': filterKind === 'category' && filterValue === cat.key }"
        >
          {{ categoryLabel[lang][cat.key] }}
          <span>{{ String(cat.count).padStart(2, '0') }}</span>
        </RouterLink>
      </div>
      <div class="sort">
        <span class="sort-label">SORT</span>
        <div class="sort-seg" role="group" aria-label="SORT">
          <button type="button" :class="{ on: sort === 'new' }" :aria-pressed="sort === 'new'" @click="sort = 'new'">
            {{ t(lang, 'posts.sortNew') }}
          </button>
          <button type="button" :class="{ on: sort === 'old' }" :aria-pressed="sort === 'old'" @click="sort = 'old'">
            {{ t(lang, 'posts.sortOld') }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="tags.length" class="tag-row">
      <RouterLink v-for="tag in tags" :key="tag.name" :to="`/${lang}/tags/${encodeURIComponent(tag.name)}`" class="tag">
        #{{ tag.name }}<span>{{ tag.count }}</span>
      </RouterLink>
    </div>

    <div v-if="paged.length" class="list">
      <PostCard
        v-for="(post, index) in paged"
        :key="post.slug"
        :post="post"
        variant="row"
        :index="pad(index)"
      />
    </div>

    <div v-else class="empty">
      <p>{{ t(lang, 'posts.empty') }}</p>
      <RouterLink :to="`/${lang}/posts`" class="btn btn-ghost">{{ t(lang, 'posts.clear') }}</RouterLink>
    </div>

    <div v-if="hasMore" class="more">
      <button type="button" class="btn btn-ghost" @click="page += 1">
        {{ t(lang, 'common.more') }} · {{ sorted.length - paged.length }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.page-head {
  padding-bottom: 40px;
}

.filters {
  position: sticky;
  top: var(--header-h);
  z-index: 90;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 14px 0;
  margin: 0 -1px;
  background: var(--scrim);
  backdrop-filter: blur(16px) saturate(1.3);
  -webkit-backdrop-filter: blur(16px) saturate(1.3);
  border-bottom: 1px solid var(--border-subtle);
}

.tabs {
  display: flex;
  align-items: center;
  gap: 26px;
  overflow-x: auto;
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tab {
  display: inline-flex;
  align-items: baseline;
  gap: 7px;
  padding: 5px 0;
  border-bottom: 1px solid transparent;
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  transition: color 160ms linear, border-color 160ms linear;
}

.tab span {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-muted);
}

.tab:hover {
  color: var(--text-primary);
}

.tab.is-active {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.tab.is-active span {
  color: var(--accent);
}

.sort {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  white-space: nowrap;
}

.sort-label {
  opacity: 0.65;
}

.sort-seg {
  display: inline-flex;
  gap: 1px;
  padding: 2px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
}

.sort-seg button {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  transition: color 160ms linear, background-color 160ms linear;
}

.sort-seg button:hover {
  color: var(--text-primary);
}

.sort-seg button.on {
  background: var(--accent-soft);
  color: var(--accent);
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  padding: 18px 0 14px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.tag {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  transition: color 160ms linear;
}

.tag span {
  font-size: 8px;
  color: var(--border-strong);
}

.tag:hover {
  color: var(--accent);
}

.list {
  max-width: 940px;
  padding-top: 2px;
  border-bottom: 1px solid var(--border-subtle);
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  padding: 80px 0;
  color: var(--text-muted);
  font-size: 14px;
}

.more {
  display: flex;
  justify-content: center;
  padding-top: 56px;
}

@media (max-width: 767px) {
  .filters {
    flex-wrap: wrap;
    gap: 10px;
  }
  .tabs {
    width: 100%;
    gap: 20px;
  }
  .sort {
    margin-left: 0;
  }
  .tag-row {
    display: none;
  }
}
</style>

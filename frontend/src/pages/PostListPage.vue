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
  <div class="page is-flat container">
    <header class="page-head">
      <p class="page-kicker"><span class="dot" />{{ kicker }}</p>
      <div class="page-title-row">
        <h1 class="page-title">{{ heading }}</h1>
      </div>
      <p class="page-desc">{{ t(lang, 'posts.desc') }}</p>
    </header>

    <div class="filters">
      <div class="filters-inner">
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
  top: var(--header-total-h);
  z-index: 90;
  margin: 20px calc(var(--page-pad-x) * -1) 0;
  padding: 12px var(--page-pad-x);
  background: var(--glass-strong);
  border-bottom: 1px solid var(--glass-border);
  backdrop-filter: blur(16px) saturate(1.3);
  -webkit-backdrop-filter: blur(16px) saturate(1.3);
}

/* 条带通栏，内容与下方列表同宽同起点，排序按钮不再飘到页面最右 */
.filters-inner {
  display: flex;
  align-items: center;
  gap: 20px;
  max-width: 940px;
}

.tabs {
  display: flex;
  align-items: center;
  gap: 22px;
  overflow-x: auto;
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 34px;
  padding: 0 2px;
  border-bottom: 1px solid transparent;
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  transition: color 160ms linear, border-color 160ms linear;
}

.tab span {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

/* 视觉不变，点击区补到 44px */
.tab::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -5px;
  bottom: -5px;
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
  font-size: var(--fs-xs);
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
  position: relative;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: var(--fs-xs);
  letter-spacing: 0.04em;
  color: var(--text-muted);
  transition: color 160ms linear, background-color 160ms linear;
}

.sort-seg button::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -9px;
  bottom: -9px;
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
  padding: 18px 0 16px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.04em;
  color: var(--text-secondary);
}

.tag {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  transition: color 160ms linear;
}

.tag::after {
  content: '';
  position: absolute;
  left: -2px;
  right: -2px;
  top: -12px;
  bottom: -12px;
}

.tag span {
  font-size: var(--fs-xs);
  color: var(--text-muted);
  opacity: 0.8;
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
  /* 单行吸顶：分类横向滚动，排序收成紧凑分段，避免两条 90px 的吸顶条 */
  .filters-inner {
    flex-wrap: nowrap;
    gap: 12px;
  }
  .tabs {
    flex: 1;
    width: auto;
    min-width: 0;
    gap: 20px;
    -webkit-mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 20px), transparent 100%);
    mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 20px), transparent 100%);
  }
  .sort {
    margin-left: 0;
  }
  .sort-label {
    display: none;
  }
  .tag-row {
    display: none;
  }
}
</style>

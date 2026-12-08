<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { archiveGroups } from '../lib/content'
import { formatMonthDay, t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const groups = computed(() => archiveGroups(lang.value))
const total = computed(() => groups.value.reduce((sum, group) => sum + group.items.length, 0))

usePageMeta(t(lang.value, 'archive.title'), t(lang.value, 'archive.desc'))
</script>

<template>
  <div class="page is-flat container">
    <header class="page-head">
      <p class="page-kicker"><span class="dot" />ARCHIVE — ALL ENTRIES</p>
      <div class="page-title-row">
        <h1 class="page-title">{{ t(lang, 'archive.title') }}</h1>
      </div>
      <p class="page-desc">{{ t(lang, 'archive.desc') }}</p>
    </header>

    <section v-for="group in groups" :key="group.year" class="group">
      <div class="year-col">
        <h2 class="year">{{ group.year }}</h2>
        <span class="year-count">{{ String(group.items.length).padStart(2, '0') }} ENTRIES</span>
      </div>

      <ul class="items">
        <li v-for="post in group.items" :key="post.slug">
          <RouterLink :to="`/${lang}/posts/${post.slug}`" class="item">
            <time :datetime="post.date">{{ formatMonthDay(lang, post.date) }}</time>
            <span class="title">{{ post.title }}</span>
            <span class="reading">{{ t(lang, 'post.reading', { n: post.readingMinutes }) }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.page-head {
  margin-bottom: 16px;
}

.group {
  display: grid;
  grid-template-columns: 196px minmax(0, 1fr);
  gap: 44px;
  padding: 34px 0 40px;
  border-top: 1px solid var(--border-subtle);
}

.year-col {
  align-self: start;
  position: sticky;
  top: calc(var(--header-total-h) + 32px);
}

.year {
  font-size: clamp(46px, 4.6vw, 68px);
  font-weight: 600;
  line-height: 0.92;
  letter-spacing: -0.045em;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.year-count {
  display: block;
  margin-top: 12px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.14em;
  color: var(--text-muted);
}

.items {
  list-style: none;
  margin: 0;
  padding: 0;
  max-width: 820px;
}

.item {
  position: relative;
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) 104px;
  align-items: center;
  gap: 20px;
  padding: 16px 0;
  border-bottom: 1px solid var(--border-subtle);
}

.item::before {
  content: '';
  position: absolute;
  left: -16px;
  top: 16px;
  bottom: 16px;
  width: 2px;
  border-radius: 2px;
  background: var(--accent);
  transform: scaleY(0);
  transform-origin: 50% 0;
  transition: transform 280ms var(--ease);
}

.item:hover::before {
  transform: scaleY(1);
}

.item:first-child {
  padding-top: 4px;
}

.item:hover .title {
  color: var(--accent);
}

time {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.05em;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.title {
  font-size: 16.5px;
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: -0.01em;
  transition: color 160ms linear;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.reading {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.04em;
  color: var(--text-muted);
  text-align: right;
}

@media (max-width: 767px) {
  .group {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    padding: 28px 0 34px;
  }
  .year-col {
    position: static;
    display: flex;
    align-items: baseline;
    gap: 14px;
  }
  .year {
    font-size: 42px;
  }
  .year-count {
    margin-top: 0;
  }
  .item {
    grid-template-columns: 56px minmax(0, 1fr);
    gap: 14px;
  }
  .reading {
    display: none;
  }
}
</style>

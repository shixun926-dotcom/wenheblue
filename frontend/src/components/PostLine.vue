<script setup lang="ts">
import CoverImage from './CoverImage.vue'
import { categoryLabel, formatDate, t } from '../lib/i18n'
import type { Post } from '../lib/types'

const props = defineProps<{ post: Post }>()
const lang = props.post.lang
</script>

<template>
  <RouterLink :to="`/${post.lang}/posts/${post.slug}`" class="line group">
    <time class="date" :datetime="post.date">{{ formatDate(lang, post.date) }}</time>
    <div class="thumb">
      <CoverImage :src="post.cover" :alt="post.coverAlt" :title="post.title" ratio="thumb" />
    </div>
    <span class="title">{{ post.title }}</span>
    <span class="cat">{{ categoryLabel[lang][post.category] }}</span>
    <span class="time">{{ t(lang, 'post.reading', { n: post.readingMinutes }) }}</span>
  </RouterLink>
</template>

<style scoped>
.line {
  display: grid;
  grid-template-columns: 88px 96px minmax(0, 1fr) 88px 76px;
  align-items: center;
  gap: 20px;
  height: 96px;
  border-bottom: 1px solid var(--border-subtle);
  transition: background-color 120ms linear;
}

.line:hover {
  background: var(--bg-subtle);
}

.date {
  font-size: 13px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.thumb {
  border-radius: 4px;
  overflow: hidden;
}

.title {
  font-size: 17px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 120ms linear;
}

.line:hover .title {
  color: var(--brand);
}

.cat,
.time {
  font-size: 13px;
  color: var(--text-muted);
}

.time {
  text-align: right;
}

@media (max-width: 1023px) {
  .line {
    grid-template-columns: 64px minmax(0, 1fr) 78px;
    gap: 14px;
    height: 84px;
  }
  .date,
  .time {
    display: none;
  }
}

@media (max-width: 639px) {
  .line {
    grid-template-columns: 56px minmax(0, 1fr);
    gap: 12px;
    height: 76px;
  }
  .thumb {
    width: 56px;
  }
  .cat {
    display: none;
  }
  .title {
    font-size: 15px;
  }
}
</style>

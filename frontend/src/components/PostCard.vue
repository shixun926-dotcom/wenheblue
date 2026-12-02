<script setup lang="ts">
import CoverImage from './CoverImage.vue'
import NavArrow from './NavArrow.vue'
import { categoryLabel, categoryTone, formatDate, t } from '../lib/i18n'
import type { Post } from '../lib/types'

const props = defineProps<{ post: Post; variant: 'featured' | 'compact' | 'row'; index?: string }>()
const lang = props.post.lang
</script>

<template>
  <RouterLink
    :to="`/${post.lang}/posts/${post.slug}`"
    class="card group"
    :class="[`is-${variant}`, { 'has-cover': !!post.cover }]"
  >
    <template v-if="variant === 'featured'">
      <div class="featured-cover">
        <CoverImage
          :src="post.cover"
          :thumb-src="post.coverThumb"
          :alt="post.coverAlt"
          :title="post.title"
          :label="categoryLabel[lang][post.category]"
          :index="index"
          ratio="16/10"
          hide-title
          eager
        />
      </div>
      <div class="body">
        <div class="meta">
          <span class="cat">
            <i class="cat-dot" :style="{ background: categoryTone[post.category] }" />
            {{ categoryLabel[lang][post.category] }}
          </span>
          <span class="dot">/</span>
          <time :datetime="post.date">{{ formatDate(lang, post.date) }}</time>
          <span class="dot">/</span>
          <span>{{ t(lang, 'post.reading', { n: post.readingMinutes }) }}</span>
          <span v-if="post.reprint" class="reprint">{{ t(lang, 'post.reprint') }}</span>
        </div>
        <h3 class="title">{{ post.title }}</h3>
        <p class="summary">{{ post.summary }}</p>
        <span class="go go--solid go--sm read">{{ t(lang, 'home.readAction') }}<NavArrow name="right" variant="dot" /></span>
      </div>
    </template>

    <template v-else-if="variant === 'compact'">
      <div class="mini">
        <CoverImage
          :src="post.cover"
          :thumb-src="post.coverThumb"
          :alt="post.coverAlt"
          :title="post.title"
          ratio="thumb"
          hide-title
        />
      </div>
      <div class="body">
        <h3 class="title">{{ post.title }}</h3>
        <div class="meta">
          <time :datetime="post.date">{{ formatDate(lang, post.date) }}</time>
          <span class="dot">/</span>
          <span>{{ t(lang, 'post.reading', { n: post.readingMinutes }) }}</span>
        </div>
      </div>
    </template>

    <template v-else>
      <span v-if="index" class="row-no">{{ index }}</span>
      <div class="row-cover">
        <CoverImage
          :src="post.cover"
          :thumb-src="post.coverThumb"
          :alt="post.coverAlt"
          :title="post.title"
          :label="categoryLabel[lang][post.category]"
          ratio="thumb"
        />
      </div>
      <div class="row-body">
        <div class="meta">
          <span class="cat">
            <i class="cat-dot" :style="{ background: categoryTone[post.category] }" />
            {{ categoryLabel[lang][post.category] }}
          </span>
          <span class="dot">/</span>
          <time :datetime="post.date">{{ formatDate(lang, post.date) }}</time>
          <span class="dot">/</span>
          <span>{{ t(lang, 'post.reading', { n: post.readingMinutes }) }}</span>
          <span v-if="post.reprint" class="reprint">{{ t(lang, 'post.reprint') }}</span>
        </div>
        <h3 class="title">{{ post.title }}</h3>
        <p class="summary">{{ post.summary }}</p>
      </div>
      <span class="go go--solid go--sm row-read">{{ t(lang, 'home.readAction') }}<NavArrow name="right" variant="dot" /></span>
    </template>
  </RouterLink>
</template>

<style scoped>
.card {
  display: block;
  min-width: 0;
}

.title {
  transition: color 180ms linear;
}

.card:hover .title {
  color: var(--accent);
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.dot {
  color: var(--border-strong);
}

.cat {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--accent);
}

.cat-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  opacity: 0.9;
}

.reprint {
  padding: 1px 6px;
  border: 1px solid var(--accent);
  border-radius: 999px;
  color: var(--accent);
  font-size: 10px;
  line-height: 1.5;
  letter-spacing: 0.1em;
}

/* ——— featured ——— */
.is-featured {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 48px;
  align-items: end;
}

.featured-cover {
  min-width: 0;
}

.is-featured .body {
  padding-bottom: 8px;
}

.is-featured .title {
  margin-top: 18px;
  font-size: clamp(30px, 3.4vw, 48px);
  font-weight: 600;
  line-height: 1.12;
  letter-spacing: -0.035em;
  text-wrap: balance;
}

.is-featured .summary {
  margin-top: 16px;
  font-size: 14px;
  line-height: 1.8;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.is-featured .read {
  width: fit-content;
  margin-top: 24px;
  font-family: var(--font-mono);
  font-size: 11px;
}

/* ——— compact ——— */
.is-compact {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  gap: 16px;
  align-items: center;
}

.mini {
  border-radius: var(--radius-img);
  overflow: hidden;
}

.is-compact .title {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.is-compact .meta {
  margin-top: 7px;
  font-size: 11px;
}

/* ——— row ——— */
.is-row {
  position: relative;
  display: grid;
  grid-template-columns: 40px 232px minmax(0, 1fr) auto;
  gap: 28px;
  align-items: center;
  padding: 30px 0;
  border-top: 1px solid var(--border-subtle);
}

/* hover 时左侧升起一道星芒金短柱：不改动行高，只做定位提示 */
.is-row::before {
  content: '';
  position: absolute;
  left: -14px;
  top: 30px;
  bottom: 30px;
  width: 2px;
  border-radius: 2px;
  background: var(--accent);
  transform: scaleY(0);
  transform-origin: 50% 0;
  transition: transform 280ms var(--ease);
}

.is-row:hover::before {
  transform: scaleY(1);
}

.row-no {
  align-self: start;
  padding-top: 4px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  transition: color 180ms linear;
}

.is-row:hover .row-no {
  color: var(--accent);
}

.row-body {
  min-width: 0;
}

.is-row .title {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* 真实配图不会把标题画进封面，此时标题必须回到正文 */
.is-row.has-cover .title {
  position: static;
  width: auto;
  height: auto;
  margin: 8px 0 0;
  overflow: visible;
  clip: auto;
  white-space: normal;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.02em;
  text-wrap: pretty;
}

.is-row .summary {
  margin-top: 8px;
  max-width: 620px;
  font-size: 14px;
  line-height: 1.85;
  color: var(--text-primary);
  text-wrap: pretty;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 180ms linear;
}

.is-row:hover .summary {
  color: var(--accent);
}

.is-row.has-cover:hover .title {
  color: var(--accent);
}

.is-row.has-cover:hover .summary {
  color: var(--text-primary);
}

.row-cover {
  border-radius: var(--radius-img);
  overflow: hidden;
}

/* 与首页「阅读全文」同一形态：主题黄胶囊 + ArrowRight。
   外层整卡即链接，这里用 span 承载样式，避免嵌套 a。 */
.row-read {
  justify-self: end;
}

.is-row:hover .row-read {
  background: var(--accent-strong);
  border-color: var(--accent-strong);
}

.is-row:hover .row-read :deep(.nav-arrow--dot) {
  background: rgba(23, 18, 4, 0.22);
  border-color: rgba(23, 18, 4, 0.28);
  color: var(--accent-contrast);
}

@media (max-width: 1023px) {
  .is-featured {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
  .is-row {
    grid-template-columns: 32px 168px minmax(0, 1fr) auto;
    gap: 20px;
  }
}

@media (max-width: 639px) {
  .is-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    padding: 22px 0;
  }
  .row-no,
  .row-cover {
    display: none;
  }
  .is-row .title {
    position: static;
    width: auto;
    height: auto;
    margin: 0 0 6px;
    overflow: visible;
    clip: auto;
    white-space: normal;
    font-size: 19px;
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.02em;
  }
  .is-row .summary {
    font-size: 12.5px;
  }
  .row-read {
    justify-self: start;
    margin-top: 2px;
  }
  .is-compact {
    grid-template-columns: 70px minmax(0, 1fr);
    gap: 12px;
  }
}
</style>

<script setup lang="ts">
import { computed } from 'vue'
import CoverArt from './CoverArt.vue'
import CoverImage from './CoverImage.vue'
import { t } from '../lib/i18n'
import type { Project } from '../lib/types'

const props = defineProps<{ project: Project; index?: string }>()
const lang = props.project.lang

const statusTone = computed<'accent' | 'good' | 'muted'>(() => {
  if (props.project.status === 'active' || props.project.status === 'developing') return 'accent'
  if (props.project.status === 'live') return 'good'
  return 'muted'
})

const statusInfo = computed(() => ({
  label: t(lang, `projects.status.${props.project.status}`),
  tone: statusTone.value
}))
</script>

<template>
  <article class="project">
    <RouterLink :to="`/${lang}/projects/${project.slug}`" class="cover-link">
      <CoverArt
        v-if="project.cover"
        :src="project.cover"
        :alt="project.title"
        :title="project.coverTitle || project.title"
        :subtitle="project.coverSubtitle"
        :note="project.coverNote"
        :status="statusInfo"
        :fit="project.coverFit"
        :position="project.coverPosition"
      />
      <CoverImage
        v-else
        :src="project.cover"
        :alt="project.title"
        :title="project.title"
        :label="t(lang, 'projects.title')"
        ratio="16/10"
        hide-title
      />
      <span v-if="!project.cover" class="status" :class="`status-${project.status}`">
        {{ t(lang, 'projects.status.' + project.status) }}
      </span>
    </RouterLink>

    <div class="body">
      <div class="topline">
        <span class="period">{{ project.period }}</span>
      </div>

      <RouterLink :to="`/${lang}/projects/${project.slug}`" class="title">{{ project.title }}</RouterLink>
      <p class="summary">{{ project.summary }}</p>

      <div class="foot">
        <ul class="stack">
          <li v-for="item in project.stack.slice(0, 4)" :key="item">{{ item }}</li>
        </ul>
        <div class="links">
          <a v-if="project.repo" :href="project.repo" target="_blank" rel="noopener" :aria-label="`${project.title} ${t(lang, 'projects.repo')}`">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 19c-4 1.5-4-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.2 2.6 5.2 2.9 5.2 2.9a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 3.8 9.3c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
            </svg>
          </a>
          <a v-if="project.demo" :href="project.demo" target="_blank" rel="noopener" :aria-label="`${project.title} ${t(lang, 'projects.demo')}`">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 4h6v6M20 4L10 14" />
              <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.project {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.cover-link {
  position: relative;
  display: block;
  border-radius: var(--radius-img);
  overflow: hidden;
}

.status {
  position: absolute;
  top: 14px;
  left: 14px;
  z-index: 3;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid rgba(241, 237, 228, 0.22);
  background: rgba(8, 14, 27, 0.78);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #f1ede4;
}

.status-active,
.status-developing {
  border-color: var(--accent);
  color: var(--accent-strong);
}

.status-live {
  border-color: rgba(168, 199, 137, 0.55);
  color: #c3dbab;
}

.status-archived {
  color: rgba(241, 237, 228, 0.6);
}

.body {
  padding-top: 18px;
}

.topline {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.period {
  margin-left: auto;
  font-variant-numeric: tabular-nums;
}

.title {
  position: relative;
  display: inline-block;
  margin-top: 10px;
  font-size: clamp(23px, 2.2vw, 30px);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.03em;
  transition: color 180ms linear;
}

.title::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -10px;
  bottom: -10px;
}

.title:hover {
  color: var(--accent);
}

.summary {
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.75;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.foot {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border-subtle);
}

.stack {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.stack li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.stack li:not(:last-child)::after {
  content: '/';
  color: var(--border-strong);
}

.links {
  display: flex;
  gap: 10px;
  margin-left: auto;
  color: var(--text-muted);
}

.links a {
  position: relative;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  transition: color 160ms linear, background-color 160ms linear,
    border-color 160ms linear;
}

.links a::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -7px;
  bottom: -7px;
}

.links a:hover {
  color: var(--accent-contrast);
  background: var(--accent);
  border-color: var(--accent);
}
</style>

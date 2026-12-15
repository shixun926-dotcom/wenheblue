<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import CoverImage from '../components/CoverImage.vue'
import NavArrow from '../components/NavArrow.vue'
import { getProject, listProjects } from '../lib/content'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const slug = computed(() => String(route.params.slug || ''))
const project = computed(() => getProject(lang.value, slug.value))
const isAnatomy = computed(() => slug.value === 'computer-anatomy')
const isMotionLab = computed(() => slug.value === 'motion-lab')

// 交互实验室体积较大，只在对应项目详情页按需加载
const ComputerAnatomy = defineAsyncComponent(() => import('../components/ComputerAnatomy.vue'))
// 动效实验室是独立静态站，用 iframe 装载，同样按需加载
const MotionLabFrame = defineAsyncComponent(() => import('../components/MotionLabFrame.vue'))

const siblings = computed(() => {
  const all = listProjects(lang.value)
  const index = all.findIndex((item) => item.slug === slug.value)
  return {
    prev: index > 0 ? all[index - 1] : undefined,
    next: index >= 0 && index < all.length - 1 ? all[index + 1] : undefined
  }
})

usePageMeta(
  project.value?.title || t(lang.value, 'notFound.title'),
  project.value?.summary || '',
  project.value ? `/${lang.value}/projects/${project.value.slug}` : undefined
)
</script>

<template>
  <div class="route-root">
  <div v-if="project" class="page container detail">
    <nav class="crumbs">
      <RouterLink :to="`/${lang}`">{{ t(lang, 'site.name') }}</RouterLink>
      <span class="sep">/</span>
      <RouterLink :to="`/${lang}/projects`">{{ t(lang, 'projects.title') }}</RouterLink>
      <span class="sep">/</span>
      <span>{{ project.title }}</span>
    </nav>

    <header class="head">
      <p class="page-kicker">
        <span class="dot" />CASE STUDY — {{ t(lang, 'projects.status.' + project.status) }}
      </p>
      <h1 class="title">{{ project.title }}</h1>
      <p class="summary">{{ project.summary }}</p>
    </header>

    <dl class="facts">
      <div>
        <dt>{{ t(lang, 'projects.role') }}</dt>
        <dd>{{ project.role }}</dd>
      </div>
      <div>
        <dt>{{ t(lang, 'projects.period') }}</dt>
        <dd>{{ project.period }}</dd>
      </div>
      <div>
        <dt>{{ t(lang, 'projects.stack') }}</dt>
        <dd>{{ project.stack.join(' · ') }}</dd>
      </div>
      <div>
        <dt>{{ t(lang, 'projects.links') }}</dt>
        <dd class="links">
          <a v-if="project.repo" :href="project.repo" target="_blank" rel="noopener">{{ t(lang, 'projects.repo') }} <NavArrow name="up-right" variant="line" /></a>
          <a v-if="project.demo" :href="project.demo" target="_blank" rel="noopener">{{ t(lang, 'projects.demo') }} <NavArrow name="up-right" variant="line" /></a>
          <span v-if="!project.repo && !project.demo">—</span>
        </dd>
      </div>
    </dl>

    <div v-if="isMotionLab" class="lab-slot">
      <MotionLabFrame :lang="lang" />
    </div>
    <div v-else-if="isAnatomy" class="lab-slot">
      <ComputerAnatomy :lang="lang" />
    </div>
    <div v-else-if="project.cover" class="cover">
      <CoverImage :src="project.cover" :alt="project.title" :title="project.title" ratio="16/9" eager />
    </div>

    <article class="md-body" v-html="project.html" />

    <nav class="pager">
      <RouterLink v-if="siblings.prev" :to="`/${lang}/projects/${siblings.prev.slug}`" class="pager-item">
        <span class="label"><NavArrow name="left" variant="line" /> {{ t(lang, 'projects.prev') }}</span>
        <span class="name">{{ siblings.prev.title }}</span>
      </RouterLink>
      <RouterLink v-if="siblings.next" :to="`/${lang}/projects/${siblings.next.slug}`" class="pager-item next">
        <span class="label">{{ t(lang, 'projects.next') }} <NavArrow name="right" variant="line" /></span>
        <span class="name">{{ siblings.next.title }}</span>
      </RouterLink>
    </nav>
  </div>

  <div v-else class="page container">
    <p class="page-kicker"><span class="dot" />NOT FOUND</p>
    <h1 class="page-title">{{ t(lang, 'notFound.title') }}</h1>
    <p class="page-desc">{{ t(lang, 'notFound.desc') }}</p>
    <RouterLink :to="`/${lang}/projects`" class="btn">{{ t(lang, 'common.backHome') }}</RouterLink>
  </div>
  </div>
</template>

<style scoped>
/* ——— Project detail ——— */
.detail {
  max-width: 1160px;
}

.crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-bottom: 40px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.crumbs a:hover {
  color: var(--accent);
}

.sep {
  color: var(--border-strong);
}

.head {
  max-width: 900px;
}

.title {
  margin-top: 24px;
  font-size: clamp(44px, 6vw, 88px);
  font-weight: 600;
  line-height: 0.98;
  letter-spacing: -0.045em;
  text-wrap: balance;
}

.summary {
  max-width: 680px;
  margin-top: 24px;
  font-size: 17px;
  line-height: 1.8;
  color: var(--text-secondary);
}

.facts {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 28px;
  margin: 48px 0 0;
  padding: 26px 0;
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
}

dt {
  margin-bottom: 9px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-muted);
}

dd {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-primary);
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.04em;
}

.links a {
  border-bottom: 1px solid var(--border-strong);
  padding-bottom: 2px;
}

.links a:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.cover {
  margin: 56px 0 0;
}

.md-body {
  max-width: var(--prose);
  margin-top: 64px;
}

.pager {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  max-width: var(--prose);
  margin-top: 80px;
  padding-top: 24px;
  border-top: 1px solid var(--border-subtle);
}

.pager-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-subtle);
}

.pager-item:hover {
  border-bottom-color: var(--accent);
}

.pager-item.next {
  text-align: right;
  align-items: flex-end;
}

.label {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.name {
  font-size: 18px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.02em;
  transition: color 160ms linear;
}

.pager-item:hover .name {
  color: var(--accent);
}

@media (max-width: 767px) {
  .title {
    font-size: clamp(36px, 10vw, 56px);
  }
  .facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 22px;
  }
  .pager {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    margin-top: 56px;
  }
  .pager-item.next {
    text-align: left;
    align-items: flex-start;
  }
}
</style>

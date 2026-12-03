<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ProjectCard from '../components/ProjectCard.vue'
import { listProjects } from '../lib/content'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const projects = computed(() => listProjects(lang.value))

usePageMeta(t(lang.value, 'projects.title'), t(lang.value, 'projects.desc'))

function pad(index: number): string {
  return String(index + 1).padStart(2, '0')
}
</script>

<template>
  <div class="page is-flat container">
    <header class="page-head">
      <p class="page-kicker"><span class="dot" />WORK — SELECTED</p>
      <div class="page-title-row">
        <h1 class="page-title">{{ t(lang, 'projects.title') }}</h1>
      </div>
      <p class="page-desc">{{ t(lang, 'projects.desc') }}</p>
    </header>

    <div v-if="projects.length" class="grid">
      <ProjectCard
        v-for="(project, index) in projects"
        :key="project.slug"
        :project="project"
        :index="pad(index)"
      />
    </div>
    <p v-else class="empty">{{ t(lang, 'projects.empty') }}</p>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 64px 40px;
  padding-top: 56px;
}

.empty {
  padding: 80px 0;
  font-size: 14px;
  color: var(--text-muted);
}

@media (max-width: 767px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 48px;
    padding-top: 40px;
  }
}
</style>

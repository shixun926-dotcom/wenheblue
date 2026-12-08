<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { TocItem } from '../lib/types'

const props = defineProps<{ items: TocItem[]; label?: string }>()
const activeId = ref<string>(props.items[0]?.id || '')
let observer: IntersectionObserver | null = null

function bind() {
  observer?.disconnect()
  if (!props.items.length) return
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]) activeId.value = visible[0].target.id
    },
    { rootMargin: '-96px 0px -70% 0px', threshold: 0 }
  )
  for (const item of props.items) {
    const el = document.getElementById(item.id)
    if (el) observer.observe(el)
  }
}

function pad(index: number): string {
  return String(index + 1).padStart(2, '0')
}

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(bind)
watch(() => props.items, bind, { deep: true })
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <nav class="toc" :aria-label="label || '目录'">
    <p v-if="label" class="toc-label">
      <span class="toc-dot" />
      {{ label }}
    </p>
    <ol>
      <li v-for="(item, index) in items" :key="item.id">
        <a
          :href="`#${item.id}`"
          class="toc-link"
          :class="{ active: activeId === item.id }"
          @click.prevent="scrollTo(item.id)"
        >
          <span class="toc-no">{{ pad(index) }}</span>
          <span class="toc-text">{{ item.text }}</span>
        </a>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.toc {
  position: sticky;
  top: calc(var(--header-total-h) + 26px);
  padding: 18px 16px;
  border: 1px solid var(--glass-border);
  border-radius: 14px;
  background: var(--glass);
  box-shadow: var(--glass-shadow);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.18);
  backdrop-filter: blur(var(--glass-blur)) saturate(1.18);
}

.toc-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.toc-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--accent);
}

ol {
  list-style: none;
  margin: 0;
  padding: 0;
}

.toc-link {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  gap: 8px;
  margin-left: -11px;
  padding: 7px 0 7px 10px;
  border-left: 1px solid transparent;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--text-muted);
  transition: color 160ms linear, border-color 160ms linear;
}

.toc-no {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
  padding-top: 3px;
  opacity: 0.7;
}

.toc-link:hover {
  color: var(--text-primary);
}

.toc-link.active {
  color: var(--accent);
  border-left-color: var(--accent);
}

.toc-link.active .toc-no {
  color: var(--accent);
  opacity: 1;
}
</style>

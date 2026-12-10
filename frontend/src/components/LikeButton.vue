<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { likeApi, type LikeSummary } from '../lib/api'
import { auth } from '../lib/auth'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

const props = defineProps<{ pageKey: string; lang: Lang }>()

const summary = ref<LikeSummary>({ count: 0, liked: false })
const busy = ref(false)
const failed = ref(false)

async function refresh() {
  try {
    summary.value = await likeApi.summary(props.pageKey)
    failed.value = false
  } catch {
    failed.value = true
  }
}

async function toggle() {
  if (busy.value) return
  if (!auth.requireLogin()) return
  busy.value = true
  try {
    summary.value = await likeApi.toggle(props.pageKey)
    failed.value = false
  } catch {
    // 401 已由请求层统一弹出登录框；其余失败保持原状
  } finally {
    busy.value = false
  }
}

watch(() => auth.isLoggedIn.value, () => void refresh())
onMounted(() => void refresh())
</script>

<template>
  <button
    type="button"
    class="like"
    :class="{ liked: summary.liked, busy }"
    :aria-pressed="summary.liked"
    :title="t(lang, 'post.likeHint')"
    :disabled="busy"
    @click="toggle"
  >
    <svg width="16" height="16" viewBox="0 0 24 24" :fill="summary.liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
    <span>{{ summary.liked ? t(lang, 'post.liked') : t(lang, 'post.like') }}</span>
    <span class="count">{{ summary.count }}</span>
    <span v-if="failed" class="dot" aria-hidden="true">·</span>
  </button>
</template>

<style scoped>
.like {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 15px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  font-size: 13px;
  color: var(--text-secondary);
  transition: color 160ms linear, border-color 160ms linear, background-color 160ms linear;
}

.like:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--accent-soft);
}

.like.liked {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--accent-soft);
}

.like.busy {
  opacity: 0.7;
  cursor: wait;
}

.count {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.like.liked .count {
  color: var(--accent);
}

.dot {
  color: var(--accent);
}
</style>

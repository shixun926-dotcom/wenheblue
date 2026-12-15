<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { badgeStore } from '../lib/badgeStore'

/**
 * 隐藏彩蛋：在少数页面角落放置极不起眼的小爪印，点击后上报对应彩蛋事件。
 * 仅对登录用户生效；未登录时点击无反馈（不弹登录框，保持彩蛋的隐秘感）。
 */
const route = useRoute()

const eggs = [
  { key: 'egg:cat', label: 'cat', path: '/', corner: 'a' },
  { key: 'egg:catnip', label: 'catnip', path: '/about', corner: 'b' },
  { key: 'egg:catdoor', label: 'catdoor', path: '/galaxy', corner: 'c' },
  { key: 'egg:fish', label: 'fish', path: '/music', corner: 'd' },
  { key: 'egg:time', label: 'time', path: '/archive', corner: 'e' },
  { key: 'egg:mystery', label: 'mystery', path: '/guestbook', corner: 'f' }
] as const

function activeEggs() {
  const path = '/' + route.path.split('/').filter(Boolean).slice(1).join('/')
  return eggs.filter((e) => e.path === path || route.path.endsWith(e.path))
}

const visible = computed(activeEggs)

function trigger(key: string) {
  if (!badgeStore) return
  badgeStore.report(key, key)
}
</script>

<template>
  <div class="egg-layer" aria-hidden="true">
    <button
      v-for="e in visible"
      :key="e.key"
      class="egg-dot"
      :class="`egg-dot--${e.corner}`"
      type="button"
      tabindex="-1"
      :title="''"
      @click="trigger(e.key)"
    >·</button>
  </div>
</template>

<style scoped>
.egg-layer { position: fixed; inset: 0; pointer-events: none; z-index: 5; }
.egg-dot {
  position: fixed; pointer-events: auto; width: 18px; height: 18px; padding: 0;
  border: 0; background: transparent; color: var(--text-muted); opacity: 0.18;
  font-size: 18px; line-height: 18px; cursor: pointer; transition: opacity 200ms linear;
}
.egg-dot:hover { opacity: 0.7; }
.egg-dot--a { left: 8px; top: 45%; }
.egg-dot--b { right: 10px; top: 60%; }
.egg-dot--c { left: 12px; bottom: 22%; }
.egg-dot--d { right: 14px; bottom: 30%; }
.egg-dot--e { left: 24px; top: 30%; }
.egg-dot--f { right: 24px; top: 38%; }
</style>

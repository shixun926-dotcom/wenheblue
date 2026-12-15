<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { badgeStore } from '../lib/badgeStore'
import { BADGE_BY_ID } from '../lib/badges'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const currentId = computed(() => badgeStore.state.current)
const badge = computed(() => (currentId.value != null ? BADGE_BY_ID.get(currentId.value) : undefined))

let autoTimer: ReturnType<typeof setTimeout> | undefined

watch(currentId, (id) => {
  if (autoTimer) clearTimeout(autoTimer)
  if (id != null) autoTimer = setTimeout(dismiss, 5200)
})

function dismiss() {
  badgeStore.dismissCurrent()
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && currentId.value != null) dismiss()
}

if (typeof window !== 'undefined') window.addEventListener('keydown', onKey)
onBeforeUnmount(() => {
  if (autoTimer) clearTimeout(autoTimer)
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="badge-pop">
      <div v-if="badge" class="badge-unlock" role="status" aria-live="polite" @click="dismiss">
        <div class="badge-unlock__glow" />
        <p class="badge-unlock__kicker">{{ lang === 'zh' ? '成就解锁' : 'ACHIEVEMENT UNLOCKED' }}</p>
        <div class="badge-unlock__medal">
          <img :src="badge.img" :alt="lang === 'zh' ? badge.name : badge.nameEn" decoding="async" width="256" height="256" />
        </div>
        <p class="badge-unlock__name">{{ lang === 'zh' ? badge.name : badge.nameEn }}</p>
        <p class="badge-unlock__cond">{{ lang === 'zh' ? badge.condition : badge.conditionEn }}</p>
        <p class="badge-unlock__tip">{{ t(lang, 'badge.clickClose') }}</p>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.badge-unlock {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 400;
  width: min(320px, calc(100vw - 40px));
  padding: 26px 24px 20px;
  border: 1px solid var(--border-strong);
  border-radius: 20px;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-float);
  text-align: center;
  cursor: pointer;
  overflow: hidden;
}

.badge-unlock__glow {
  position: absolute;
  inset: -60% -30% auto;
  height: 220px;
  background: radial-gradient(ellipse at center, var(--glow) 0%, transparent 70%);
  pointer-events: none;
}

.badge-unlock__kicker {
  position: relative;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.16em;
  color: var(--accent);
}

.badge-unlock__medal {
  position: relative;
  width: 188px;
  height: 188px;
  margin: 12px auto 10px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 42%, rgba(255, 244, 214, 0.1), transparent 66%);
  border: 1px solid var(--border-subtle);
}

.badge-unlock__medal img {
  width: 94%;
  height: 94%;
  object-fit: contain;
}

.badge-unlock__name {
  position: relative;
  font-family: var(--font-serif);
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}

.badge-unlock__cond {
  position: relative;
  margin-top: 4px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.badge-unlock__tip {
  position: relative;
  margin-top: 16px;
  font-size: 11px;
  color: var(--text-muted);
}

.badge-pop-enter-active,
.badge-pop-leave-active {
  transition: opacity 260ms ease, transform 260ms cubic-bezier(0.16, 1, 0.3, 1);
}

.badge-pop-enter-from {
  opacity: 0;
  transform: translate(-50%, -46%) scale(0.92);
}

.badge-pop-leave-to {
  opacity: 0;
  transform: translate(-50%, -54%) scale(0.96);
}
</style>

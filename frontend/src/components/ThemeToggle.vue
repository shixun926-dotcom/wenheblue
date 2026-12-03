<script setup lang="ts">
import { computed, ref } from 'vue'
import { getMode, cycleMode, type ThemeMode } from '../lib/theme'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

const props = defineProps<{ lang: Lang }>()
const mode = ref<ThemeMode>(getMode())
const label = computed(() => t(props.lang, `theme.${mode.value}`))

function onCycle() {
  mode.value = cycleMode()
}
</script>

<template>
  <button
    class="theme-btn"
    type="button"
    :title="`${t(lang, 'nav.theme')} · ${label}`"
    :aria-label="`${t(lang, 'nav.theme')} · ${label}`"
    @click="onCycle"
  >
    <svg v-if="mode === 'light'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
    </svg>
    <svg v-else-if="mode === 'dark'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
    </svg>
    <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none" />
    </svg>
  </button>
</template>

<style scoped>
.theme-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  color: var(--text-secondary);
  transition: color 160ms linear, background-color 160ms linear;
}

/* 视觉 36px，点击区补到 44px */
.theme-btn::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -4px;
  bottom: -4px;
}

.theme-btn:hover {
  color: var(--accent);
  background: var(--bg-subtle);
}
</style>

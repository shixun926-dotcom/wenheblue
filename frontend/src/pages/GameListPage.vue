<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import GameCard from '../components/GameCard.vue'
import { listGames } from '../lib/games'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const games = computed(() => listGames(lang.value))

usePageMeta(t(lang.value, 'games.title'), t(lang.value, 'games.desc'))

function pad(index: number): string {
  return String(index + 1).padStart(2, '0')
}
</script>

<template>
  <div class="page is-flat container">
    <header class="page-head">
      <p class="page-kicker"><span class="dot" />PLAY — IN BROWSER</p>
      <div class="page-title-row">
        <h1 class="page-title">{{ t(lang, 'games.title') }}</h1>
      </div>
      <p class="page-desc">{{ t(lang, 'games.desc') }}</p>
    </header>

    <div v-if="games.length" class="grid">
      <GameCard v-for="(game, index) in games" :key="game.slug" :game="game" :index="pad(index)" />
    </div>
    <p v-else class="empty">{{ t(lang, 'common.empty') }}</p>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 56px 40px;
  padding-top: 48px;
}

.empty {
  padding: 80px 0;
  font-size: 14px;
  color: var(--text-muted);
}

@media (max-width: 767px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 40px;
  }
}
</style>

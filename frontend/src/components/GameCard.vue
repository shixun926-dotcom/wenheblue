<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import CoverArt from './CoverArt.vue'
import CoverImage from './CoverImage.vue'
import NavArrow from './NavArrow.vue'
import { t } from '../lib/i18n'
import type { Game } from '../lib/games'
import type { Lang } from '../lib/types'

const props = defineProps<{ game: Game; index?: string; variant?: 'grid' | 'mini' }>()

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

function statusKey(status: Game['status']): string {
  return `games.status.${status}`
}

const statusInfo = computed(() => {
  const tone: 'accent' | 'good' | 'muted' =
    props.game.status === 'playable'
      ? 'good'
      : props.game.status === 'beta'
        ? 'accent'
        : 'muted'
  return { label: t(lang.value, statusKey(props.game.status)), tone }
})
</script>

<template>
  <RouterLink
    v-if="variant === 'mini'"
    :to="`/${lang}/games/${game.slug}`"
    class="mini"
  >
    <span class="mini-status" :class="`is-${game.status}`" />
    <span class="mini-title">{{ game.title }}</span>
    <span class="mini-note">{{ game.tags[0] || t(lang, statusKey(game.status)) }}</span>
  </RouterLink>

  <article v-else class="game">
    <RouterLink :to="`/${lang}/games/${game.slug}`" class="cover-link">
      <CoverArt
        v-if="game.cover"
        :src="game.cover"
        :alt="game.title"
        :title="game.coverTitle || game.title"
        :subtitle="game.coverSubtitle"
        :note="game.coverNote"
        :status="statusInfo"
        :fit="game.coverFit"
        :position="game.coverPosition"
      />
      <template v-else>
        <CoverImage :src="game.cover" :alt="game.title" :title="game.title" ratio="16/10" hide-title />
        <span class="badge" :class="`is-${game.status}`">{{ t(lang, statusKey(game.status)) }}</span>
        <span v-if="index" class="index">{{ index }}</span>
      </template>
    </RouterLink>

    <div class="body">
      <div class="head">
        <h2 class="title">
          <RouterLink :to="`/${lang}/games/${game.slug}`">{{ game.title }}</RouterLink>
        </h2>
      </div>
      <p class="desc">{{ game.summary }}</p>
      <div class="foot">
        <ul class="tags">
          <li v-for="tag in game.tags.slice(0, 3)" :key="tag">{{ tag }}</li>
          <li class="tag-input" :class="`is-${game.input}`">
            {{ t(lang, game.input === 'keyboard' ? 'games.input.keyboard' : 'games.input.touch') }}
          </li>
        </ul>
        <RouterLink
          v-if="game.playable"
          :to="`/${lang}/games/${game.slug}`"
          class="go go--solid go--sm play"
        >
          {{ t(lang, 'games.play') }}<NavArrow name="right" variant="dot" />
        </RouterLink>
        <span v-else class="go go--solid go--sm play is-disabled">
          {{ t(lang, 'games.play') }}<NavArrow name="right" variant="dot" />
        </span>
      </div>
    </div>
  </article>
</template>

<style scoped>
.game {
  display: flex;
  flex-direction: column;
}

.cover-link {
  position: relative;
  display: block;
  border-radius: var(--radius-img);
  overflow: hidden;
  border: 1px solid var(--glass-border);
}

.badge {
  position: absolute;
  top: 12px;
  left: 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: var(--fs-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  background: rgba(8, 12, 22, 0.82);
  color: var(--text-secondary);
  border: 1px solid var(--glass-border);
}

.badge.is-playable {
  color: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 45%, transparent);
}

.badge.is-beta {
  color: #9ecbff;
}

.index {
  position: absolute;
  top: 12px;
  right: 14px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.55);
}

.body {
  padding-top: 18px;
}

.title {
  font-size: 22px;
  font-weight: 600;
  line-height: 1.3;
  margin: 0;
}

.title a {
  transition: color 160ms linear;
}

.title a:hover {
  color: var(--accent);
}

.desc {
  margin-top: 10px;
  font-size: 14px;
  line-height: 1.7;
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
  gap: 16px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border-subtle);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.tags li {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  padding: 2px 7px;
}

.tags li.tag-input.is-keyboard {
  color: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 40%, transparent);
}

.play {
  margin-left: auto;
}

.play.is-disabled {
  opacity: 0.4;
  pointer-events: none;
  cursor: not-allowed;
  filter: grayscale(1);
}

.mini {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 0;
  font-size: 13px;
  border-bottom: 1px solid var(--border-subtle);
  transition: color 160ms linear;
}

.mini:last-child {
  border-bottom: none;
}

.mini:hover .mini-title {
  color: var(--accent);
}

.mini-status {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--text-muted);
  flex-shrink: 0;
}

.mini-status.is-playable {
  background: var(--accent);
}

.mini-status.is-beta {
  background: #9ecbff;
}

.mini-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-note {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
}
</style>

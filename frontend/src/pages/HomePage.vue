<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import CoverImage from '../components/CoverImage.vue'
import GameCard from '../components/GameCard.vue'
import ProjectCard from '../components/ProjectCard.vue'
import { allTags, categoryCount, listPosts, listProjects } from '../lib/content'
import { listGames } from '../lib/games'
import { listKnowledgeNodes, knowledgeEdgeCount, knowledgeTopics } from '../lib/knowledge'
import { listTracks } from '../lib/music'
import { currentTrack, player, playTrack, toggle } from '../lib/player'
import { categoryLabel, formatDate, t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Category, Lang, Post } from '../lib/types'

type TabKey = 'all' | Category

interface Tab {
  key: TabKey
  label: string
  count: number
}

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

const posts = computed(() => listPosts(lang.value))
const projects = computed(() => listProjects(lang.value))
const games = computed(() => listGames(lang.value))
const tracks = computed(() => listTracks(lang.value))
const localTracks = computed(() => tracks.value.filter((track) => track.local))
const firstTrack = computed(() => currentTrack.value || localTracks.value[0] || tracks.value[0])

function toggleMusic() {
  if (currentTrack.value) {
    toggle()
    return
  }
  if (localTracks.value.length) playTrack(localTracks.value[0], localTracks.value)
}
const tags = computed(() => allTags(lang.value))
const kbNodes = listKnowledgeNodes()
const kbEdgeCount = knowledgeEdgeCount()
const kbTopics = knowledgeTopics()

const tabs = computed<Tab[]>(() => [
  { key: 'all', label: t(lang.value, 'posts.all'), count: posts.value.length },
  ...categoryCount(lang.value)
    .filter((item) => item.count > 0)
    .map((item) => ({
      key: item.key,
      label: categoryLabel[lang.value][item.key],
      count: item.count
    }))
])

const active = ref<TabKey>('all')
const feed = computed<Post[]>(() =>
  active.value === 'all' ? posts.value : posts.value.filter((post) => post.category === active.value)
)

const shortcuts = computed(() => [
  { label: t(lang.value, 'home.latestAction'), to: `/${lang.value}/posts`, count: posts.value.length },
  { label: t(lang.value, 'nav.games'), to: `/${lang.value}/games`, count: games.value.length },
  { label: t(lang.value, 'nav.music'), to: `/${lang.value}/music`, count: tracks.value.length },
  { label: t(lang.value, 'nav.projects'), to: `/${lang.value}/projects`, count: projects.value.length },
  { label: t(lang.value, 'archive.title'), to: `/${lang.value}/archive` },
  { label: t(lang.value, 'nav.guestbook'), to: `/${lang.value}/guestbook` },
  { label: t(lang.value, 'nav.about'), to: `/${lang.value}/about` }
])

const clock = ref('')
const dateLine = ref('')
let timer: number | undefined

function tick() {
  try {
    const now = new Date()
    clock.value = new Intl.DateTimeFormat(lang.value === 'en' ? 'en-GB' : 'zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Shanghai'
    }).format(now)
    dateLine.value = new Intl.DateTimeFormat(lang.value === 'en' ? 'en-GB' : 'zh-CN', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      timeZone: 'Asia/Shanghai'
    }).format(now)
  } catch {
    clock.value = ''
    dateLine.value = ''
  }
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function postLink(post: Post): string {
  return `/${post.lang}/posts/${post.slug}`
}

function tagLink(tag: string): string {
  return `/${lang.value}/tags/${encodeURIComponent(tag)}`
}

onMounted(() => {
  tick()
  timer = window.setInterval(tick, 30000)
})

onBeforeUnmount(() => window.clearInterval(timer))

usePageMeta(
  '',
  lang.value === 'en'
    ? 'Wenhe’s personal site — engineering notes, books read, and things built.'
    : '文和的个人站点：写工程实践，也写读过的书；顺带陈列做过的东西。'
)
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero-main">
        <p class="hero-kicker">{{ t(lang, 'home.heroKicker') }}</p>
        <h1 class="hero-title">{{ t(lang, 'home.heroTitle') }}</h1>
        <p class="hero-quote">{{ t(lang, 'home.heroQuote') }}</p>
      </div>
      <div class="hero-side">
        <p class="hero-now">{{ t(lang, 'home.heroNow') }}</p>
        <p class="hero-clock">{{ clock || '--:--' }}</p>
        <p class="hero-date">{{ dateLine }} · {{ t(lang, 'site.location') }}</p>
      </div>
    </section>

    <div class="container home-grid">
      <aside class="col-left">
        <section class="profile glass">
          <div class="profile-cover" aria-hidden="true" />
          <div class="profile-body">
            <RouterLink :to="`/${lang}/about`" class="profile-avatar">
              <img src="/assets/avatar/avatar-256.png" :alt="t(lang, 'site.name')" width="72" height="72" />
            </RouterLink>

            <h1 class="profile-name">{{ t(lang, 'site.name') }}</h1>
            <p class="profile-handle">@wenhe · {{ t(lang, 'site.location') }}</p>
            <p class="profile-role">{{ t(lang, 'site.role') }}</p>

            <p class="profile-status"><span class="pulse" />{{ t(lang, 'site.status') }}</p>

            <dl class="profile-stats">
              <div>
                <dt>{{ t(lang, 'home.stat.posts') }}</dt>
                <dd>{{ pad(posts.length) }}</dd>
              </div>
              <div>
                <dt>{{ t(lang, 'home.stat.projects') }}</dt>
                <dd>{{ pad(projects.length) }}</dd>
              </div>
              <div>
                <dt>{{ t(lang, 'home.stat.tags') }}</dt>
                <dd>{{ pad(tags.length) }}</dd>
              </div>
            </dl>

            <div class="profile-actions">
              <RouterLink :to="`/${lang}/guestbook`" class="btn btn-sm">{{ t(lang, 'nav.guestbook') }}</RouterLink>
              <a href="/feed.xml" class="btn btn-ghost btn-sm">RSS</a>
            </div>
          </div>
        </section>

        <nav class="shortcuts glass" :aria-label="t(lang, 'home.quickNav')">
          <p class="card-title">{{ t(lang, 'home.quickNav') }}</p>
          <RouterLink v-for="item in shortcuts" :key="item.to" :to="item.to" class="shortcut">
            <span class="shortcut-label">{{ item.label }}</span>
            <span class="shortcut-tail">
              <span v-if="item.count !== undefined" class="shortcut-count">{{ pad(item.count) }}</span>
              <span class="shortcut-arrow">↗</span>
            </span>
          </RouterLink>
        </nav>

        <p class="credit">{{ t(lang, 'home.backgroundCredit') }}</p>
      </aside>

      <div class="col-main">
        <section class="feed-bar glass" :aria-label="t(lang, 'home.feedTitle')">
          <div class="feed-bar-top">
            <h2 class="feed-heading">{{ t(lang, 'home.feedTitle') }}</h2>
            <span class="feed-count">{{ pad(posts.length) }}</span>
            <RouterLink :to="`/${lang}/posts`" class="go go--sm feed-all">
              {{ t(lang, 'home.allPosts') }}<span class="go__arrow">↗</span>
            </RouterLink>
          </div>
          <div class="feed-tabs" role="tablist">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              type="button"
              role="tab"
              class="feed-tab"
              :class="{ 'is-active': active === tab.key }"
              :aria-selected="active === tab.key"
              @click="active = tab.key"
            >
              {{ tab.label }} <span>{{ pad(tab.count) }}</span>
            </button>
          </div>
        </section>

        <div class="feed-list">
          <article v-for="post in feed" :key="post.slug" class="post glass">
            <div class="post-body">
              <RouterLink :to="postLink(post)" class="post-thumb" tabindex="-1" aria-hidden="true">
                <CoverImage
                  :src="post.cover"
                  :alt="post.coverAlt"
                  :title="post.title"
                  :label="categoryLabel[lang][post.category]"
                  ratio="thumb"
                />
              </RouterLink>

              <div class="post-text">
                <header class="post-head">
                  <span class="post-cat">{{ categoryLabel[lang][post.category] }}</span>
                  <time class="post-date" :datetime="post.date">{{ formatDate(lang, post.date) }}</time>
                </header>

                <RouterLink :to="postLink(post)" class="post-main">
                  <h2 class="post-title">{{ post.title }}</h2>
                  <p class="post-summary">{{ post.summary }}</p>
                </RouterLink>

                <footer class="post-foot">
                  <div class="post-meta">
                    <span>{{ t(lang, 'post.reading', { n: post.readingMinutes }) }}</span>
                    <span class="sep">·</span>
                    <span class="post-tags">
                      <RouterLink
                        v-for="tag in post.tags.slice(0, 3)"
                        :key="tag"
                        :to="tagLink(tag)"
                        class="post-tag"
                      >#{{ tag }}</RouterLink>
                    </span>
                  </div>
                  <RouterLink :to="postLink(post)" class="go go--solid go--sm post-read">
                    {{ t(lang, 'home.readAction') }}<span class="go__arrow">↗</span>
                  </RouterLink>
                </footer>
              </div>
            </div>
          </article>
        </div>

        <p v-if="!feed.length" class="empty glass">{{ t(lang, 'common.empty') }}</p>

        <p class="feed-end"><span>✦</span> {{ t(lang, 'home.feedEnd') }}</p>

        <section v-if="projects.length" class="home-block">
          <header class="block-head">
            <div>
              <p class="block-kicker">SELECTED WORK</p>
              <h2 class="block-title">{{ t(lang, 'home.workTitle') }}</h2>
            </div>
            <RouterLink :to="`/${lang}/projects`" class="go block-link">
              {{ t(lang, 'home.allProjects') }}<span class="go__arrow">↗</span>
            </RouterLink>
          </header>
          <div class="project-grid">
            <div v-for="(project, index) in projects" :key="project.slug" class="project-wrap glass">
              <ProjectCard :project="project" :index="pad(index + 1)" />
            </div>
          </div>
        </section>
      </div>

      <aside class="col-right">
        <section v-if="kbNodes.length" class="side-card glass">
          <p class="card-title">{{ t(lang, 'home.galaxyBlock') }}</p>
          <div class="kb-mini">
            <p class="kb-mini-count">
              {{ kbNodes.length }} {{ t(lang, 'galaxy.unitNodes') }} · {{ kbEdgeCount }} {{ t(lang, 'galaxy.unitEdges') }}
            </p>
            <div class="kb-mini-topics">
              <span
                v-for="tp in kbTopics.slice(0, 6)"
                :key="tp.name"
                class="kb-mini-topic"
                :style="{ background: tp.color }"
                :title="tp.name"
              />
            </div>
            <p class="kb-mini-hint">{{ t(lang, 'home.galaxyHint') }}</p>
          </div>
          <RouterLink :to="`/${lang}/galaxy`" class="go go--sm side-link">
            {{ t(lang, 'home.galaxyEnter') }}<span class="go__arrow">→</span>
          </RouterLink>
        </section>

        <section v-if="tracks.length" class="side-card glass">
          <p class="card-title">{{ t(lang, 'home.musicBlock') }}</p>
          <div class="music-mini">
            <RouterLink
              v-if="!localTracks.length"
              :to="`/${lang}/music`"
              class="disc-btn"
              :aria-label="t(lang, 'music.title')"
            >
              <span class="disc-mini"><span class="hole" /></span>
            </RouterLink>
            <button
              v-else
              type="button"
              class="disc-btn"
              :aria-label="player.playing ? t(lang, 'music.pause') : t(lang, 'music.play')"
              @click="toggleMusic"
            >
              <span class="disc-mini" :class="{ spinning: player.playing }"><span class="hole" /></span>
            </button>
            <div class="music-text">
              <p class="music-title">{{ firstTrack?.title }}</p>
              <p class="music-meta">{{ firstTrack?.artist }} · {{ t(lang, 'home.musicHint') }}</p>
            </div>
          </div>
          <RouterLink :to="`/${lang}/music`" class="go go--sm side-link">
            {{ t(lang, 'music.title') }}<span class="go__arrow">→</span>
          </RouterLink>
        </section>

        <section v-if="games.length" class="side-card glass">
          <p class="card-title">{{ t(lang, 'home.gamesBlock') }}</p>
          <div class="game-list">
            <GameCard
              v-for="game in games.slice(0, 3)"
              :key="game.slug"
              :game="game"
              variant="mini"
            />
          </div>
          <RouterLink :to="`/${lang}/games`" class="go go--sm side-link">
            {{ t(lang, 'games.all') }}<span class="go__arrow">→</span>
          </RouterLink>
        </section>

        <section v-if="tags.length" class="side-card glass">
          <p class="card-title">{{ t(lang, 'home.hotTags') }}</p>
          <div class="tag-cloud">
            <RouterLink v-for="tag in tags" :key="tag.name" :to="tagLink(tag.name)" class="tag-chip">
              #{{ tag.name }}<span>{{ tag.count }}</span>
            </RouterLink>
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.home {
  padding-bottom: 20px;
}

/* ——— hero ——— */
.hero {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 36px;
  width: calc(100% - 32px);
  max-width: var(--container);
  margin: 30px auto 0;
  padding: 0 6px 24px;
  border-bottom: 1px solid var(--glass-border);
}

/* 局部暗角：把标题从《星月夜》最亮的漩涡笔触上“托”起来，
   纯渐变实现，不引入额外的实时模糊层。 */
.hero::before {
  content: '';
  position: absolute;
  inset: -110px -56px -18px -56px;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(
      62% 132% at 10% 54%,
      rgba(4, 7, 15, 0.84) 0%,
      rgba(4, 7, 15, 0.46) 46%,
      rgba(4, 7, 15, 0) 78%
    ),
    linear-gradient(
      180deg,
      rgba(4, 7, 15, 0.62) 0%,
      rgba(4, 7, 15, 0.3) 48%,
      rgba(4, 7, 15, 0) 96%
    );
}

:root[data-theme='light'] .hero::before {
  background:
    radial-gradient(
      62% 132% at 10% 54%,
      rgba(247, 243, 235, 0.92) 0%,
      rgba(247, 243, 235, 0.62) 44%,
      rgba(247, 243, 235, 0) 76%
    ),
    linear-gradient(180deg, rgba(247, 243, 235, 0.62) 0%, rgba(247, 243, 235, 0) 92%);
}

.hero-kicker {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.22em;
  color: var(--accent);
}

.hero-title {
  margin-top: 16px;
  font-family: var(--font-serif);
  font-size: clamp(42px, 6.2vw, 88px);
  font-weight: 600;
  line-height: 1.06;
  letter-spacing: -0.01em;
  text-wrap: balance;
}

.hero-quote {
  margin-top: 16px;
  font-family: var(--font-serif);
  font-size: 16px;
  line-height: 1.8;
  color: var(--text-secondary);
  text-wrap: pretty;
  text-shadow: 0 1px 18px rgba(3, 6, 12, 0.6);
}

:root[data-theme='light'] .hero-quote {
  text-shadow: none;
}

.hero-quote::before {
  content: '「 ';
  color: var(--accent);
}

.hero-quote::after {
  content: ' 」';
  color: var(--accent);
}

.hero-side {
  flex: none;
  padding-bottom: 4px;
  text-align: right;
}

.hero-now {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.28em;
  color: var(--text-muted);
}

.hero-clock {
  margin-top: 8px;
  font-family: var(--font-mono);
  font-size: clamp(34px, 3.6vw, 52px);
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
  text-shadow: 0 2px 26px rgba(4, 8, 16, 0.55), 0 0 32px var(--glow-cool);
}

.hero-date {
  margin-top: 10px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

@media (max-width: 899px) {
  .hero {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    margin-top: 18px;
    padding-bottom: 18px;
  }
  .hero-side {
    text-align: left;
  }
  .hero-clock {
    font-size: 34px;
  }
}

.home-grid {
  display: grid;
  grid-template-columns: 252px minmax(0, 1fr) 296px;
  grid-template-areas: 'left main right';
  gap: 18px;
  align-items: start;
  padding-top: 22px;
}

/* ——— left ——— */
.col-left,
.col-right {
  position: sticky;
  top: calc(var(--header-h) + 18px);
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.col-left {
  grid-area: left;
}

.profile {
  overflow: hidden;
}

.profile-cover {
  height: 88px;
  background-image:
    linear-gradient(180deg, rgba(8, 16, 30, 0.05), rgba(8, 16, 30, 0.6)),
    url('/assets/background/starry-night.jpg'),
    linear-gradient(135deg, #12305e, #1b4a6e 48%, #0b1830);
  background-size: cover, cover, cover;
  background-position: center, 34% 22%, center;
  background-repeat: no-repeat;
}

.profile-cover::after {
  content: '';
  display: block;
  height: 100%;
  background-image:
    radial-gradient(1.6px 1.6px at 18% 38%, rgba(255, 224, 150, 0.9), transparent 70%),
    radial-gradient(1.4px 1.4px at 46% 62%, rgba(255, 224, 150, 0.7), transparent 70%),
    radial-gradient(1.8px 1.8px at 72% 28%, rgba(255, 224, 150, 0.8), transparent 70%),
    radial-gradient(1.4px 1.4px at 88% 66%, rgba(255, 224, 150, 0.6), transparent 70%);
}

.profile-body {
  padding: 0 18px 18px;
}

.profile-avatar {
  display: block;
  width: 74px;
  height: 74px;
  margin-top: -40px;
  padding: 3px;
  border-radius: 50%;
  border: 2px solid var(--glass-border-strong);
  background: var(--bg-base);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.profile-name {
  margin-top: 12px;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.profile-handle {
  margin-top: 5px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.profile-role {
  margin-top: 12px;
  font-size: 13px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.profile-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--glass-soft);
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--text-secondary);
}

.pulse {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 4px var(--accent-soft);
  animation: breathe 3s ease-in-out infinite;
}

@keyframes breathe {
  50% {
    opacity: 0.55;
    box-shadow: 0 0 0 8px transparent;
  }
}

.profile-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 16px 0 0;
  border-top: 1px solid var(--glass-border);
  border-bottom: 1px solid var(--glass-border);
}

.profile-stats > div {
  padding: 11px 0;
  text-align: center;
  border-right: 1px solid var(--glass-border);
}

.profile-stats > div:last-child {
  border-right: none;
}

.profile-stats dt {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.profile-stats dd {
  margin: 4px 0 0;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.profile-actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  margin-top: 16px;
}

.btn-sm {
  height: 38px;
  padding: 0 16px;
  font-size: 12px;
}

.card-title {
  margin-bottom: 9px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.shortcuts {
  padding: 15px 17px;
  display: flex;
  flex-direction: column;
}

.shortcut {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 0;
  border-bottom: 1px solid var(--glass-border);
  font-size: 13px;
  color: var(--text-secondary);
  transition: color 160ms linear, padding-left 200ms var(--ease);
}

.shortcut:last-child {
  border-bottom: none;
  padding-bottom: 2px;
}

.shortcut:hover {
  color: var(--accent);
}

.shortcut-tail {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.shortcut-count {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
}

.shortcut-arrow {
  display: grid;
  place-items: center;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  border: 1px solid transparent;
  font-size: 10px;
  color: var(--text-muted);
  transition: transform 220ms var(--ease), color 180ms linear,
    border-color 180ms linear, background-color 180ms linear;
}

.shortcut:hover .shortcut-arrow {
  transform: translate(1px, -1px);
  color: var(--accent-contrast);
  background: var(--accent);
  border-color: var(--accent);
}

.credit {
  padding: 0 4px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  line-height: 1.7;
  letter-spacing: 0.05em;
  color: var(--text-muted);
  opacity: 0.8;
}

/* ——— center ——— */
.col-main {
  grid-area: main;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.feed-bar {
  position: sticky;
  top: var(--header-h);
  z-index: 60;
  padding: 15px 18px 10px;
  border-radius: var(--radius-card);
  /* 吸顶条下方有内容滚过：底色加深 + 一次模糊，避免正文透出来干扰读数 */
  background: var(--glass-strong);
  -webkit-backdrop-filter: blur(14px) saturate(1.1);
  backdrop-filter: blur(14px) saturate(1.1);
}

.feed-bar-top {
  display: flex;
  align-items: baseline;
  gap: 9px;
}

.feed-heading {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.feed-count {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--accent);
}

.feed-all {
  margin-left: auto;
  font-family: var(--font-mono);
}

.feed-tabs {
  display: flex;
  gap: 3px;
  margin-top: 9px;
  overflow-x: auto;
  scrollbar-width: none;
  /* 窄屏右缘渐隐，提示 tab 可横向滚动 */
  -webkit-mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 24px), transparent 100%);
  mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 24px), transparent 100%);
}

@media (min-width: 900px) {
  .feed-tabs {
    -webkit-mask-image: none;
    mask-image: none;
  }
}

.feed-tabs::-webkit-scrollbar {
  display: none;
}

.feed-tab {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding: 6px 11px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 12.5px;
  color: var(--text-secondary);
  white-space: nowrap;
  transition: color 160ms linear, background-color 160ms linear, border-color 160ms linear;
}

.feed-tab span {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-muted);
}

.feed-tab:hover {
  color: var(--text-primary);
  background: var(--glass-soft);
}

.feed-tab.is-active {
  color: var(--accent);
  background: var(--accent-soft);
  border-color: var(--accent-soft);
}

.feed-tab.is-active span {
  color: var(--accent);
}

.feed-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.post {
  padding: 16px 18px 14px;
  transition: transform 240ms var(--ease), border-color 240ms var(--ease),
    box-shadow 240ms var(--ease);
}

.post:hover {
  transform: translateY(-2px);
  border-color: var(--glass-border-strong);
}

.post-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.post-cat {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.post-date {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  white-space: nowrap;
}

.post-body {
  display: grid;
  grid-template-columns: 168px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.post-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

/* 标题只存在于封面里：正文不再重复一遍。
   视觉上隐藏，但保留给读屏与搜索引擎。 */
.post-title {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.post-main {
  display: block;
  min-width: 0;
}

.post-summary {
  margin-top: 10px;
  font-size: 13.5px;
  line-height: 1.8;
  color: var(--text-primary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 180ms linear;
}

.post:hover .post-summary {
  color: var(--accent);
}

.post-thumb {
  display: block;
  border-radius: var(--radius-img);
  overflow: hidden;
}

.post-thumb :deep(.cover) {
  border-radius: var(--radius-img);
}

.post-thumb :deep(.cover img),
.post-thumb :deep(.generated) {
  transition: transform 700ms var(--ease);
}

.post:hover .post-thumb :deep(.generated) {
  transform: scale(1.04);
}

.post-foot {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--glass-border);
}

.post-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  min-width: 0;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
}

.sep {
  color: var(--border-strong);
}

.post-tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 8px;
}

.post-tag {
  color: var(--text-muted);
  transition: color 160ms linear;
}

.post-tag:hover {
  color: var(--accent);
}

.post-read {
  margin-left: auto;
}

.empty {
  padding: 44px 20px;
  text-align: center;
  font-size: 13px;
  color: var(--text-muted);
}

.feed-end {
  padding: 4px 0 2px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.feed-end span {
  color: var(--accent);
}

.home-block {
  margin-top: 6px;
}

.block-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 4px 0;
}

.block-kicker {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.18em;
  color: var(--accent);
}

.block-title {
  margin-top: 6px;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.block-link {
  padding-bottom: 3px;
  font-family: var(--font-mono);
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 12px;
}

.project-wrap {
  padding: 14px;
  transition: transform 240ms var(--ease), border-color 240ms var(--ease),
    box-shadow 240ms var(--ease);
}

.project-wrap:hover {
  transform: translateY(-3px);
  border-color: var(--glass-border-strong);
}

.project-wrap :deep(.cover) {
  border-radius: var(--radius-img);
}

.project-wrap :deep(.title) {
  font-size: 21px;
}

/* ——— right ——— */
.col-right {
  grid-area: right;
}

.side-card {

  padding: 16px 18px;
  transition: transform 240ms var(--ease), border-color 240ms var(--ease);
}

.kb-mini {
  margin: 10px 0 6px;
}

.kb-mini-count {
  margin: 0 0 8px;
  font-size: 13px;
  color: var(--text-primary);
}

.kb-mini-topics {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
}

.kb-mini-topic {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: 0 0 6px currentColor;
}

.kb-mini-hint {
  margin: 0;
  font-size: 12px;
  color: var(--text-muted);
}

.side-card:hover {
  transform: translateY(-2px);
  border-color: var(--glass-border-strong);
}

.music-mini {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 4px 0 12px;
}

.disc-btn {
  flex-shrink: 0;
}

.disc-mini {
  display: block;
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 50%, rgba(242, 196, 92, 0.9) 0 20%, transparent 21%),
    repeating-radial-gradient(circle at 50% 50%, #1b2334 0 2px, #121a29 2px 4px);
  border: 1px solid var(--glass-border);
}

.disc-mini.spinning {
  animation: spin 6s linear infinite;
}

.hole {
  position: absolute;
  inset: 46%;
  border-radius: 50%;
  background: var(--bg-base);
}

.music-text {
  min-width: 0;
}

.music-title {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.music-meta {
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.game-list {
  margin: 2px 0 10px;
}

.side-link {
  align-self: flex-start;
  margin-top: 12px;
  font-family: var(--font-mono);
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.tag-chip {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  padding: 5px 9px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  font-size: 11px;
  color: var(--text-secondary);
  transition: color 160ms linear, border-color 160ms linear, background-color 160ms linear;
}

.tag-chip span {
  font-family: var(--font-mono);
  font-size: 8px;
  color: var(--text-muted);
}

.tag-chip:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--accent-soft);
}

@media (max-height: 720px) and (min-width: 900px) {
  .col-left,
  .col-right {
    position: static;
  }
}

@media (max-width: 1199px) {
  .home-grid {
    grid-template-columns: 232px minmax(0, 1fr);
    grid-template-areas:
      'left main'
      'right right';
  }
  .col-right {
    position: static;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: stretch;
  }
}

@media (max-width: 899px) {
  .home-grid {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      'left'
      'main'
      'right';
    padding-top: 16px;
  }
  .col-left {
    position: static;
  }
  .shortcuts,
  .credit {
    display: none;
  }
  .profile-cover {
    height: 76px;
  }
  .col-right {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-top: 2px;
  }
}

@media (max-width: 639px) {
  .home-grid {
    gap: 12px;
    padding-top: 12px;
  }
  .feed-bar {
    padding: 12px 14px 9px;
    border-radius: 14px;
  }
  .feed-heading {
    font-size: 16px;
  }
  .feed-tab {
    padding: 5px 10px;
    font-size: 12px;
  }
  .post {
    padding: 14px 14px 11px;
  }
  .post-body {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }
  .post-thumb {
    display: none;
  }
  .post-title {
    position: static;
    width: auto;
    height: auto;
    margin: 0 0 8px;
    overflow: visible;
    clip: auto;
    white-space: normal;
    font-size: 17px;
    font-weight: 600;
    line-height: 1.4;
    letter-spacing: -0.01em;
  }
  .post-summary {
    margin-top: 0;
    font-size: 13.5px;
    line-height: 1.75;
    -webkit-line-clamp: 3;
    line-clamp: 3;
  }
  .post-foot {
    flex-wrap: wrap;
    gap: 10px;
  }
  .post-read {
    margin-left: 0;
  }
  .project-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .col-right {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

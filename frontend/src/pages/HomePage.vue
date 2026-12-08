<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import CoverImage from '../components/CoverImage.vue'
import GameCard from '../components/GameCard.vue'
import NavArrow from '../components/NavArrow.vue'
import ProjectCard from '../components/ProjectCard.vue'
import { allTags, categoryCount, listPosts, listProjects } from '../lib/content'
import { listGames } from '../lib/games'
import type { KnowledgeNode, KnowledgeTopic } from '../lib/knowledge-index'
import { listTracks } from '../lib/music'
import { currentTrack, player, playTrack, toggle } from '../lib/player'
import { listResources } from '../lib/resources'
import { categoryLabel, categoryTone, formatDate, t } from '../lib/i18n'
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
/* 首页个人卡的身份与状态文案（只用于首页，其余页面仍用 site.role / site.status） */
const roleLine = computed(() => t(lang.value, 'home.roleA'))
const homeStatus = computed(() => t(lang.value, 'home.status'))
/* 知识索引单独成块：首屏不阻塞，挂载后异步补齐统计卡片 */
const kbNodes = ref<KnowledgeNode[]>([])
const kbEdgeCount = ref(0)
const kbTopics = ref<KnowledgeTopic[]>([])
const kbTopTopics = computed(() => {
  const list = [...kbTopics.value].sort((a, b) => b.count - a.count).slice(0, 4)
  const max = list[0]?.count || 1
  return list.map((topic) => ({ ...topic, ratio: Math.max(0.14, topic.count / max) }))
})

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
  { label: t(lang.value, 'nav.resources'), to: `/${lang.value}/resources`, count: listResources(lang.value).length },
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

const feedCondensed = ref(false)
const syncFeedCondensed = () => {
  feedCondensed.value = window.scrollY > 180
}

onMounted(() => {
  tick()
  timer = window.setInterval(tick, 30000)
  syncFeedCondensed()
  window.addEventListener('scroll', syncFeedCondensed, { passive: true })
  void import('../lib/knowledge-index').then((m) => {
    kbNodes.value = m.listKnowledgeNodes()
    kbEdgeCount.value = m.knowledgeEdgeCount()
    kbTopics.value = m.knowledgeTopics()
  })
})

onBeforeUnmount(() => {
  window.clearInterval(timer)
  window.removeEventListener('scroll', syncFeedCondensed)
})

usePageMeta(
  '',
  lang.value === 'en'
    ? 'Wenhe’s personal site — engineering notes, books read, and things built.'
    : '文和的个人站点：写工程实践，也写读过的书；顺带陈列做过的东西。'
)
</script>

<template>
  <div class="home">
    <section class="hero container">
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
              <picture>
                <source srcset="/assets/avatar/avatar-160.webp" type="image/webp" />
                <img src="/assets/avatar/avatar-256.png" :alt="t(lang, 'site.name')" width="160" height="160" />
              </picture>
            </RouterLink>

            <p class="profile-name">{{ t(lang, 'site.name') }}</p>
            <p class="profile-handle">@wenhe · {{ t(lang, 'site.location') }}</p>
            <p class="profile-role">{{ roleLine }}</p>

            <p class="profile-status"><span class="pulse" />{{ homeStatus }}</p>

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
              <NavArrow name="chevron" variant="line" />
            </span>
          </RouterLink>
        </nav>

        <p class="credit">{{ t(lang, 'home.backgroundCredit') }}</p>
      </aside>

      <div class="col-main">
        <section
          class="feed-bar glass"
          :class="{ 'is-condensed': feedCondensed }"
          :aria-label="t(lang, 'home.feedTitle')"
        >
          <div class="feed-bar-top">
            <h2 class="feed-heading">{{ t(lang, 'home.feedTitle') }}</h2>
            <span class="feed-count">{{ pad(posts.length) }}</span>
            <RouterLink :to="`/${lang}/posts`" class="go go--sm feed-all">
              {{ t(lang, 'home.allPosts') }}<NavArrow name="right" variant="dot" />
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
          <article
            v-for="(post, index) in feed"
            :key="post.slug"
            class="post glass rise"
            :class="{ 'has-cover': !!post.cover }"
            :style="{ '--d': `${index * 55}ms` }"
          >
            <div class="post-body">
              <RouterLink :to="postLink(post)" class="post-thumb" tabindex="-1" aria-hidden="true">
                <CoverImage
                  :src="post.cover"
                  :thumb-src="post.coverThumb"
                  :alt="post.coverAlt"
                  :title="post.title"
                  :label="categoryLabel[lang][post.category]"
                  ratio="thumb"
                  :eager="index < 2"
                />
              </RouterLink>

              <div class="post-text">
                <header class="post-head">
                  <span class="post-cat">
                    <i class="cat-dot" :style="{ background: categoryTone[post.category] }" />
                    {{ categoryLabel[lang][post.category] }}
                  </span>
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
              {{ t(lang, 'home.allProjects') }}<NavArrow name="up-right" variant="dot" />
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
            <ul class="kb-topics">
              <li v-for="tp in kbTopTopics" :key="tp.name" class="kb-topic" :title="`${tp.name} · ${tp.count}`">
                <span class="kb-topic-dot" :style="{ background: tp.color }" />
                <span class="kb-topic-name">{{ tp.name }}</span>
                <span class="kb-topic-count">{{ tp.count }}</span>
                <span class="kb-topic-track">
                  <i :style="{ width: `${Math.round(tp.ratio * 100)}%`, background: tp.color }" />
                </span>
              </li>
            </ul>
            <p class="kb-mini-hint">{{ t(lang, 'home.galaxyHint') }}</p>
          </div>
          <RouterLink :to="`/${lang}/galaxy`" class="go go--sm side-link">
            {{ t(lang, 'home.galaxyEnter') }}<NavArrow name="up-right" variant="dot" />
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
            {{ t(lang, 'music.title') }}<NavArrow name="chevron" variant="dot" />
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
            {{ t(lang, 'games.all') }}<NavArrow name="chevron" variant="dot" />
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
  /* hero 的暗角是负 inset 的伪元素，裁掉横向溢出但保留纵向可见 */
  overflow-x: clip;
}

/* ——— hero ——— */
.hero {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 40px;
  margin: 26px auto 0;
  padding-bottom: 28px;
  border-bottom: 1px solid var(--glass-border);
}

/* 局部暗角：把标题从《星月夜》最亮的漩涡笔触上“托”起来，
   纯渐变实现，不引入额外的实时模糊层。 */
.hero::before {
  content: '';
  position: absolute;
  inset: -130px -96px -20px -96px;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(
      58% 130% at 8% 58%,
      rgba(4, 7, 15, 0.9) 0%,
      rgba(4, 7, 15, 0.52) 44%,
      rgba(4, 7, 15, 0) 76%
    ),
    linear-gradient(
      180deg,
      rgba(4, 7, 15, 0.72) 0%,
      rgba(4, 7, 15, 0.34) 46%,
      rgba(4, 7, 15, 0) 96%
    );
}

:root[data-theme='light'] .hero::before {
  background:
    radial-gradient(
      58% 130% at 8% 58%,
      rgba(247, 243, 235, 0.94) 0%,
      rgba(247, 243, 235, 0.66) 44%,
      rgba(247, 243, 235, 0) 76%
    ),
    linear-gradient(180deg, rgba(247, 243, 235, 0.66) 0%, rgba(247, 243, 235, 0) 92%);
}

.hero-main {
  min-width: 0;
}

.hero-kicker {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.24em;
  color: var(--accent);
}

.hero-title {
  margin-top: 14px;
  font-family: var(--font-serif);
  font-size: var(--fs-display);
  font-weight: 600;
  line-height: 1.04;
  letter-spacing: -0.025em;
  text-wrap: balance;
  text-shadow: 0 2px 30px rgba(3, 6, 12, 0.5);
}

:root[data-theme='light'] .hero-title {
  text-shadow: none;
}

.hero-quote {
  max-width: 34em;
  margin-top: 18px;
  font-family: var(--font-serif);
  font-size: var(--fs-md);
  line-height: 1.8;
  color: var(--text-secondary);
  text-wrap: balance;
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
  font-size: var(--fs-xs);
  letter-spacing: 0.28em;
  color: var(--text-muted);
}

.hero-clock {
  margin-top: 8px;
  font-family: var(--font-mono);
  font-size: clamp(38px, 3.4vw, 52px);
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
  text-shadow: 0 2px 26px rgba(4, 8, 16, 0.55), 0 0 32px var(--glow-cool);
}

.hero-date {
  margin-top: 10px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

@media (max-width: 899px) {
  .hero {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    margin-top: 16px;
    padding-bottom: 22px;
  }
  .hero-side {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px 12px;
    padding-bottom: 0;
    text-align: left;
  }
  .hero-clock {
    margin-top: 0;
    font-size: 30px;
  }
  .hero-date {
    margin-top: 0;
  }
}

.home-grid {
  display: grid;
  grid-template-columns: var(--rail-left) minmax(0, 1fr) var(--rail-right);
  grid-template-areas: 'left main right';
  gap: var(--grid-gap);
  align-items: start;
  padding-top: 28px;
}

/* ——— left ——— */
.col-left,
.col-right {
  position: sticky;
  top: calc(var(--header-total-h) + 18px);
  display: flex;
  flex-direction: column;
  gap: 16px;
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

/* 浅色主题下全局背景会褪成米白，头像卡封面同样压低饱和，避免一块突兀的深蓝 */
:root[data-theme='light'] .profile-cover {
  filter: saturate(0.38) brightness(1.3) contrast(0.92);
  opacity: 0.9;
}

.profile-body {
  padding: 0 18px 18px;
}

.profile-avatar {
  /* 浅色主题给封面加了 filter，会使其提升到独立合成层、盖住头像；
     头像自己也要建立层叠上下文并排在其后，才能压回封面上方 */
  position: relative;
  z-index: 1;
  display: block;
  width: 80px;
  height: 80px;
  margin-top: -44px;
  padding: 3px;
  border-radius: 50%;
  border: 2px solid var(--glass-border-strong);
  background: var(--bg-base);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.4);
  transition: transform 320ms var(--ease), border-color 240ms linear;
}

.profile-avatar:hover {
  transform: translateY(-2px) rotate(-2deg);
  border-color: var(--accent);
}

.profile-avatar picture {
  display: block;
  width: 100%;
  height: 100%;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.profile-name {
  margin-top: 14px;
  font-size: 21px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.profile-handle {
  margin-top: 5px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.profile-role {
  margin-top: 12px;
  font-size: 13px;
  line-height: 1.7;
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
  font-size: var(--fs-xs);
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
  font-size: var(--fs-xs);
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
  position: relative;
  height: 38px;
  padding: 0 16px;
  font-size: 12px;
}

.btn-sm::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -3px;
  bottom: -3px;
}

.card-title {
  margin-bottom: 9px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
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
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.credit {
  padding: 0 4px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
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
  top: var(--header-total-h);
  z-index: 60;
  padding: 14px 18px 9px;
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
  font-size: 17.5px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.feed-count {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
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
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 12.5px;
  color: var(--text-secondary);
  white-space: nowrap;
  transition: color 160ms linear, background-color 160ms linear, border-color 160ms linear;
}

/* 移动端 40px 视觉高度，点击区补足 44px */
.feed-tab::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -2px;
  bottom: -2px;
}

.feed-tab span {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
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
  padding: 18px 20px 16px;
  transition: transform 260ms var(--ease), border-color 260ms var(--ease),
    box-shadow 260ms var(--ease);
}

.post:hover {
  transform: translateY(-3px);
  border-color: var(--glass-border-strong);
  box-shadow: var(--shadow-lift);
}

.post-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.post-cat {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--accent);
}

.cat-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  opacity: 0.9;
}

.post-date {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.04em;
  color: var(--text-muted);
  white-space: nowrap;
}

.post-body {
  display: grid;
  grid-template-columns: 186px minmax(0, 1fr);
  gap: 22px;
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

/* 有真实配图时，封面不再承载标题，标题回到正文，避免“没有标题”的卡片 */
.post.has-cover .post-title {
  position: static;
  width: auto;
  height: auto;
  margin: 10px 0 0;
  overflow: visible;
  clip: auto;
  white-space: normal;
  font-size: 16.5px;
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: -0.012em;
  transition: color 180ms linear;
}

.post.has-cover:hover .post-title {
  color: var(--accent);
}

.post.has-cover .post-summary {
  margin-top: 8px;
}

.post-summary {
  margin-top: 11px;
  font-size: 14.2px;
  line-height: 1.85;
  color: var(--text-primary);
  text-wrap: pretty;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-thumb {
  display: block;
  border-radius: var(--radius-img);
  overflow: hidden;
}

.post-thumb :deep(.cover) {
  border-radius: var(--radius-img);
}

.post-foot {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 15px;
  padding-top: 13px;
  border-top: 1px solid var(--glass-border);
}

.post-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  min-width: 0;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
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
  position: relative;
  color: var(--text-muted);
  transition: color 160ms linear;
}

/* 行内标签视觉不变，点击区补到 44px */
.post-tag::after {
  content: '';
  position: absolute;
  left: -2px;
  right: -2px;
  top: -12px;
  bottom: -12px;
}

.post-tag:hover {
  color: var(--accent);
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
  font-size: var(--fs-xs);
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
  font-size: var(--fs-xs);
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
  padding: 16px 18px 17px;
  transition: transform 260ms var(--ease), border-color 260ms var(--ease),
    box-shadow 260ms var(--ease);
}

.kb-mini {
  margin: 12px 0 4px;
}

.kb-mini-count {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.kb-topics {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 10px 0 0;
  padding: 0;
}

.kb-topic {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  column-gap: 9px;
  align-items: center;
  padding: 6px 0 5px;
}

.kb-topic-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  opacity: 0.85;
}

.kb-topic-name {
  overflow: hidden;
  font-size: 12px;
  line-height: 1.4;
  color: var(--text-secondary);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.kb-topic-count {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.kb-topic-track {
  grid-column: 2 / -1;
  height: 2px;
  margin-top: 6px;
  overflow: hidden;
  background: var(--glass-soft);
  border-radius: 2px;
}

.kb-topic-track i {
  display: block;
  height: 100%;
  border-radius: 2px;
  opacity: 0.7;
}

.kb-mini-hint {
  margin: 10px 0 0;
  font-size: 12px;
  line-height: 1.65;
  color: var(--text-muted);
}

.side-card:hover {
  transform: translateY(-2px);
  border-color: var(--glass-border-strong);
  box-shadow: var(--shadow-card);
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
  font-size: var(--fs-xs);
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
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  padding: 5px 10px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  font-size: var(--fs-xs);
  color: var(--text-secondary);
  transition: color 160ms linear, border-color 160ms linear, background-color 160ms linear;
}

/* 标签很小但点击区补到 44px，视觉尺寸不变 */
.tag-chip::after {
  content: '';
  position: absolute;
  left: -2px;
  right: -2px;
  top: -12px;
  bottom: -12px;
}

.tag-chip span {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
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
    grid-template-columns: var(--rail-left) minmax(0, 1fr);
    grid-template-areas:
      'left main'
      'right right';
  }
  /* 底部横滑栏经过时不再被左侧吸顶卡盖住 */
  .col-left {
    position: static;
  }
  /* 平板起：右侧卡片改为可横滑的一行，不再堆成两/三列 */
  .col-right {
    position: static;
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 14px;
    overflow-x: auto;
    overscroll-behavior-inline: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    -webkit-mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 24px), transparent 100%);
    mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 24px), transparent 100%);
  }
  .col-right::-webkit-scrollbar {
    display: none;
  }
  .col-right > .side-card {
    flex: 0 0 280px;
    scroll-snap-align: start;
  }
}

@media (max-width: 899px) {
  .home-grid {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      'left'
      'main'
      'right';
    padding-top: 18px;
  }
  .col-left {
    position: static;
  }
  .shortcuts,
  .credit {
    display: none;
  }
  .profile-cover {
    height: 72px;
  }
  .col-right {
    margin-top: 2px;
  }
}

@media (max-width: 639px) {
  .hero {
    gap: 12px;
    margin-top: 10px;
    padding-bottom: 14px;
  }
  .hero-title {
    margin-top: 10px;
    font-size: clamp(28px, 8vw, 36px);
  }
  .hero-quote {
    margin-top: 10px;
    font-size: 14px;
  }
  .hero-clock {
    font-size: 26px;
  }
  .home-grid {
    gap: 12px;
    padding-top: 12px;
  }
  /* 手机上个人卡压成一行：头像 + 名字 + 留言/RSS，先到内容 */
  .profile-cover {
    display: none;
  }
  .profile-body {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0 12px;
    padding: 14px 16px;
  }
  .profile-avatar {
    width: 48px;
    height: 48px;
    margin-top: 0;
  }
  .profile-name {
    grid-column: 2;
    margin-top: 0;
    font-size: 17px;
  }
  .profile-handle,
  .profile-role,
  .profile-status,
  .profile-stats {
    display: none;
  }
  .profile-actions {
    grid-column: 3;
    margin-top: 0;
    gap: 6px;
  }
  .profile-actions .btn-sm {
    height: 40px;
    padding: 0 12px;
  }
  .feed-bar {
    padding: 12px 14px 8px;
    border-radius: 14px;
  }
  .feed-heading {
    font-size: 16px;
  }
  .feed-tab {
    padding: 0 11px;
    font-size: 12px;
    min-height: 40px;
  }
  .post {
    padding: 15px 15px 13px;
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
    margin: 9px 0 7px;
    overflow: visible;
    clip: auto;
    white-space: normal;
    font-size: 17.5px;
    font-weight: 600;
    line-height: 1.45;
    letter-spacing: -0.015em;
  }
  .post-summary {
    margin-top: 0;
    font-size: 14px;
    line-height: 1.8;
    -webkit-line-clamp: 3;
    line-clamp: 3;
  }
  .post-foot {
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 12px;
    padding-top: 11px;
  }
  .project-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  /* 手机上不再横滑露出半张卡：内容全部可见，避免被误读为布局裁切 */
  .col-right {
    display: block;
    overflow: visible;
    scroll-snap-type: none;
    -webkit-mask-image: none;
    mask-image: none;
  }
  .col-right > .side-card {
    width: 100%;
    margin-bottom: 12px;
  }
  /* 滚动后收起筛选标签，把吸顶条从约 107px 压到一行 */
  .feed-bar.is-condensed {
    padding: 8px 14px;
  }
  .feed-bar.is-condensed .feed-tabs {
    display: none;
  }
}
</style>

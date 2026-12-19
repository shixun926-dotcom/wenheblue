<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const route = useRoute()
import snapshot from '../lib/github-days.json'

const days = ref(snapshot.contributions)
const selected = ref(-1)
const weeks = computed(() => Math.ceil(days.value.length / 7))
function moveDay(event: KeyboardEvent, index: number) {
  const step: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }
  if (!step[event.key]) return
  event.preventDefault()
  const cell = event.currentTarget as HTMLElement
  const next = cell.parentElement?.children[index + step[event.key]]
  if (next instanceof HTMLButtonElement) next.focus()
}

function describe(index: number) {
  const { date, count } = days.value[index]
  const [year, month, day] = date.split('-').map(Number)
  return lang.value === 'zh'
    ? year + '年' + month + '月' + day + '日 · ' + count + ' 次贡献'
    : date + ' · ' + count + (count === 1 ? ' contribution' : ' contributions')
}

onMounted(async () => {
  try {
    const response = await fetch('https://github-contributions-api.jogruber.de/v4/shixun926-dotcom?y=last', { referrerPolicy: 'no-referrer' })
    if (!response.ok) return
    const fresh: typeof days.value = (await response.json()).contributions
    if (Array.isArray(fresh) && fresh.length >= 365 && fresh.length <= 378 &&
        fresh[fresh.length - 1].date >= snapshot.contributions[snapshot.contributions.length - 1].date &&
        fresh.every(d => /^\d{4}-\d{2}-\d{2}$/.test(d.date) && Number.isInteger(d.count) && d.count >= 0 && [0,1,2,3,4].includes(d.level))) {
      selected.value = -1
      days.value = fresh
    }
  } catch { /* Keep the bundled calendar when the public API is unavailable. */ }
})
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

usePageMeta(t(lang.value, 'about.title'), t(lang.value, 'site.role'))

const bio = computed(() =>
  lang.value === 'zh'
    ? [
        '我是文和',
        '我们总是在工作和生活中遇到很多的问题，希望我的自我经历可以帮助到你！',
        '这里没有固定更新频率，也不追热点。写完一篇就发一篇。'
      ]
    : [
        'I am Wenhe.',
        'We run into all kinds of problems at work and in life — I hope what I have been through can help you with yours.',
        'There is no schedule here and no chasing trends. A post goes up when it is finished.'
      ]
)

const site = computed(() =>
  lang.value === 'zh'
    ? [
        ['前端', 'Vue 3 + Vite + TypeScript，静态构建'],
        ['内容', 'Markdown 文件，Git 版本管理'],
        ['留言', 'Spring Boot 3 + MyBatis-Plus，独立接口服务'],
        ['部署', '阿里云 ECS + Nginx，HTTPS'],
        ['更新', '不定期，写完就发']
      ]
    : [
        ['Frontend', 'Vue 3 + Vite + TypeScript, statically built'],
        ['Content', 'Markdown files under Git'],
        ['Comments', 'Spring Boot 3 + MyBatis-Plus, separate API service'],
        ['Hosting', 'Alibaba Cloud ECS + Nginx, HTTPS'],
        ['Cadence', 'Irregular — published when finished']
      ]
)

/* 两层同源视频错开半个周期交叉淡化，掩盖生成视频首尾帧不连续；
   只在 about 页挂载，离开即暂停释放解码资源。 */
const VIDEO_SRC = '/assets/background/starry-flow.mp4'
const skyVideoA = ref<HTMLVideoElement | null>(null)
const skyVideoB = ref<HTMLVideoElement | null>(null)
const videoAOpacity = ref(1)
const videoBOpacity = ref(0)
/**
 * 视频是否在首帧渲染：必须在 setup 阶段决定，否则 <video src> 已进入 DOM、
 * 请求已发出，onMounted 再拦截无效。窄屏 / 省流 / 减弱动效一律静态图。
 */
function shouldAllowVideo(): boolean {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    // 手机默认静态图，避免首屏拉取 2.2MB 视频（方案验收：移动端默认 0）
    if (window.matchMedia('(max-width: 899px)').matches) return false
    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection
    if (conn?.saveData || /slow-2g|2g|3g/.test(conn?.effectiveType || '')) return false
    return true
  } catch {
    return false
  }
}
const allowVideo = ref(shouldAllowVideo())
let skyRaf = 0
let offsetDone = false

function offsetSecondLayer() {
  if (offsetDone) return
  const a = skyVideoA.value
  const b = skyVideoB.value
  if (!a || !b || !Number.isFinite(b.duration) || b.duration <= 0) return
  try {
    b.currentTime = b.duration / 2
    offsetDone = true
  } catch {
    /* 元数据尚未就绪时下次重试 */
  }
}

function tickVideo() {
  const a = skyVideoA.value
  const b = skyVideoB.value
  if (a && b && Number.isFinite(a.duration) && a.duration > 0) {
    offsetSecondLayer()
    const fade = Math.min(0.7, a.duration * 0.16)
    const curve = (t: number) => Math.max(0, Math.min(1, t / fade, (a.duration - t) / fade))
    videoAOpacity.value = curve(a.currentTime)
    videoBOpacity.value = curve(b.currentTime)
  }
  skyRaf = requestAnimationFrame(tickVideo)
}

onMounted(() => {
  if (!allowVideo.value) return
  const a = skyVideoA.value
  const b = skyVideoB.value
  if (!a || !b) return
  a.addEventListener('loadedmetadata', offsetSecondLayer)
  b.addEventListener('loadedmetadata', offsetSecondLayer)
  const pA = a.play()
  const pB = b.play()
  if (pA) pA.catch(() => {})
  if (pB) pB.catch(() => {})
  skyRaf = requestAnimationFrame(tickVideo)
})

onUnmounted(() => {
  if (skyRaf) cancelAnimationFrame(skyRaf)
  skyVideoA.value?.pause()
  skyVideoB.value?.pause()
})
</script>

<template>
  <div class="page container about is-flat">
    <!-- 关于页背景直接替换为流动星空视频；两层错相交叉淡化实现无缝循环 -->
    <div class="about-sky" aria-hidden="true">
      <template v-if="allowVideo">
        <video
          ref="skyVideoA"
          class="about-sky__video"
          :style="{ opacity: videoAOpacity }"
          :src="VIDEO_SRC"
          muted
          loop
          playsinline
          preload="auto"
        />
        <video
          ref="skyVideoB"
          class="about-sky__video"
          :style="{ opacity: videoBOpacity }"
          :src="VIDEO_SRC"
          muted
          loop
          playsinline
          preload="auto"
        />
      </template>
      <template v-else>
        <!-- 慢网/省流：不请求 2.2MB 视频，用轻量 WebP 静态星空回退 -->
        <div class="about-sky__still" />
      </template>
      <div class="about-sky__scrim" />
      <div class="about-sky__stars about-sky__stars--far" />
      <div class="about-sky__stars about-sky__stars--near" />
      <div class="about-sky__stars about-sky__stars--spark" />
      <div class="about-sky__veil" />
    </div>

    <div class="about-content">
      <header class="about-hero">
        <div class="hero-copy">
          <p class="page-kicker"><span class="dot" />ABOUT — PROFILE</p>
          <h1 class="name">
            {{ t(lang, 'site.name') }}<span v-if="lang === 'zh'" class="name-latin">WENHE</span>
          </h1>
          <p class="role">{{ t(lang, 'site.role') }}</p>
          <p class="status"><span class="pulse" />{{ t(lang, 'site.status') }}</p>

          <div class="hero-links">
            <a href="https://github.com/shixun926-dotcom" target="_blank" rel="noopener">GITHUB <NavArrow name="up-right" variant="line" /></a>
            <a href="mailto:2856890602@qq.com">EMAIL <NavArrow name="up-right" variant="line" /></a>
            <RouterLink :to="`/${lang}/guestbook`">GUESTBOOK <NavArrow name="up-right" variant="line" /></RouterLink>
          </div>
        </div>

        <figure class="portrait">
          <div class="portrait-frame">
            <img src="/assets/avatar/avatar-portrait.jpg" :alt="t(lang, 'site.name')" width="300" height="300" />
          </div>
          <figcaption>
            <span>{{ t(lang, 'site.location') }} — 2026</span>
            <span>PORTRAIT / 01</span>
          </figcaption>
        </figure>
      </header>

      <div class="body-grid">
        <section class="prose">
          <div class="contributions" @mouseleave="selected = -1" @keydown.esc="selected = -1">
            <a href="https://github.com/shixun926-dotcom" target="_blank" rel="noopener noreferrer">
              GitHub ↗ · {{ lang === 'zh' ? '更新至' : 'Through' }} {{ days[days.length - 1].date }}
            </a>
            <div class="calendar" :style="{ gridTemplateColumns: 'repeat(' + weeks + ', 1fr)' }">
              <button
                v-for="(day, index) in days" :key="day.date" type="button"
                :aria-label="describe(index)" :class="{ active: selected === index }"
                :style="{ backgroundColor: ['#ebedf0','#9be9a8','#40c463','#30a14e','#216e39'][day.level] }"
                :tabindex="index === Math.max(selected, 0) ? 0 : -1"
                @mouseenter="selected = index" @focus="selected = index" @click="selected = index"
                @blur="selected = -1" @keydown="moveDay($event, index)"
              ></button>
              <span v-if="selected >= 0" class="day-tip" role="tooltip" :style="{
                left: 'clamp(7em, ' + (Math.floor(selected / 7) + 0.5) * 100 / weeks + '%, 100% - 7em)',
                bottom: (7 - selected % 7) * 100 / 7 + '%'
              }">{{ describe(selected) }}</span>
            </div>
          </div>
          <p
            v-for="(paragraph, index) in bio"
            :key="index"
            :class="{ lead: index === 0 }"
          >{{ paragraph }}</p>
        </section>

        <aside class="aside">
          <div class="aside-head">
            <span class="aside-kicker">COLOPHON</span>
            <h2 class="aside-title">{{ t(lang, 'about.thisSite') }}</h2>
          </div>
          <dl class="facts">
            <div v-for="[key, value] in site" :key="key">
              <dt>{{ key }}</dt>
              <dd>{{ value }}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <section class="contact-block">
        <p class="page-kicker"><span class="dot" />CONTACT — 03</p>
        <div class="contact-row">
          <h2 class="contact-title">
            {{ t(lang, 'footer.ctaLine1') }} <span>{{ t(lang, 'footer.ctaLine2') }}</span>
          </h2>
          <div class="contact-side">
            <a class="mail" href="mailto:2856890602@qq.com">2856890602@qq.com <NavArrow name="up-right" variant="line" /></a>
            <p class="contact-note">{{ t(lang, 'contact.desc') }}</p>
            <div class="contact-links">
              <a href="https://github.com/shixun926-dotcom" target="_blank" rel="noopener">GitHub <NavArrow name="up-right" variant="line" /></a>
              <RouterLink :to="`/${lang}/guestbook`">{{ t(lang, 'contact.guestbook') }} <NavArrow name="up-right" variant="line" /></RouterLink>
              <a href="/feed.xml">RSS <NavArrow name="up-right" variant="line" /></a>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* ——— 透明面板 + 光带流动 ———
   底图保持静态；用同一张星空图的斜向软边条带做横向流动，模拟光束穿过星空。
   全程只动画 transform / opacity，不引入 canvas、逐帧 JS 或实时模糊。 */
.about {
  --about-star-far: rgba(232, 240, 255, 0.85);
  --about-star-near: rgba(255, 236, 184, 0.9);
  --about-star-spark: rgba(255, 248, 220, 0.95);
  --about-veil: rgba(4, 8, 18, 0.28);
  position: relative;
  isolation: isolate;
}

:root[data-theme='light'] .about {
  --about-star-far: rgba(60, 72, 96, 0.3);
  --about-star-near: rgba(104, 82, 42, 0.32);
  --about-star-spark: rgba(122, 92, 36, 0.36);
  --about-veil: rgba(247, 243, 234, 0.46);
}

.about-sky {
  position: fixed;
  inset: -6vmax;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

/* 流动星空视频：两层铺满视口，边缘缩放 6% 以裁掉原图边框；
   左上角用径向遮罩渐隐，露出下面无水印的静态星空图。 */
.about-sky__video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 34%;
  transform: scale(1.06);
  /* 与全局背景保持一致的处理，避免视频层明显更亮而削弱文字对比度 */
  filter: saturate(1.04) brightness(0.72);
  /* 水印位于左上角约 11%×6%，径向遮罩在此渐隐到 0，露出底层干净原图 */
  -webkit-mask-image: radial-gradient(
    ellipse 20% 14% at 0% 0%,
    transparent 0%,
    rgba(0, 0, 0, 0.35) 45%,
    #000 100%
  );
  mask-image: radial-gradient(
    ellipse 20% 14% at 0% 0%,
    transparent 0%,
    rgba(0, 0, 0, 0.35) 45%,
    #000 100%
  );
  will-change: opacity;
}

/* 静态回退：与视频层同等构图与滤镜，慢网/省流/减弱动效时零视频请求 */
.about-sky__still {
  position: absolute;
  inset: 0;
  background: url('/assets/background/starry-night-900.webp') center 34% / cover no-repeat;
  filter: saturate(1.04) brightness(0.72);
}

:root[data-theme='light'] .about-sky__still {
  filter: saturate(0.55) brightness(1.35) contrast(0.9);
}

:root[data-theme='light'] .about-sky__video {
  filter: saturate(0.55) brightness(1.35) contrast(0.9);
}

/* 视频层补一层与全局 scrim 一致的渐变，保证正文对比度 */
.about-sky__scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(120% 78% at 50% 0%, var(--backdrop-glow), transparent 58%),
    linear-gradient(
      180deg,
      var(--backdrop-top) 0%,
      var(--backdrop-mid) 52%,
      var(--backdrop-bottom) 100%
    );
}

.about-sky__stars {
  position: absolute;
  inset: 0;
  background-repeat: repeat;
  /* translate3d 让动画走合成层，无需额外 will-change 占用显存 */
  transform: translate3d(0, 0, 0);
}

/* 远景星：密集、低亮度，只做闪烁 */
.about-sky__stars--far {
  background-image:
    radial-gradient(1.3px 1.3px at 12% 18%, var(--about-star-far) 50%, transparent 51%),
    radial-gradient(1.3px 1.3px at 68% 42%, var(--about-star-far) 50%, transparent 51%),
    radial-gradient(1.5px 1.5px at 34% 76%, var(--about-star-far) 50%, transparent 51%),
    radial-gradient(1.3px 1.3px at 86% 62%, var(--about-star-far) 50%, transparent 51%);
  background-size: 260px 240px, 340px 300px, 420px 360px, 300px 420px;
  animation: about-twinkle-a 9s ease-in-out infinite alternate;
}

/* 近景星：稍大、暖色，低频闪烁 */
.about-sky__stars--near {
  background-image:
    radial-gradient(2px 2px at 22% 30%, var(--about-star-near) 50%, transparent 52%),
    radial-gradient(1.8px 1.8px at 74% 12%, var(--about-star-near) 50%, transparent 52%),
    radial-gradient(1.9px 1.9px at 48% 66%, var(--about-star-near) 50%, transparent 52%);
  background-size: 380px 340px, 460px 400px, 520px 460px;
  animation: about-twinkle-b 13s ease-in-out infinite alternate;
}

/* 稀疏亮星：低频闪烁，点缀画面 */
.about-sky__stars--spark {
  background-image:
    radial-gradient(2.6px 2.6px at 16% 58%, var(--about-star-spark) 45%, transparent 60%),
    radial-gradient(2.4px 2.4px at 82% 28%, var(--about-star-spark) 45%, transparent 60%),
    radial-gradient(2.2px 2.2px at 56% 88%, var(--about-star-spark) 45%, transparent 60%);
  background-size: 620px 520px, 720px 640px, 840px 760px;
  animation: about-twinkle-c 6.5s ease-in-out infinite alternate;
}

/* 文字区下方的柔和压暗，只保证对比度，不做成不透明面板 */
.about-sky__veil {
  position: absolute;
  inset: 6vmax;
  background: radial-gradient(
    ellipse 68% 58% at 50% 42%,
    var(--about-veil) 0%,
    transparent 78%
  );
}

.about-content {
  position: relative;
  z-index: 1;
}

:root:not([data-theme='light']) .about :is(.name, .aside-title, .contact-title) {
  text-shadow: 0 2px 18px rgba(3, 6, 14, 0.62);
}

:root:not([data-theme='light']) .about :is(.role, .prose p, .facts dd, .contact-note) {
  text-shadow: 0 1px 10px rgba(3, 6, 14, 0.48);
}

@keyframes about-twinkle-a {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.8; }
}

@keyframes about-twinkle-b {
  0%, 100% { opacity: 0.22; }
  50% { opacity: 0.64; }
}

@keyframes about-twinkle-c {
  0%, 100% { opacity: 0.1; }
  45% { opacity: 0.52; }
  60% { opacity: 0.28; }
}

.about-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 72px;
  align-items: center;
  padding: 24px 0 64px;
  border-bottom: 1px solid var(--border-subtle);
}

.name {
  display: flex;
  align-items: baseline;
  gap: 20px;
  margin-top: 26px;
  font-size: clamp(76px, 12vw, 168px);
  font-weight: 600;
  line-height: 0.85;
  letter-spacing: -0.065em;
}

.name-latin {
  font-family: var(--font-mono);
  /* 相对 76–168px 的标题，em 换算后会低于 12px 底线，改为固定值 */
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0.2em;
  color: var(--text-muted);
}

.role {
  margin-top: 28px;
  max-width: 520px;
  font-size: 17px;
  line-height: 1.8;
  color: var(--text-secondary);
}

.status {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 20px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.pulse {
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

.hero-links {
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  margin-top: 32px;
}

.hero-links a {
  padding-bottom: 3px;
  border-bottom: 1px solid transparent;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-secondary);
  transition: color 160ms linear, border-color 160ms linear;
}

.hero-links a:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.portrait {
  margin: 0;
  justify-self: end;
  width: 100%;
}

.portrait-frame {
  position: relative;
  aspect-ratio: 1 / 1;
  padding: 7px;
  border: 1px solid var(--border-strong);
  background: var(--bg-subtle);
}

.portrait-frame::after {
  content: '';
  position: absolute;
  right: -12px;
  bottom: -12px;
  width: 50%;
  height: 50%;
  border-right: 1px solid var(--accent);
  border-bottom: 1px solid var(--accent);
  opacity: 0.55;
}

.portrait-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.82) contrast(1.06);
}

.portrait figcaption {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.body-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 96px;
  align-items: start;
  padding-top: 64px;
}

.prose {
  max-width: 680px;
  font-family: var(--font-serif);
  font-size: 19px;
  line-height: 1.95;
  letter-spacing: 0.012em;
}

.contributions {
  display: block;
  margin-bottom: 34px;
  padding: clamp(8px, 2vw, 16px);
  background: rgb(255 255 255 / 85%);
  border-radius: 8px;
  color: #216e39;
  font-size: 15px;
}

.contributions a { color: #216e39; font: 13px var(--font-mono, monospace); }
.calendar {
  position: relative;
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: repeat(7, 1fr);
  gap: clamp(1px, .15vw, 3px);
  margin-top: 8px;
}
.calendar button {
  min-width: 0;
  width: 100%;
  aspect-ratio: 1;
  border: none;
  border-radius: 20%;
  padding: 0;
  cursor: pointer;
}
.calendar .active { outline: 1px solid #24292f; }
.day-tip {
  position: absolute;
  transform: translate(-50%, -6px);
  pointer-events: none;
  white-space: nowrap;
  padding: 5px 9px;
  background: #24292f;
  color: white;
  border-radius: 6px;
  font: 12px/1.5 system-ui, sans-serif;
  letter-spacing: 0;
  z-index: 2;
}

.prose p {
  margin-bottom: 34px;
  color: var(--text-secondary);
}

.prose p.lead {
  font-size: 23px;
  line-height: 1.8;
  color: var(--text-primary);
}

.aside {
  padding-top: 8px;
}

.aside-head {
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-subtle);
}

.aside-kicker {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.18em;
  color: var(--accent);
}

.aside-title {
  margin-top: 10px;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.facts {
  margin: 0;
}

.facts > div {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  gap: 16px;
  padding: 15px 0;
  border-bottom: 1px solid var(--border-subtle);
}

dt {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
  padding-top: 3px;
}

dd {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-primary);
}

.contact-block {
  margin-top: 104px;
  padding-top: 40px;
  border-top: 1px solid var(--border-subtle);
}

.contact-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr);
  gap: 64px;
  align-items: end;
  margin-top: 28px;
}

.contact-title {
  font-size: clamp(40px, 5.4vw, 76px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.04em;
}

.contact-title span {
  color: var(--accent);
}

.contact-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-bottom: 4px;
}

.mail {
  width: fit-content;
  font-size: clamp(18px, 1.8vw, 24px);
  font-weight: 500;
  letter-spacing: -0.02em;
  border-bottom: 1px solid var(--border-strong);
  padding-bottom: 5px;
  transition: color 160ms linear, border-color 160ms linear;
}

.mail:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.contact-note {
  font-size: 12px;
  color: var(--text-muted);
}

.contact-links {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--text-secondary);
}

.contact-links a:hover {
  color: var(--accent);
}

@media (max-width: 1023px) {
  .about-hero {
    grid-template-columns: minmax(0, 1fr) 220px;
    gap: 40px;
  }
  .body-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 56px;
  }
  .aside {
    max-width: 560px;
  }
  .contact-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 32px;
    align-items: start;
  }
}

@media (max-width: 639px) {
  .about-hero {
    grid-template-columns: minmax(0, 1fr);
    gap: 32px;
    padding-bottom: 48px;
  }
  .name {
    font-size: clamp(64px, 22vw, 104px);
    gap: 12px;
  }
  .portrait {
    max-width: 200px;
    justify-self: start;
  }
  .body-grid {
    padding-top: 48px;
  }
  .prose {
    font-size: 17px;
  }
  .prose p.lead {
    font-size: 19px;
  }
  .contact-block {
    margin-top: 72px;
  }
}

/* 窄屏保留两层交叉淡化以掩盖循环跳变，只收敛星点动画开销 */
@media (max-width: 899px) {
  .about-sky__video {
    transform: scale(1.02);
  }
  .about-sky__stars--far {
    animation: about-twinkle-a 11s ease-in-out infinite alternate;
  }
  .about-sky__stars--near {
    animation: about-twinkle-b 15s ease-in-out infinite alternate;
  }
  .about-sky__stars--spark {
    animation: none;
    opacity: 0.18;
  }
  .about-sky__veil {
    inset: 4vmax;
  }
}

@media (prefers-reduced-motion: reduce) {
  .about-sky__video,
  .about-sky__stars {
    animation: none !important;
  }
  .about-sky__stars--far { opacity: 0.6; }
  .about-sky__stars--near { opacity: 0.42; }
  .about-sky__stars--spark { opacity: 0.26; }
}
</style>

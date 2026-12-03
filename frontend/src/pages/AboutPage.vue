<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const route = useRoute()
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
</script>

<template>
  <div class="page container about">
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
</template>

<style scoped>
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
  font-size: 0.13em;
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
</style>

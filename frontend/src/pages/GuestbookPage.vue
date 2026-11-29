<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import CommentSection from '../components/CommentSection.vue'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

usePageMeta(t(lang.value, 'guestbook.title'), t(lang.value, 'guestbook.desc'))

const rules = computed(() =>
  lang.value === 'zh'
    ? ['留下昵称与邮箱即可，无需注册。', '邮箱仅用于识别身份，不会公开。', '首次留言需人工审核，通过后会直接显示。']
    : ['A name and an email are enough. No account needed.', 'The email identifies you only. It is never published.', 'First messages are reviewed once, then shown directly.']
)
</script>

<template>
  <div class="page container">
    <header class="page-head">
      <p class="page-kicker"><span class="dot" />GUESTBOOK — SAY HI</p>
      <div class="page-title-row">
        <h1 class="page-title">{{ t(lang, 'guestbook.title') }}</h1>
      </div>
      <p class="page-desc">{{ t(lang, 'guestbook.desc') }}</p>
    </header>

    <div class="layout">
      <aside class="aside">
        <p class="aside-kicker">ETIQUETTE</p>
        <ul class="rules">
          <li v-for="(rule, index) in rules" :key="index">
            <span class="rule-no">{{ String(index + 1).padStart(2, '0') }}</span>
            <p>{{ rule }}</p>
          </li>
        </ul>
        <div class="aside-foot">
          <p>PREFER EMAIL?</p>
          <a href="mailto:2856890602@qq.com">2856890602@qq.com ↗</a>
        </div>
      </aside>

      <div class="main">
        <CommentSection page-key="guestbook" :lang="lang" heading="guestbook.count" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: minmax(0, 0.42fr) minmax(0, 0.58fr);
  gap: 96px;
  padding-top: 56px;
}

.aside {
  position: sticky;
  top: calc(var(--header-h) + 32px);
  align-self: start;
  padding-top: 6px;
}

.aside-kicker {
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.18em;
  color: var(--accent);
}

.rules {
  list-style: none;
  margin: 0;
  padding: 0;
}

.rules li {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  gap: 14px;
  padding: 18px 0;
  border-bottom: 1px solid var(--border-subtle);
}

.rule-no {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  padding-top: 5px;
}

.rules p {
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.aside-foot {
  margin-top: 32px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.aside-foot p {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  color: var(--text-muted);
}

.aside-foot a {
  width: fit-content;
  font-size: 14px;
  border-bottom: 1px solid var(--border-strong);
  padding-bottom: 3px;
  transition: color 160ms linear, border-color 160ms linear;
}

.aside-foot a:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.main {
  min-width: 0;
  max-width: 680px;
}

@media (max-width: 1023px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 48px;
    padding-top: 40px;
  }
  .aside {
    position: static;
  }
  .main {
    max-width: 100%;
  }
}
</style>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import GuestbookBoard from '../components/GuestbookBoard.vue'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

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

    <GuestbookBoard :lang="lang" />

    <footer class="footnotes">
      <ul class="rules-inline">
        <li v-for="(rule, index) in rules" :key="index">
          <span class="rule-no">{{ String(index + 1).padStart(2, '0') }}</span>{{ rule }}
        </li>
      </ul>
      <p class="foot-mail">
        <span>PREFER EMAIL?</span>
        <a href="mailto:2856890602@qq.com">2856890602@qq.com <NavArrow name="up-right" variant="line" /></a>
      </p>
    </footer>
  </div>
</template>

<style scoped>
.footnotes {
  margin-top: 36px;
  padding-top: 22px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px 28px;
}

.rules-inline {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 26px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--text-muted);
}

.rule-no {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  color: var(--accent);
  margin-right: 7px;
}

.foot-mail {
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.12em;
  color: var(--text-muted);
}

.foot-mail a {
  font-size: 13px;
  letter-spacing: 0.02em;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-strong);
  padding-bottom: 2px;
  transition: color 160ms linear, border-color 160ms linear;
}

.foot-mail a:hover {
  color: var(--accent);
  border-color: var(--accent);
}

@media (max-width: 639px) {
  .footnotes {
    margin-top: 28px;
    flex-direction: column;
    gap: 14px;
  }
  .rules-inline {
    flex-direction: column;
    gap: 6px;
  }
}
</style>

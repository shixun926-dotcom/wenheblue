<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import MusicPlayerBar from './components/MusicPlayerBar.vue'
import AuthModal from './components/AuthModal.vue'
import BadgeUnlockModal from './components/BadgeUnlockModal.vue'
import BadgeEggs from './components/BadgeEggs.vue'
import { t } from './lib/i18n'
import { player } from './lib/player'
import { badgeStore } from './lib/badgeStore'
import { auth } from './lib/auth'
import { watch } from 'vue'

const route = useRoute()
const lang = computed(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
const hasPlayer = computed(() => player.active && !route.path.endsWith('/music'))

// 登录态就绪且已登录时加载徽章；登出时清空本地徽章态
watch(
  () => auth.state.ready && auth.isLoggedIn.value,
  (loggedIn) => {
    if (loggedIn) void badgeStore.load()
    else badgeStore.clear()
  },
  { immediate: true }
)
</script>

<template>
  <div
    class="site-backdrop"
    :class="{ 'site-backdrop--about': route.path.includes('/about') }"
    aria-hidden="true"
  >
    <div class="site-backdrop__image" />
    <div class="site-backdrop__scrim" />
  </div>

  <div class="app-shell" :class="{ 'has-player': hasPlayer }">
    <a class="skip-link" href="#main">{{ t(lang, 'a11y.skip') }}</a>
    <SiteHeader />
    <main id="main" tabindex="-1">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
    <!-- 音乐页自带固定播放区，避免两条控制条并存 -->
    <MusicPlayerBar v-if="!route.path.endsWith('/music')" />
    <SiteFooter :lang="lang" />
    <AuthModal />
    <BadgeUnlockModal />
    <BadgeEggs />
  </div>
</template>

<style scoped>
.app-shell {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

main {
  flex: 1;
}

/* 底部播放器约 90px：给页脚留出空间，避免最后一段内容被盖住 */
@media (max-width: 899px) {
  .app-shell.has-player {
    padding-bottom: calc(92px + env(safe-area-inset-bottom));
  }
}
</style>

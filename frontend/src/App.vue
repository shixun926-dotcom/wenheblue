<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import MusicPlayerBar from './components/MusicPlayerBar.vue'
import { t } from './lib/i18n'

const route = useRoute()
const lang = computed(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))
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

  <div class="app-shell">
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
</style>

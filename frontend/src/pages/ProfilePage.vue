<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute } from 'vue-router'
import { auth } from '../lib/auth'
import { authApi } from '../lib/api'
import { t } from '../lib/i18n'
import { usePageMeta } from '../lib/meta'
import type { Lang } from '../lib/types'
import NavArrow from '../components/NavArrow.vue'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

usePageMeta(
  computed(() => t(lang.value, 'profile.title')),
  computed(() => t(lang.value, 'profile.desc'))
)

const loggedIn = computed(() => auth.isLoggedIn.value)
const user = computed(() => auth.state.user)

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const MAX_BYTES = 2 * 1024 * 1024
const fileInput = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
const notice = ref('')
const noticeError = ref(false)

const previewUrl = ref('')
let previewObjectUrl = ''

function initial(name?: string | null): string {
  return (name || '?').trim().slice(0, 1).toUpperCase()
}

function openPicker() {
  fileInput.value?.click()
}

function onPick(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  if (!ALLOWED_TYPES.includes(file.type)) {
    notice.value = t(lang.value, 'profile.avatarType')
    noticeError.value = true
    return
  }
  if (file.size > MAX_BYTES) {
    notice.value = t(lang.value, 'profile.avatarSize')
    noticeError.value = true
    return
  }

  if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl)
  previewObjectUrl = URL.createObjectURL(file)
  previewUrl.value = previewObjectUrl
  notice.value = ''
  void upload(file)
}

async function upload(file: File) {
  uploading.value = true
  notice.value = ''
  try {
    const updated = await authApi.uploadAvatar(file)
    auth.applyUser(updated)
    notice.value = t(lang.value, 'profile.avatarDone')
    noticeError.value = false
  } catch (e) {
    notice.value = (e as Error).message || t(lang.value, 'profile.avatarFailed')
    noticeError.value = true
    previewUrl.value = ''
  } finally {
    uploading.value = false
  }
}

function openLogin() {
  auth.openLogin('login')
}

onBeforeUnmount(() => {
  if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl)
})
</script>

<template>
  <main class="profile-page container">
    <header class="page-head">
      <p class="kicker">MEMBERS — {{ lang === 'zh' ? '个人中心' : 'YOUR SPACE' }}</p>
      <h1>{{ t(lang, 'profile.title') }}</h1>
      <p class="lead">{{ t(lang, 'profile.desc') }}</p>
    </header>

    <section v-if="!loggedIn" class="auth-gate panel">
      <p>{{ t(lang, 'profile.loginRequired') }}</p>
      <button class="primary" type="button" @click="openLogin">{{ t(lang, 'auth.login') }}</button>
    </section>

    <section v-else class="profile-grid">
      <div class="panel avatar-panel">
        <h2>{{ t(lang, 'profile.avatarTitle') }}</h2>
        <div class="avatar-stage">
          <span class="avatar-circle">
            <img v-if="previewUrl || user?.avatarUrl" :src="previewUrl || user?.avatarUrl || ''" :alt="user?.nickname || ''" />
            <span v-else>{{ initial(user?.nickname) }}</span>
          </span>
          <span v-if="uploading" class="avatar-loading">{{ t(lang, 'profile.uploading') }}</span>
        </div>
        <input
          ref="fileInput"
          class="visually-hidden"
          type="file"
          :accept="ALLOWED_TYPES.join(',')"
          @change="onPick"
        />
        <button class="primary" type="button" :disabled="uploading" @click="openPicker">
          {{ t(lang, 'profile.uploadAvatar') }}
        </button>
        <p class="hint">{{ t(lang, 'profile.avatarHint') }}</p>
        <p v-if="notice" class="notice" :class="{ error: noticeError }" role="status">{{ notice }}</p>
      </div>

      <div class="panel info-panel">
        <h2>{{ t(lang, 'profile.infoTitle') }}</h2>
        <dl class="info-list">
          <div>
            <dt>{{ t(lang, 'profile.nickname') }}</dt>
            <dd>{{ user?.nickname }}</dd>
          </div>
          <div>
            <dt>{{ t(lang, 'profile.account') }}</dt>
            <dd>{{ user?.username }}</dd>
          </div>
        </dl>
        <p class="hint">{{ t(lang, 'profile.accountHint') }}</p>
      </div>
    </section>

    <RouterLink class="back-link" :to="lang === 'zh' ? '/' : '/en'">
      <NavArrow name="left" :size="14" />
      {{ t(lang, 'profile.back') }}
    </RouterLink>
  </main>
</template>

<style scoped>
.profile-page {
  padding-top: calc(var(--header-total-h) + 40px);
  padding-bottom: 80px;
  min-height: 70vh;
}

.page-head {
  max-width: 720px;
  margin-bottom: 32px;
}

.kicker {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.12em;
  color: var(--accent);
}

.page-head h1 {
  margin-top: 10px;
  font-size: var(--fs-h2);
  font-weight: 600;
  letter-spacing: -0.02em;
}

.lead {
  margin-top: 10px;
  font-size: var(--fs-sm);
  line-height: 1.7;
  color: var(--text-secondary);
}

.panel {
  padding: 24px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-panel);
  background: var(--glass);
  box-shadow: var(--glass-shadow);
}

.auth-gate {
  max-width: 520px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 18px;
  color: var(--text-secondary);
}

.profile-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.panel h2 {
  font-size: var(--fs-lg);
  font-weight: 600;
  margin-bottom: 20px;
}

.avatar-stage {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 18px;
}

.avatar-circle {
  display: grid;
  place-items: center;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid var(--border-strong);
  background: var(--accent-soft);
  color: var(--accent);
  font-family: var(--font-serif);
  font-size: 40px;
}

.avatar-circle img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-loading {
  font-size: 12px;
  color: var(--text-muted);
}

.primary {
  height: 40px;
  padding: 0 20px;
  border-radius: 999px;
  background: var(--accent);
  color: var(--accent-contrast);
  font-size: 13px;
  font-weight: 500;
  transition: opacity 160ms linear;
}

.primary:hover:not(:disabled) {
  opacity: 0.88;
}

.primary:disabled {
  opacity: 0.6;
  cursor: wait;
}

.hint {
  margin-top: 12px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-muted);
}

.notice {
  margin-top: 12px;
  font-size: 12px;
  color: var(--accent);
}

.notice.error {
  color: var(--accent);
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-list > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-subtle);
}

.info-list dt {
  font-size: 12px;
  color: var(--text-muted);
}

.info-list dd {
  font-size: 14px;
  color: var(--text-primary);
  word-break: break-all;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 32px;
  font-size: 13px;
  color: var(--text-muted);
}

.back-link:hover {
  color: var(--accent);
}

@media (max-width: 719px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
}
</style>

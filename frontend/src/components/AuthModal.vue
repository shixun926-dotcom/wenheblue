<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { auth } from '../lib/auth'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

const form = { username: '', password: '', nickname: '' }
const error = computed(() => auth.state.error)
const mode = computed({
  get: () => auth.state.mode,
  set: (value) => {
    auth.state.mode = value
    auth.state.error = ''
  }
})

function close() {
  auth.closeLogin()
}

function switchMode() {
  mode.value = mode.value === 'login' ? 'register' : 'login'
}

async function submit() {
  const username = form.username.trim()
  if (!/^[A-Za-z0-9_.-]{3,32}$/.test(username)) {
    auth.state.error = t(lang.value, 'auth.usernameInvalid')
    return
  }
  if (form.password.length < 6 || form.password.length > 40) {
    auth.state.error = t(lang.value, 'auth.passwordInvalid')
    return
  }
  // BCrypt 只取前 72 字节，中文/emoji 密码需在提交前拦住
  if (new TextEncoder().encode(form.password).length > 72) {
    auth.state.error = t(lang.value, 'auth.passwordTooLong')
    return
  }
  if (mode.value === 'register') {
    const nickname = form.nickname.trim()
    if (nickname.length < 2 || nickname.length > 20) {
      auth.state.error = t(lang.value, 'auth.nicknameInvalid')
      return
    }
    await auth.register(username, form.password, nickname)
  } else {
    await auth.login(username, form.password)
  }
  form.password = ''
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && auth.state.modalOpen) close()
}

watch(
  () => auth.state.modalOpen,
  async (open) => {
    if (open) {
      auth.state.error = ''
      window.addEventListener('keydown', onKeydown)
      await nextTick()
      document.getElementById('auth-username')?.focus()
    } else {
      window.removeEventListener('keydown', onKeydown)
    }
  }
)

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="auth-fade">
      <div v-if="auth.state.modalOpen" class="auth-mask" @click.self="close">
        <div class="auth-card" role="dialog" aria-modal="true" :aria-label="t(lang, 'auth.title')">
          <button class="auth-close" type="button" :aria-label="t(lang, 'nav.close')" @click="close">✕</button>

          <p class="auth-kicker">MEMBERS — {{ lang === 'zh' ? '登录后继续' : 'SIGN IN TO CONTINUE' }}</p>
          <h2 class="auth-title">{{ t(lang, 'auth.title') }}</h2>
          <p class="auth-desc">{{ t(lang, 'auth.desc') }}</p>

          <div class="tabs" role="tablist">
            <button
              type="button"
              role="tab"
              :aria-selected="mode === 'login'"
              :class="{ active: mode === 'login' }"
              @click="mode = 'login'"
            >
              {{ t(lang, 'auth.login') }}
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="mode === 'register'"
              :class="{ active: mode === 'register' }"
              @click="mode = 'register'"
            >
              {{ t(lang, 'auth.register') }}
            </button>
          </div>

          <form class="auth-form" @submit.prevent="submit">
            <label class="field">
              <span>{{ t(lang, 'auth.username') }}</span>
              <input
                id="auth-username"
                v-model="form.username"
                type="text"
                autocomplete="username"
                maxlength="32"
                :placeholder="t(lang, 'auth.usernameHint')"
              />
            </label>

            <label v-if="mode === 'register'" class="field">
              <span>{{ t(lang, 'auth.nickname') }}</span>
              <input
                v-model="form.nickname"
                type="text"
                maxlength="20"
                :placeholder="t(lang, 'auth.nicknameHint')"
              />
            </label>

            <label class="field">
              <span>{{ t(lang, 'auth.password') }}</span>
              <input
                v-model="form.password"
                type="password"
                :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
                maxlength="40"
                :placeholder="t(lang, 'auth.passwordHint')"
              />
            </label>

            <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

            <button type="submit" class="submit" :disabled="auth.state.submitting">
              {{ auth.state.submitting ? t(lang, 'auth.submitting') : t(lang, mode === 'login' ? 'auth.login' : 'auth.register') }}
            </button>
          </form>

          <button type="button" class="switch" @click="switchMode">
            {{ t(lang, mode === 'login' ? 'auth.switchToRegister' : 'auth.switchToLogin') }}
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.auth-mask {
  position: fixed;
  inset: 0;
  z-index: 300;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(8, 12, 20, 0.68);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.auth-card {
  position: relative;
  width: min(420px, 100%);
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  padding: 32px;
  border: 1px solid var(--border-strong);
  border-radius: 18px;
  background: var(--bg-elevated);
  box-shadow: 0 30px 90px -30px rgba(0, 0, 0, 0.65);
}

.auth-close {
  position: absolute;
  top: 16px;
  right: 18px;
  font-size: 14px;
  color: var(--text-muted);
}

.auth-close:hover {
  color: var(--accent);
}

.auth-kicker {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.12em;
  color: var(--accent);
}

.auth-title {
  margin-top: 10px;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.auth-desc {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.tabs {
  display: flex;
  gap: 6px;
  margin-top: 22px;
  padding: 4px;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  background: var(--bg-subtle);
}

.tabs button {
  flex: 1;
  padding: 8px 12px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--text-secondary);
  transition: color 160ms linear, background-color 160ms linear;
}

.tabs button.active {
  color: var(--accent-contrast);
  background: var(--accent);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 22px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 12px;
  color: var(--text-secondary);
}

.field input {
  width: 100%;
  height: 42px;
  padding: 0 13px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-btn);
  background: var(--bg-subtle);
  color: var(--text-primary);
  font-size: 14px;
  outline: none;
  transition: border-color 160ms linear;
}

.field input:focus {
  border-color: var(--accent);
}

.auth-error {
  font-size: 12px;
  color: var(--accent);
}

.submit {
  height: 44px;
  margin-top: 4px;
  border-radius: 999px;
  background: var(--accent);
  color: var(--accent-contrast);
  font-size: 14px;
  font-weight: 500;
  transition: opacity 160ms linear;
}

.submit:hover {
  opacity: 0.88;
}

.submit:disabled {
  opacity: 0.6;
  cursor: wait;
}

.switch {
  display: block;
  margin: 18px auto 0;
  font-size: 12px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
}

.switch:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.auth-fade-enter-active,
.auth-fade-leave-active {
  transition: opacity 180ms linear;
}

.auth-fade-enter-from,
.auth-fade-leave-to {
  opacity: 0;
}
</style>

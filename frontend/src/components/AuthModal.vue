<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { auth } from '../lib/auth'
import { authApi, type CaptchaChallenge } from '../lib/api'
import { t } from '../lib/i18n'
import type { Lang } from '../lib/types'

const route = useRoute()
const lang = computed<Lang>(() => ((route.params.lang as string) === 'en' ? 'en' : 'zh'))

const form = reactive({ account: '', password: '', nickname: '', code: '', newPassword: '' })
const error = computed(() => auth.state.error)
const mode = computed({
  get: () => auth.state.mode,
  set: (value) => {
    auth.state.mode = value
    auth.state.error = ''
    accountMissing.value = false
    successNotice.value = ''
    resetCaptcha()
  }
})

/** 登录时探测到账号未注册，给出"跳转注册"提示（不自动跳，交由用户决定） */
const accountMissing = ref(false)
/** 操作成功提示（重置密码等） */
const successNotice = ref('')

/** 忘记密码：账号已注册时切换到重置模式并预填账号 */
function goForgot() {
  accountMissing.value = false
  mode.value = 'forgot'
}

// 验证码倒计时
const cooldown = ref(0)
let cooldownTimer: ReturnType<typeof setInterval> | undefined
const sendingCode = ref(false)

// 滑动验证
const captcha = ref<CaptchaChallenge | null>(null)
const captchaOpen = ref(false)
const captchaVerified = ref(false)
const dragX = ref(0)
const dragging = ref(false)
const trackWidth = 260
const knobWidth = 44

function isPhoneOrEmail(value: string): boolean {
  const v = value.trim()
  if (/^1[3-9]\d{9}$/.test(v)) return true
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(v)
}

async function resetCaptcha() {
  captcha.value = null
  captchaOpen.value = false
  captchaVerified.value = false
  dragX.value = 0
}

async function loadCaptcha() {
  captchaVerified.value = false
  dragX.value = 0
  try {
    captcha.value = await authApi.captcha()
    captchaOpen.value = true
  } catch (e) {
    auth.state.error = (e as Error).message
  }
}

async function sendCode() {
  const account = form.account.trim()
  if (!isPhoneOrEmail(account)) {
    auth.state.error = t(lang.value, 'auth.usernameInvalid')
    return
  }
  sendingCode.value = true
  auth.state.error = ''
  try {
    await authApi.sendCode(account)
    cooldown.value = 60
    cooldownTimer = setInterval(() => {
      cooldown.value -= 1
      if (cooldown.value <= 0 && cooldownTimer) clearInterval(cooldownTimer)
    }, 1000)
  } catch (e) {
    auth.state.error = (e as Error).message
  } finally {
    sendingCode.value = false
  }
}

// 滑动验证交互
function onDragStart(e: MouseEvent | TouchEvent) {
  if (!captchaOpen.value || captchaVerified.value) return
  dragging.value = true
  moveKnob(e)
}
function onDragMove(e: MouseEvent | TouchEvent) {
  if (!dragging.value) return
  moveKnob(e)
}
function onDragEnd() {
  if (!dragging.value) return
  dragging.value = false
  if (captcha.value && Math.abs(dragX.value - captcha.value.targetX) <= 5) {
    captchaVerified.value = true
    captchaOpen.value = false
  } else {
    auth.state.error = t(lang.value, 'auth.captchaFail')
    dragX.value = 0
  }
}

function clientXOf(e: MouseEvent | TouchEvent): number {
  return e instanceof TouchEvent ? e.touches[0].clientX : e.clientX
}

function moveKnob(e: MouseEvent | TouchEvent) {
  const track = document.getElementById('captcha-track')
  if (!track) return
  const rect = track.getBoundingClientRect()
  let x = clientXOf(e) - rect.left - knobWidth / 2
  x = Math.max(0, Math.min(trackWidth - knobWidth, x))
  dragX.value = x
}

function close() {
  auth.closeLogin()
}

function switchMode() {
  mode.value = mode.value === 'login' ? 'register' : 'login'
}

async function submit() {
  const account = form.account.trim()
  if (!isPhoneOrEmail(account)) {
    auth.state.error = t(lang.value, 'auth.usernameInvalid')
    return
  }

  // 忘记密码：验证码 + 新密码重置
  if (mode.value === 'forgot') {
    if (!/^\d{6}$/.test(form.code)) {
      auth.state.error = t(lang.value, 'auth.codeInvalid')
      return
    }
    const pwdError = validatePassword(form.newPassword)
    if (pwdError) {
      auth.state.error = pwdError
      return
    }
    const ok = await auth.resetPassword(account, form.code, form.newPassword)
    if (ok) {
      form.password = ''
      form.code = ''
      form.newPassword = ''
      mode.value = 'login'
      successNotice.value = t(lang.value, 'auth.resetDone')
    }
    return
  }

  if (form.password.length < 6 || form.password.length > 40) {
    auth.state.error = t(lang.value, 'auth.passwordInvalid')
    return
  }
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
    if (!/^\d{6}$/.test(form.code)) {
      auth.state.error = t(lang.value, 'auth.codeInvalid')
      return
    }
    if (!captchaVerified.value || !captcha.value) {
      auth.state.error = t(lang.value, 'auth.captchaFail')
      return
    }
    await auth.register(account, form.password, nickname, form.code, captcha.value.token, dragX.value)
  } else {
    // 登录前先探测账号：未注册则提示跳转，不发密码给后端
    accountMissing.value = false
    successNotice.value = ''
    try {
      const { exists } = await authApi.checkAccount(account)
      if (!exists) {
        accountMissing.value = true
        auth.state.error = ''
        return
      }
    } catch {
      // 探测失败（网络/限流）不阻断登录，交由后端正常校验
    }
    await auth.login(account, form.password)
  }
  form.password = ''
  form.code = ''
}

function validatePassword(pwd: string): string {
  if (pwd.length < 6 || pwd.length > 40) return t(lang.value, 'auth.passwordInvalid')
  if (new TextEncoder().encode(pwd).length > 72) return t(lang.value, 'auth.passwordTooLong')
  return ''
}

/** 未注册提示里的"去注册"按钮 */
function jumpToRegister() {
  mode.value = 'register'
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
      document.getElementById('auth-account')?.focus()
    } else {
      window.removeEventListener('keydown', onKeydown)
      resetCaptcha()
    }
  }
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (cooldownTimer) clearInterval(cooldownTimer)
})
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

          <div v-if="mode !== 'forgot'" class="tabs" role="tablist">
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
                id="auth-account"
                v-model="form.account"
                type="text"
                :autocomplete="mode === 'login' ? 'username' : 'off'"
                maxlength="64"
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

            <label v-if="mode !== 'forgot'" class="field">
              <span>{{ t(lang, 'auth.password') }}</span>
              <input
                v-model="form.password"
                type="password"
                :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
                maxlength="40"
                :placeholder="t(lang, 'auth.passwordHint')"
              />
            </label>

            <!-- 登录模式：忘记密码入口 -->
            <button
              v-if="mode === 'login'"
              type="button"
              class="forgot-link"
              @click="goForgot"
            >
              {{ t(lang, 'auth.forgotTitle') }}
            </button>

            <!-- 未注册提示 -->
            <div v-if="accountMissing" class="auth-notice" role="status">
              <p>{{ t(lang, 'auth.accountMissing') }}</p>
              <button type="button" @click="jumpToRegister">{{ t(lang, 'auth.goRegister') }}</button>
            </div>

            <!-- 忘记密码：新密码 + 验证码 -->
            <template v-if="mode === 'forgot'">
              <label class="field">
                <span>{{ t(lang, 'auth.newPassword') }}</span>
                <input
                  v-model="form.newPassword"
                  type="password"
                  autocomplete="new-password"
                  maxlength="40"
                  :placeholder="t(lang, 'auth.passwordHint')"
                />
              </label>
              <div class="field">
                <span>{{ t(lang, 'auth.code') }}</span>
                <div class="code-row">
                  <input
                    v-model="form.code"
                    type="text"
                    inputmode="numeric"
                    maxlength="6"
                    autocomplete="one-time-code"
                    :placeholder="t(lang, 'auth.codeHint')"
                  />
                  <button type="button" class="code-btn" :disabled="cooldown > 0 || sendingCode" @click="sendCode">
                    {{ sendingCode ? t(lang, 'auth.submitting') : cooldown > 0 ? `${cooldown}s` : t(lang, 'auth.getCode') }}
                  </button>
                </div>
              </div>
            </template>

            <template v-if="mode === 'register'">
              <div class="field">
                <span>{{ t(lang, 'auth.code') }}</span>
                <div class="code-row">
                  <input
                    v-model="form.code"
                    type="text"
                    inputmode="numeric"
                    maxlength="6"
                    autocomplete="one-time-code"
                    :placeholder="t(lang, 'auth.codeHint')"
                  />
                  <button
                    type="button"
                    class="code-btn"
                    :disabled="cooldown > 0 || sendingCode"
                    @click="sendCode"
                  >
                    {{ sendingCode ? t(lang, 'auth.submitting') : cooldown > 0 ? `${cooldown}s` : cooldown === 0 && form.code ? t(lang, 'auth.resend') : t(lang, 'auth.getCode') }}
                  </button>
                </div>
              </div>

              <div class="field">
                <span>{{ t(lang, 'auth.captchaTitle') }}</span>
                <div v-if="!captchaOpen" class="captcha-box" @click="loadCaptcha">
                  <span v-if="captchaVerified" class="captcha-ok">✓ {{ t(lang, 'auth.captchaTitle') }}</span>
                  <span v-else class="captcha-placeholder">▸ {{ t(lang, 'auth.captchaDrag') }}</span>
                </div>
                <div v-else id="captcha-track" class="captcha-track" @mousedown="onDragStart" @mousemove="onDragMove" @mouseup="onDragEnd" @mouseleave="onDragEnd" @touchstart.prevent="onDragStart" @touchmove.prevent="onDragMove" @touchend="onDragEnd">
                  <div class="captcha-target" :style="{ left: (captcha?.targetX ?? 0) + 'px' }" />
                  <div class="captcha-knob" :style="{ transform: `translateX(${dragX}px)` }" />
                </div>
              </div>
            </template>

            <p v-if="successNotice" class="auth-success" role="status">{{ successNotice }}</p>
            <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

            <button type="submit" class="submit" :disabled="auth.state.submitting">
              {{ auth.state.submitting ? t(lang, 'auth.submitting') : t(lang, mode === 'login' ? 'auth.login' : mode === 'register' ? 'auth.register' : 'auth.resetPassword') }}
            </button>
          </form>

          <button v-if="mode !== 'forgot'" type="button" class="switch" @click="switchMode">
            {{ t(lang, mode === 'login' ? 'auth.switchToRegister' : 'auth.switchToLogin') }}
          </button>
          <button v-else type="button" class="switch" @click="mode = 'login'">
            {{ t(lang, 'auth.switchToLogin') }}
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

.code-row {
  display: flex;
  gap: 8px;
}

.code-row input {
  flex: 1;
}

.code-btn {
  flex-shrink: 0;
  min-width: 96px;
  height: 42px;
  padding: 0 12px;
  border: 1px solid var(--accent);
  border-radius: var(--radius-btn);
  color: var(--accent);
  font-size: 13px;
  white-space: nowrap;
  transition: color 160ms linear, background-color 160ms linear;
}

.code-btn:hover:not(:disabled) {
  color: var(--accent-contrast);
  background: var(--accent);
}

.code-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.captcha-box {
  display: flex;
  align-items: center;
  height: 42px;
  padding: 0 13px;
  border: 1px dashed var(--border-subtle);
  border-radius: var(--radius-btn);
  background: var(--bg-subtle);
  cursor: pointer;
  user-select: none;
}

.captcha-placeholder {
  color: var(--text-muted);
  font-size: 13px;
}

.captcha-ok {
  color: var(--accent);
  font-size: 13px;
}

.captcha-track {
  position: relative;
  height: 42px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-btn);
  background: var(--bg-subtle);
  overflow: hidden;
  cursor: pointer;
  user-select: none;
  touch-action: none;
}

.captcha-target {
  position: absolute;
  top: 6px;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  background: var(--accent-soft);
  border: 1px solid var(--accent);
}

.captcha-knob {
  position: absolute;
  top: 0;
  left: 0;
  width: 44px;
  height: 42px;
  border-radius: var(--radius-btn);
  background: var(--accent);
  color: var(--accent-contrast);
  display: grid;
  place-items: center;
  font-size: 16px;
  transition: none;
}

.forgot-link {
  align-self: flex-end;
  font-size: 12px;
  color: var(--text-muted);
  border-bottom: 1px solid transparent;
  transition: color 160ms linear, border-color 160ms linear;
}

.forgot-link:hover {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.auth-notice {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
  padding: 12px 14px;
  border: 1px solid var(--accent-soft);
  border-radius: var(--radius-btn);
  background: var(--accent-soft);
}

.auth-notice p {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-primary);
}

.auth-notice button {
  font-size: 12px;
  color: var(--accent);
  border-bottom: 1px solid currentColor;
}

.auth-notice button:hover {
  opacity: 0.8;
}

.auth-error {
  font-size: 12px;
  color: var(--accent);
}

.auth-success {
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

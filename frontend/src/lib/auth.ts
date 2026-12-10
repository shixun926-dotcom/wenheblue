import { computed, reactive } from 'vue'
import {
  AuthRequiredError,
  authApi,
  setTokenProvider,
  setUnauthorizedHandler,
  type AuthResult,
  type AuthUser
} from './api'

const TOKEN_KEY = 'wenhe_site_token'

export type AuthMode = 'login' | 'register' | 'forgot'

const state = reactive({
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: null as AuthUser | null,
  ready: false,
  modalOpen: false,
  mode: 'login' as AuthMode,
  error: '',
  submitting: false
})

setTokenProvider(() => state.token || null)
setUnauthorizedHandler(() => {
  clearLocal()
  openLogin()
})

/** ready 参与判断：首屏会话未校验完时一律按未登录处理，避免过期 token 放行操作 */
const isLoggedIn = computed(() => state.ready && !!state.user && !!state.token)

function clearLocal() {
  state.token = ''
  state.user = null
  localStorage.removeItem(TOKEN_KEY)
}

function apply(result: AuthResult) {
  state.token = result.token
  state.user = result.user
  state.error = ''
  localStorage.setItem(TOKEN_KEY, result.token)
}

/** 应用启动时校验本地会话；过期则静默清理，不打扰访客 */
async function init(): Promise<void> {
  if (!state.token) {
    state.ready = true
    return
  }
  try {
    state.user = await authApi.me()
  } catch (e) {
    // 只有 401 才说明凭证失效；网络抖动/服务暂不可用不应把用户登出
    if (e instanceof AuthRequiredError) clearLocal()
  } finally {
    state.ready = true
  }
}

/** 多标签页同步：一个标签登录/登出后，其余标签跟着更新本地态 */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== TOKEN_KEY || event.newValue === event.oldValue) return
    const next = event.newValue || ''
    if (!next) {
      clearLocal()
      return
    }
    state.token = next
    state.user = null
    state.ready = false
    void init()
  })
}

async function login(account: string, password: string): Promise<boolean> {
  state.submitting = true
  state.error = ''
  try {
    apply(await authApi.login(account, password))
    state.modalOpen = false
    return true
  } catch (e) {
    state.error = (e as Error).message
    return false
  } finally {
    state.submitting = false
  }
}

async function register(
  account: string,
  password: string,
  nickname: string,
  code: string,
  captchaToken: string,
  captchaX: number
): Promise<boolean> {
  state.submitting = true
  state.error = ''
  try {
    apply(await authApi.register(account, password, nickname, code, captchaToken, captchaX))
    state.modalOpen = false
    return true
  } catch (e) {
    state.error = (e as Error).message
    return false
  } finally {
    state.submitting = false
  }
}

/**
 * 退出登录：先同步清掉本地态让界面立即响应，再把服务端失效请求异步发出。
 * 之前的实现先 await 后端再清本地，fetch 无超时时会让按钮"看似无响应"。
 */
function logout(): void {
  if (state.token) {
    // 先同步发起请求（此刻 tokenProvider 仍能读到 token），不等待其完成
    void authApi.logout().catch(() => {})
  }
  clearLocal()
}

/** 登出全部设备：本地立即退出，服务端异步删除该用户所有会话。 */
function logoutAll(): void {
  if (state.token) {
    void authApi.logoutAll().catch(() => {})
  }
  clearLocal()
}

/** 忘记密码：验证码重置。成功后不自动登录，引导回登录页。 */
async function resetPassword(account: string, code: string, newPassword: string): Promise<boolean> {
  state.submitting = true
  state.error = ''
  try {
    await authApi.resetPassword(account, code, newPassword)
    state.error = ''
    return true
  } catch (e) {
    state.error = (e as Error).message
    return false
  } finally {
    state.submitting = false
  }
}

/** 更新当前用户资料（头像上传成功后回写） */
function applyUser(user: import('./api').AuthUser) {
  state.user = user
}

function openLogin(mode: AuthMode = 'login') {
  state.mode = mode
  state.error = ''
  state.modalOpen = true
}

function closeLogin() {
  state.modalOpen = false
  state.error = ''
}

/** 需要登录的动作统一入口：已登录直接放行，否则弹出登录框 */
function requireLogin(): boolean {
  if (isLoggedIn.value) return true
  openLogin()
  return false
}

export const auth = {
  state,
  isLoggedIn,
  init,
  login,
  register,
  resetPassword,
  applyUser,
  logout,
  logoutAll,
  openLogin,
  closeLogin,
  requireLogin
}

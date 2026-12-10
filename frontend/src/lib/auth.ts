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

export type AuthMode = 'login' | 'register'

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

async function logout(): Promise<void> {
  try {
    if (state.token) await authApi.logout()
  } catch {
    // 网络异常也要清掉本地态，避免界面卡在已登录
  } finally {
    clearLocal()
  }
}

/** 登出全部设备：服务端删除该用户所有会话，本地同步清理 */
async function logoutAll(): Promise<void> {
  try {
    if (state.token) await authApi.logoutAll()
  } catch {
    // 同上，网络异常也不阻塞本地退出
  } finally {
    clearLocal()
  }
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
  logout,
  logoutAll,
  openLogin,
  closeLogin,
  requireLogin
}

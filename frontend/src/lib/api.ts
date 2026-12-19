import type { Comment, Lang } from './types'

interface ApiResult<T> {
  code: number
  message: string
  data: T
}

/**
 * 后端未接入：当前环境没有任何服务在处理 /api（典型是静态预览托管）。
 * 判定依据是 HTTP 404 —— 真实后端对 /api/comments 只会返回 200 / 400 / 401 / 500，
 * 这与「后端临时不可用」（5xx、代理报错、响应不是 JSON）是两回事，不应混为一谈。
 */
export class BackendUnavailableError extends Error {
  readonly code = 'backend_unavailable' as const

  constructor() {
    super('留言服务未接入')
    this.name = 'BackendUnavailableError'
  }
}

/** 服务端返回 401：需要登录后重试。由弹窗层接管。 */
export class AuthRequiredError extends Error {
  readonly code = 'auth_required' as const

  constructor(message = '请先登录') {
    super(message)
    this.name = 'AuthRequiredError'
  }
}

let tokenProvider: () => string | null = () => null
let unauthorizedHandler: (() => void) | null = null

/** 由 auth store 注入，避免 api 层与 store 形成循环依赖 */
export function setTokenProvider(provider: () => string | null): void {
  tokenProvider = provider
}

/** 登录态失效时的统一回调：清掉本地凭证并弹出登录框 */
export function setUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler
}

interface RequestOptions {
  /** 身份刷新等内部探测不触发登录弹窗 */
  suppressAuthError?: boolean
  /** 覆盖默认超时；上传大文件可适当放宽 */
  timeoutMs?: number
}

/** 默认请求超时：网络挂起时也能走到 catch，避免界面永久等待。 */
const DEFAULT_TIMEOUT_MS = 12_000

export async function request<T>(url: string, init?: RequestInit, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(init?.headers)
  if (!(init?.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  const token = tokenProvider()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const timeout = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const res = await fetch(url, { ...init, headers, signal: AbortSignal.timeout(timeout) })
  if (res.status === 404) throw new BackendUnavailableError()

  let body: ApiResult<T> | null = null
  try {
    body = (await res.json()) as ApiResult<T>
  } catch {
    throw new Error('服务暂时不可用')
  }
  if (!res.ok || body.code !== 0) {
    if (res.status === 401 || body.code === 4010) {
      // suppressAuthError 只抑制弹窗，不改变异常类型，调用方仍需区分 401 与网络错误
      if (!options.suppressAuthError) unauthorizedHandler?.()
      throw new AuthRequiredError(body.message)
    }
    throw new Error(body.message || '请求失败')
  }
  return body.data
}

// ---------- 账号 ----------

export interface AuthUser {
  pid: string
  username: string
  nickname: string
  avatarUrl?: string | null
}

export interface AuthResult {
  token: string
  user: AuthUser
}

export interface CaptchaChallenge {
  token: string
  targetX: number
}

export const authApi = {
  me: () => request<AuthUser>('/api/auth/me', { method: 'GET' }, { suppressAuthError: true }),
  captcha: () => request<CaptchaChallenge>('/api/auth/captcha', { method: 'GET' }),
  sendCode: (account: string) =>
    request<null>('/api/auth/send-code', {
      method: 'POST',
      body: JSON.stringify({ account })
    }),
  login: (account: string, password: string) =>
    request<AuthResult>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ account, password })
    }),
  register: (account: string, password: string, nickname: string, code: string, captchaToken: string, captchaX: number) =>
    request<AuthResult>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ account, password, nickname, code, captchaToken, captchaX })
    }),
  /** 探测账号是否已注册。401 不应触发登录弹窗。 */
  checkAccount: (account: string) =>
    request<{ exists: boolean }>(`/api/auth/check?account=${encodeURIComponent(account)}`,
      { method: 'GET' }, { suppressAuthError: true }),
  resetPassword: (account: string, code: string, newPassword: string) =>
    request<null>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ account, code, newPassword })
    }),
  /** 上传头像：先取回最新用户资料，前端据此更新头像。 */
  uploadAvatar: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<AuthUser>('/api/auth/avatar', { method: 'POST', body: form }, { timeoutMs: 30_000 })
  },
  logout: () => request<null>('/api/auth/logout', { method: 'POST' }),
  logoutAll: () => request<null>('/api/auth/logout-all', { method: 'POST' })
}

// ---------- 评论 ----------

export async function fetchComments(pageKey: string, lang: Lang, size = 20): Promise<Comment[]> {
  return request<Comment[]>(
    `/api/comments?pageKey=${encodeURIComponent(pageKey)}&lang=${lang}&size=${size}`,
    { method: 'GET' }
  )
}

export interface CommentPayload {
  pageKey: string
  nickname: string
  email: string
  content: string
  website?: string
  parentId?: number
  lang: Lang
  imageUrl?: string
  honey?: string
  elapsedMs?: number
}

export interface CommentResponse {
  /** dropped：命中反爬规则被静默丢弃，未入库，comment 为空 */
  dropped: boolean
  comment?: Comment
}

/** member=true 走文章评论（需登录）；默认匿名留言板入口。 */
export async function postComment(payload: CommentPayload, options: { member?: boolean } = {}): Promise<CommentResponse> {
  return request<CommentResponse>(options.member ? '/api/comments/member' : '/api/comments', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
}

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch('/api/upload/image', { method: 'POST', body: form })
  if (res.status === 404) throw new BackendUnavailableError()
  let body: ApiResult<{ url: string }> | null = null
  try {
    body = (await res.json()) as ApiResult<{ url: string }>
  } catch {
    throw new Error('服务暂时不可用')
  }
  if (!res.ok || body.code !== 0) {
    throw new Error(body.message || '图片上传失败')
  }
  return body.data.url
}

// ---------- 点赞 ----------

export interface LikeSummary {
  count: number
  liked: boolean
}

export const likeApi = {
  summary: (pageKey: string) =>
    request<LikeSummary>(`/api/likes/summary?pageKey=${encodeURIComponent(pageKey)}`, { method: 'GET' }),
  toggle: (pageKey: string) =>
    request<LikeSummary>('/api/likes/toggle', {
      method: 'POST',
      body: JSON.stringify({ pageKey })
    })
}

// ---------- 徽章 ----------

export interface EarnedBadge {
  id: number
  earnedAt: string
  equipped: boolean
  displayOrder: number
}

interface BadgeDisplayItem {
  badgeId: number
  equipped: boolean
}

export const badgeApi = {
  /** 已获得的徽章（含佩戴状态与展示顺序） */
  mine: () => request<EarnedBadge[]>('/api/badges/mine', { method: 'GET' }),
  /** 登录同步：补算按时间达成的徽章，返回本次新获得项 */
  sync: () => request<EarnedBadge[]>('/api/badges/sync', { method: 'POST', body: JSON.stringify({}) }),
  /** 行为埋点：返回本次新获得的徽章。埋点是浏览行为，未登录访客不该被弹登录框 */
  record: (eventKey: string, refValue?: string) =>
    request<EarnedBadge[]>(
      '/api/badges/event',
      {
        method: 'POST',
        body: JSON.stringify({ eventKey, refValue: refValue ?? null })
      },
      { suppressAuthError: true }
    ),
  /** 保存个人页展示偏好 */
  saveDisplay: (items: BadgeDisplayItem[]) =>
    request<null>('/api/badges/display', { method: 'POST', body: JSON.stringify(items) })
}

// ---------- 下载 ----------

export interface DownloadTicket {
  ticket: string
  expiresIn: number
}

export const downloadApi = {
  ticket: (slug: string) =>
    request<DownloadTicket>(`/api/downloads/${encodeURIComponent(slug)}/ticket`, {
      method: 'POST',
      body: JSON.stringify({})
    })
}

// ---------- 音乐收听 ----------

export interface ListenSummary {
  /** 当前账号全部曲目的累计听取次数 */
  total: number
  /** 指定曲目在该账号下的次数（未传 slug 时为 0） */
  track: number
}

export const musicApi = {
  listens: (slug?: string) =>
    request<ListenSummary>(
      `/api/music/listens${slug ? `?slug=${encodeURIComponent(slug)}` : ''}`,
      { method: 'GET' },
      { suppressAuthError: true }
    ),
  /** 每次开始播放记一次，返回最新累计 */
  listen: (slug: string) =>
    request<ListenSummary>(
      '/api/music/listen',
      { method: 'POST', body: JSON.stringify({ slug }) },
      { suppressAuthError: true }
    )
}

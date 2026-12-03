import type { Comment, Lang } from './types'

interface ApiResult<T> {
  code: number
  message: string
  data: T
}

/**
 * 后端未接入：当前环境没有任何服务在处理 /api（典型是静态预览托管）。
 * 判定依据是 HTTP 404 —— 真实后端对 /api/comments 只会返回 200 / 400 / 500，
 * 这与「后端临时不可用」（5xx、代理报错、响应不是 JSON）是两回事，不应混为一谈。
 */
export class BackendUnavailableError extends Error {
  readonly code = 'backend_unavailable' as const

  constructor() {
    super('留言服务未接入')
    this.name = 'BackendUnavailableError'
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init
  })
  if (res.status === 404) throw new BackendUnavailableError()
  let body: ApiResult<T> | null = null
  try {
    body = (await res.json()) as ApiResult<T>
  } catch {
    throw new Error('服务暂时不可用')
  }
  if (!res.ok || body.code !== 0) {
    throw new Error(body.message || '请求失败')
  }
  return body.data
}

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
  status: 'approved' | 'dropped'
  comment?: Comment
}

export async function postComment(payload: CommentPayload): Promise<CommentResponse> {
  return request<CommentResponse>('/api/comments', {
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

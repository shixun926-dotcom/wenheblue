import type { Comment, Lang } from './types'

interface ApiResult<T> {
  code: number
  message: string
  data: T
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init
  })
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

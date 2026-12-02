import type { Comment, Lang } from './types'

/** 连接状态，供调用方做提示或诊断 */
export type CommentSocketStatus = 'connecting' | 'open' | 'reconnecting' | 'closed'

/** 服务端下发的消息；客户端事件单独由调用方处理，不混入此联合类型 */
export type CommentSocketEvent =
  | { type: 'connected'; heartbeatIntervalMs: number; serverTime: string }
  | { type: 'subscribed'; pageKey: string; lang: Lang; requestId?: string }
  | { type: 'unsubscribed'; key: string; requestId?: string }
  | { type: 'ping'; ts: number }
  | { type: 'pong'; ts?: number; requestId?: string }
  | { type: 'comment_added'; seq: number; comment: Comment }
  | { type: 'comment_removed'; seq: number; id: number; pageKey: string; lang: Lang }
  | { type: 'error'; code: number; message: string; requestId?: string }

export interface CommentSocketError {
  code?: number
  message: string
  requestId?: string
}

export interface CommentSocketOptions {
  pageKey: string
  lang: Lang
  onEvent: (event: CommentSocketEvent) => void
  onStatus?: (status: CommentSocketStatus, detail?: { attempt: number }) => void
  onError?: (error: CommentSocketError) => void
}

const LOG_PREFIX = '[comments/ws]'

/**
 * 留言实时通道客户端。
 *
 * 职责边界：只负责连接、订阅、心跳、重连和消息分发；
 * 列表合并、乐观更新回滚由各业务组件自行处理，避免客户端耦合 UI 状态。
 */
export class CommentSocket {
  private ws: WebSocket | undefined
  private reconnectTimer: number | undefined
  private watchdogTimer: number | undefined
  private retries = 0
  private stopped = false
  private everOpened = false
  private lastMessageAt = Date.now()
  private heartbeatIntervalMs = 30_000
  private requestSeq = 0

  constructor(private readonly options: CommentSocketOptions) {}

  connect(): void {
    if (this.stopped) return
    this.clearTimers()
    this.options.onStatus?.(this.ws ? 'reconnecting' : 'connecting', { attempt: this.retries })

    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
    const ws = new WebSocket(`${protocol}//${location.host}/ws/comments`)
    this.ws = ws

    ws.onopen = () => {
      this.retries = 0
      this.lastMessageAt = Date.now()
      this.options.onStatus?.('open', { attempt: 0 })
      this.send({
        type: 'subscribe',
        pageKey: this.options.pageKey,
        lang: this.options.lang,
        requestId: this.nextRequestId('sub')
      })
    }

    ws.onmessage = (event) => this.handleMessage(event)

    ws.onerror = () => {
      // 浏览器随后会触发 onclose，重连统一在 onclose 中处理，避免建两条连接
      const error: CommentSocketError = { message: '连接发生网络错误' }
      console.warn(LOG_PREFIX, error.message)
      this.options.onError?.(error)
    }

    ws.onclose = (event) => {
      if (this.ws !== ws) return
      this.ws = undefined
      this.clearTimers()
      this.options.onStatus?.('closed', { attempt: this.retries })
      if (this.stopped) return

      // 1008 / 4403 属于服务端拒绝，退避也无法恢复，停止重连
      if (event.code === 1008 || event.code === 4403) return
      const delay = Math.min(30_000, 1_000 * 2 ** this.retries) + Math.random() * 500
      this.retries += 1
      this.reconnectTimer = window.setTimeout(() => this.connect(), delay)
    }

    this.startWatchdog()
  }

  /** 主动关闭，不再重连；组件卸载时必须调用 */
  destroy(): void {
    this.stopped = true
    this.clearTimers()
    const ws = this.ws
    this.ws = undefined
    if (!ws) return
    ws.onclose = null
    ws.onerror = null
    ws.onmessage = null
    if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
      ws.close(1000, 'client destroy')
    }
    this.options.onStatus?.('closed', { attempt: 0 })
  }

  private handleMessage(raw: MessageEvent<string>): void {
    let event: CommentSocketEvent
    try {
      event = JSON.parse(raw.data) as CommentSocketEvent
    } catch {
      const error: CommentSocketError = { message: '收到无法解析的消息' }
      console.warn(LOG_PREFIX, error.message)
      this.options.onError?.(error)
      return
    }

    this.lastMessageAt = Date.now()
    if (event.type === 'connected') {
      this.everOpened = true
      if (event.heartbeatIntervalMs > 0) this.heartbeatIntervalMs = event.heartbeatIntervalMs
      this.startWatchdog()
    }
    if (event.type === 'ping') {
      this.send({ type: 'pong', ts: event.ts })
      return
    }
    if (event.type === 'error') {
      console.warn(LOG_PREFIX, `服务端错误 ${event.code}`, event.message, event.requestId ?? '')
      this.options.onError?.({ code: event.code, message: event.message, requestId: event.requestId })
    }
    this.options.onEvent(event)
  }

  private startWatchdog(): void {
    if (this.watchdogTimer !== undefined) window.clearInterval(this.watchdogTimer)
    const period = Math.min(10_000, Math.max(1_000, this.heartbeatIntervalMs / 3))
    const timeout = this.heartbeatIntervalMs * 2 + 5_000
    this.watchdogTimer = window.setInterval(() => {
      const ws = this.ws
      if (!ws || ws.readyState !== WebSocket.OPEN) return
      if (Date.now() - this.lastMessageAt <= timeout) return
      console.warn(LOG_PREFIX, '心跳超时，主动断开以触发重连')
      ws.close(4001, 'heartbeat timeout')
    }, period)
  }

  private send(payload: Record<string, unknown>): void {
    const ws = this.ws
    if (!ws || ws.readyState !== WebSocket.OPEN) return
    try {
      ws.send(JSON.stringify(payload))
    } catch (error) {
      console.warn(LOG_PREFIX, '消息发送失败', error)
      this.options.onError?.({ message: '消息发送失败' })
    }
  }

  private nextRequestId(prefix: string): string {
    this.requestSeq += 1
    return `${prefix}-${this.requestSeq}-${Date.now().toString(36)}`
  }

  private clearTimers(): void {
    if (this.reconnectTimer !== undefined) {
      window.clearTimeout(this.reconnectTimer)
      this.reconnectTimer = undefined
    }
    if (this.watchdogTimer !== undefined) {
      window.clearInterval(this.watchdogTimer)
      this.watchdogTimer = undefined
    }
  }

  /** 首次连接成功后再次进入 open，说明发生过断线，调用方可据此补齐缺口 */
  get reconnected(): boolean {
    return this.everOpened
  }
}

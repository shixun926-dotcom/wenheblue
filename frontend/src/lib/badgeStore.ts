import { reactive } from 'vue'
import { badgeApi, type EarnedBadge } from './api'

/**
 * 徽章全局状态：已获得列表 + 解锁弹窗队列。
 *
 * 所有埋点都是"尽力而为"：失败静默吞掉，绝不影响主流程（阅读、评论、点赞等）。
 * 弹窗队列按顺序消费，避免多个成就同时达成时弹窗叠加。
 */
const state = reactive({
  earned: [] as EarnedBadge[],
  loaded: false,
  queue: [] as number[],
  current: null as number | null
})

function mergeEarned(incoming: EarnedBadge[]) {
  const map = new Map(state.earned.map((b) => [b.id, b]))
  for (const b of incoming) map.set(b.id, b)
  state.earned = [...map.values()].sort((a, b) => a.displayOrder - b.displayOrder)
}

/**
 * 把新获得的徽章推入弹窗队列。
 * 关键：若当前没有弹窗在展示，必须立即把队首设为 current 来「启动」队列，
 * 否则队列只会堆积、永不消费（弹窗组件仅在 current 非空时渲染，而
 * dismissCurrent 只能由弹窗自身触发，形成死循环）。
 */
function enqueue(earned: EarnedBadge[]) {
  if (!earned.length) return
  mergeEarned(earned)
  for (const b of earned) {
    if (!state.queue.includes(b.id) && state.current !== b.id) state.queue.push(b.id)
  }
  if (state.current == null && state.queue.length) {
    state.current = state.queue.shift() ?? null
  }
}

let loadPromise: Promise<void> | null = null

/** 登录后加载我的徽章，并同步补算时间类成就；并发调用共享同一请求。 */
function load(): Promise<void> {
  if (loadPromise) return loadPromise
  loadPromise = (async () => {
    try {
      const [mine, synced] = await Promise.all([badgeApi.mine(), badgeApi.sync()])
      mergeEarned(mine)
      enqueue(synced)
      state.loaded = true
    } catch {
      // 未登录或后端不可用时保持空列表，不影响页面
    } finally {
      loadPromise = null
    }
  })()
  return loadPromise
}

/** 埋点入口：组件在关键行为处调用 */
function report(eventKey: string, refValue?: string): void {
  void badgeApi.record(eventKey, refValue).then(enqueue).catch(() => {})
}

/** 保存展示偏好后立即更新本地状态 */
async function saveDisplay(items: { badgeId: number; equipped: boolean }[]): Promise<boolean> {
  try {
    await badgeApi.saveDisplay(items)
    items.forEach((item, index) => {
      const found = state.earned.find((b) => b.id === item.badgeId)
      if (found) {
        found.equipped = item.equipped
        found.displayOrder = index
      }
    })
    state.earned = [...state.earned].sort((a, b) => a.displayOrder - b.displayOrder)
    return true
  } catch {
    return false
  }
}

function dismissCurrent(): void {
  state.current = null
  const next = state.queue.shift()
  if (next != null) state.current = next
}

function clear(): void {
  state.earned = []
  state.loaded = false
  state.queue = []
  state.current = null
}

export const badgeStore = {
  state,
  load,
  report,
  saveDisplay,
  dismissCurrent,
  clear,
  enqueue
}

import { reactive } from 'vue'
import { musicApi } from './api'
import { auth } from './auth'

/** 当前登录账号每首曲目的听取次数，键为 slug；无键表示尚未取到（或未登录） */
export const listens = reactive({
  counts: {} as Record<string, number>
})

function apply(slug: string, count: number): void {
  // 同一账号内次数只增不减；并发请求乱序到达时取较大值，避免数字回退
  listens.counts[slug] = Math.max(listens.counts[slug] ?? 0, count)
}

/** 切换曲目 / 登录后拉取该曲目在当前账号下的次数 */
export async function loadTrackCount(slug: string): Promise<void> {
  if (!auth.isLoggedIn.value || !slug) return
  try {
    const summary = await musicApi.listens(slug)
    if (auth.isLoggedIn.value) apply(slug, summary.track)
  } catch {
    // 网络失败保持现有显示，不打扰播放
  }
}

/** 每次开始播放调用：未登录不计次；失败静默，不影响播放 */
export async function recordListen(slug: string): Promise<void> {
  if (!auth.isLoggedIn.value) return
  try {
    const summary = await musicApi.listen(slug)
    if (auth.isLoggedIn.value) apply(slug, summary.track)
  } catch {
    // 计数失败不影响播放
  }
}

/** 退出登录时清空本地缓存，避免换号后串数据 */
export function resetListens(): void {
  listens.counts = {}
}

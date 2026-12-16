export type ThemeMode = 'light' | 'dark'

const KEY = 'wh-theme'
const order: ThemeMode[] = ['light', 'dark']

export function getMode(): ThemeMode {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    return 'light'
  }
  if (saved && order.includes(saved as ThemeMode)) return saved as ThemeMode
  // 清掉已移除的旧选项（如 system），避免长期残留
  if (saved) {
    try {
      localStorage.removeItem(KEY)
    } catch {
      // 存储不可写时忽略，本次会话仍按默认模式运行
    }
  }
  return 'light'
}

export function applyTheme(mode: ThemeMode): void {
  document.documentElement.dataset.theme = mode
  document.documentElement.dataset.themeMode = mode
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', mode === 'dark' ? '#070C18' : '#F3EFE6')
}

export function setMode(mode: ThemeMode): void {
  localStorage.setItem(KEY, mode)
  applyTheme(mode)
}

export function cycleMode(): ThemeMode {
  const next = order[(order.indexOf(getMode()) + 1) % order.length]
  setMode(next)
  return next
}

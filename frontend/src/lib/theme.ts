export type ThemeMode = 'system' | 'dark'

const KEY = 'wh-theme'
const order: ThemeMode[] = ['system', 'dark']

export function getMode(): ThemeMode {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    return 'system'
  }
  if (saved && order.includes(saved as ThemeMode)) return saved as ThemeMode
  // 清掉已移除的旧选项（如 light），避免长期残留
  if (saved) {
    try {
      localStorage.removeItem(KEY)
    } catch {
      // 存储不可写时忽略，本次会话仍按默认模式运行
    }
  }
  return 'system'
}

/**
 * 读取系统的深浅色偏好。`prefers-color-scheme` 本身不需要额外权限，
 * 但浏览器可能不支持或拒绝读取；此时返回 null，由调用方回落到白天。
 */
function systemPrefersDark(): boolean | null {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  } catch {
    return null
  }
}

function resolve(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    return systemPrefersDark() === true ? 'dark' : 'light'
  }
  return mode
}

export function applyTheme(mode: ThemeMode): void {
  const theme = resolve(mode)
  document.documentElement.dataset.theme = theme
  document.documentElement.dataset.themeMode = mode
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#070C18' : '#F3EFE6')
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

export function watchSystemTheme(): void {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', () => {
      if (getMode() === 'system') applyTheme('system')
    })
  } catch {
    // 读不到系统偏好时保持白天，不注册监听
  }
}

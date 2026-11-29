export type ThemeMode = 'system' | 'light' | 'dark'

const KEY = 'wh-theme'
const order: ThemeMode[] = ['system', 'light', 'dark']

export function getMode(): ThemeMode {
  const saved = localStorage.getItem(KEY) as ThemeMode | null
  return saved && order.includes(saved) ? saved : 'dark'
}

function resolve(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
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
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  media.addEventListener('change', () => {
    if (getMode() === 'system') applyTheme('system')
  })
}

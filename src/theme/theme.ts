import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

// The inline script in index.html sets data-theme before first paint using this
// same key, so the attribute is always the current theme. Keep the two in step.
const STORAGE_KEY = 'hra.theme'
const listeners = new Set<() => void>()
const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

const current = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  listeners.forEach((l) => l())
}

function savedChoice(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null
  }
}

const preferred = (): Theme => savedChoice() ?? (systemDark.matches ? 'dark' : 'light')

// Follow the system until the reader picks a mode, and keep open tabs in step.
systemDark.addEventListener('change', () => apply(preferred()))
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) apply(preferred())
})

export function toggleTheme() {
  const next: Theme = current() === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // storage unavailable; the choice lasts until the page reloads
  }
  apply(next)
}

export function useTheme(): Theme {
  return useSyncExternalStore((listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }, current)
}

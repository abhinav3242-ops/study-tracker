import { useEffect, useState } from 'react'

const STORAGE_KEY = 'study-planner:theme'
const THEME_COLORS = {
  light: '#f6f5f1',
  dark: '#0d0f0e',
}

/*
 * The inline script in index.html sets data-theme before React loads.
 * Reading it first keeps the very first render in sync with the page.
 */
function getInitialTheme() {
  const fromDocument = document.documentElement.dataset.theme
  if (fromDocument === 'light' || fromDocument === 'dark') {
    return fromDocument
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') {
      return stored
    }
  } catch {
    // Storage may be blocked; fall back to the system preference.
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme

    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Storage may be blocked; the theme still works for this visit.
    }

    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) {
      themeColor.setAttribute('content', THEME_COLORS[theme])
    }
  }, [theme])

  return { theme, setTheme }
}

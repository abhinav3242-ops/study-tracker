import { Moon, Sun } from 'lucide-react'

export default function ThemeSwitch({ theme, setTheme }) {
  return (
    <div className="theme-switch" role="group" aria-label="Colour theme">
      <button
        type="button"
        className="theme-switch__button"
        aria-pressed={theme === 'light'}
        aria-label="Use light theme"
        title="Light theme"
        onClick={() => setTheme('light')}
      >
        <Sun size={14} strokeWidth={1.9} aria-hidden="true" />
        <span>Light</span>
      </button>
      <button
        type="button"
        className="theme-switch__button"
        aria-pressed={theme === 'dark'}
        aria-label="Use dark theme"
        title="Dark theme"
        onClick={() => setTheme('dark')}
      >
        <Moon size={14} strokeWidth={1.9} aria-hidden="true" />
        <span>Dark</span>
      </button>
    </div>
  )
}

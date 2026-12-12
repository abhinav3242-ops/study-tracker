import { BookOpen, Menu, Moon, Sun, X } from 'lucide-react'

export default function MobileNav({ menuOpen, onToggle, theme, setTheme }) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <header className="mobile-bar">
      <button
        type="button"
        className="icon-button"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        aria-controls="app-sidebar"
        onClick={onToggle}
      >
        {menuOpen ? (
          <X size={19} strokeWidth={1.8} aria-hidden="true" />
        ) : (
          <Menu size={19} strokeWidth={1.8} aria-hidden="true" />
        )}
      </button>

      <span className="mobile-bar__brand">
        <span className="brand__mark brand__mark--small">
          <BookOpen size={15} strokeWidth={1.8} aria-hidden="true" />
        </span>
        Study Planner
      </span>

      <button
        type="button"
        className="icon-button"
        aria-label={`Switch to ${nextTheme} theme`}
        title={`Switch to ${nextTheme} theme`}
        onClick={() => setTheme(nextTheme)}
      >
        {theme === 'dark' ? (
          <Sun size={18} strokeWidth={1.8} aria-hidden="true" />
        ) : (
          <Moon size={18} strokeWidth={1.8} aria-hidden="true" />
        )}
      </button>
    </header>
  )
}

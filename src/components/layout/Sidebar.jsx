import { BookOpen, ShieldCheck, X } from 'lucide-react'
import { VIEWS } from '../../config/views'
import ThemeSwitch from './ThemeSwitch'

export default function Sidebar({
  activeView,
  menuOpen,
  onNavigate,
  onClose,
  theme,
  setTheme,
}) {
  return (
    <aside
      className={`sidebar${menuOpen ? ' is-open' : ''}`}
      id="app-sidebar"
      aria-label="Main navigation"
    >
      <button
        type="button"
        className="sidebar__close"
        aria-label="Close menu"
        onClick={onClose}
      >
        <X size={18} strokeWidth={1.8} aria-hidden="true" />
      </button>

      <div className="sidebar__top">
        <button
          type="button"
          className="brand"
          aria-label="Go to dashboard"
          onClick={() => onNavigate('dashboard')}
        >
          <span className="brand__mark">
            <BookOpen size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="brand__name">Study Planner</span>
        </button>

        <nav className="sidebar__nav" aria-label="Sections">
          <p className="sidebar__label">Workspace</p>
          <ul>
            {VIEWS.map((view) => {
              const Icon = view.icon
              const isActive = view.id === activeView

              return (
                <li key={view.id}>
                  <button
                    type="button"
                    className={`nav-item${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate(view.id)}
                  >
                    <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                    <span>{view.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      <div className="sidebar__foot">
        <div className="sidebar__note">
          <ShieldCheck size={16} strokeWidth={1.7} aria-hidden="true" />
          <span>
            <strong>Saved on this device</strong>
            No account. Your data stays in this browser.
          </span>
        </div>

        <div className="sidebar__theme">
          <span className="sidebar__label">Appearance</span>
          <ThemeSwitch theme={theme} setTheme={setTheme} />
        </div>

        <p className="sidebar__stage">Stage 08 · Focus</p>
      </div>
    </aside>
  )
}

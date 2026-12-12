import { useCallback, useEffect, useRef, useState } from 'react'
import MobileNav from './components/layout/MobileNav'
import PageHeader from './components/layout/PageHeader'
import Sidebar from './components/layout/Sidebar'
import { getView } from './config/views'
import { useStudyData } from './hooks/useStudyData'
import { useTheme } from './hooks/useTheme'
import CalendarView from './views/CalendarView'
import DashboardView from './views/DashboardView'
import FocusView from './views/FocusView'
import ProgressView from './views/ProgressView'
import SubjectsView from './views/SubjectsView'
import TasksView from './views/TasksView'

const VIEW_COMPONENTS = {
  dashboard: DashboardView,
  tasks: TasksView,
  subjects: SubjectsView,
  calendar: CalendarView,
  progress: ProgressView,
  focus: FocusView,
}

function App() {
  const { theme, setTheme } = useTheme()
  const {
    tasks,
    subjects,
    sessions,
    preferences,
    setPreference,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    addSubject,
    updateSubject,
    deleteSubject,
    addSession,
  } = useStudyData()
  const [menuOpen, setMenuOpen] = useState(false)
  const mainRef = useRef(null)
  const previousView = useRef(null)

  const activeView = getView(preferences.activeView)
  const ActiveView = VIEW_COMPONENTS[activeView.id] ?? DashboardView

  const navigate = useCallback(
    (viewId) => {
      setPreference('activeView', viewId)
      setMenuOpen(false)
    },
    [setPreference],
  )

  /* If a stored view is unknown (for example, after editing localStorage by
     hand), fall back to the dashboard and repair the saved preference. */
  useEffect(() => {
    if (preferences.activeView !== activeView.id) {
      setPreference('activeView', activeView.id)
    }
  }, [preferences.activeView, activeView.id, setPreference])

  /* Move focus to the new page title so keyboard and screen-reader users know
     the view changed. The initial page load is skipped. */
  useEffect(() => {
    if (previousView.current === null) {
      previousView.current = activeView.id
      return
    }

    if (previousView.current === activeView.id) {
      return
    }

    previousView.current = activeView.id
    window.scrollTo({ top: 0 })
    mainRef.current?.querySelector('.page-title')?.focus()
  }, [activeView.id])

  /* Close the mobile drawer with Escape, keep the page from scrolling behind
     it, and close it automatically when the window grows to desktop width. */
  useEffect(() => {
    if (!menuOpen) {
      return undefined
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    const handleResize = () => {
      if (window.innerWidth > 960) {
        setMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleResize)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleResize)
    }
  }, [menuOpen])

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div className="app-shell">
        <Sidebar
          activeView={activeView.id}
          menuOpen={menuOpen}
          onNavigate={navigate}
          onClose={() => setMenuOpen(false)}
          theme={theme}
          setTheme={setTheme}
        />

        {menuOpen && (
          <button
            type="button"
            className="nav-overlay"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
        )}

        <div className="app-frame">
          <MobileNav
            menuOpen={menuOpen}
            onToggle={() => setMenuOpen((open) => !open)}
            theme={theme}
            setTheme={setTheme}
          />

          <main className="app-main" id="main-content" tabIndex={-1} ref={mainRef}>
            <div className="app-main__inner">
              <PageHeader view={activeView} />

              <div className="view" key={activeView.id}>
                <ActiveView
                  subjects={subjects}
                  tasks={tasks}
                  sessions={sessions}
                  preferences={preferences}
                  setPreference={setPreference}
                  addTask={addTask}
                  updateTask={updateTask}
                  toggleTask={toggleTask}
                  deleteTask={deleteTask}
                  addSubject={addSubject}
                  updateSubject={updateSubject}
                  deleteSubject={deleteSubject}
                  addSession={addSession}
                />
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  )
}

export default App

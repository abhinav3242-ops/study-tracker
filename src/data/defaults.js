/* ==========================================================================
   Seed data
   Defaults used the first time the app runs, plus the fixed definitions the
   rest of the app reads from (priorities and subject colours).
   ========================================================================== */

export const GENERAL_SUBJECT_ID = 'general'

export const PRIORITY_LEVELS = [
  { id: 'low', label: 'Low', tone: 'low' },
  { id: 'medium', label: 'Medium', tone: 'medium' },
  { id: 'high', label: 'High', tone: 'high' },
]

/* Subject colours are token names, not hex values, so they adapt to the
   current theme. `var(--subject-1)` etc. live in tokens.css. The labels are
   used by the colour picker so each swatch has an accessible name. */
export const SUBJECT_COLOR_OPTIONS = [
  { id: 'subject-1', label: 'Teal' },
  { id: 'subject-2', label: 'Blue' },
  { id: 'subject-3', label: 'Amber' },
  { id: 'subject-4', label: 'Rose' },
  { id: 'subject-5', label: 'Violet' },
  { id: 'subject-6', label: 'Cyan' },
  { id: 'subject-7', label: 'Clay' },
  { id: 'subject-8', label: 'Slate' },
]

export const SUBJECT_COLORS = SUBJECT_COLOR_OPTIONS.map((option) => option.id)

export const DEFAULT_SUBJECTS = [
  { id: 'mathematics', name: 'Mathematics', color: 'subject-2' },
  { id: 'science', name: 'Science', color: 'subject-1' },
  { id: 'english', name: 'English', color: 'subject-4' },
  { id: 'history', name: 'History', color: 'subject-5' },
  { id: 'languages', name: 'Languages', color: 'subject-6' },
  { id: GENERAL_SUBJECT_ID, name: 'General', color: 'subject-8' },
]

/* ==========================================================================
   Focus timer definitions
   Each mode owns the preference key that stores its duration, so the timer,
   the settings form and storage all read from the same source.
   ========================================================================== */

export const TIMER_MODES = [
  {
    id: 'focus',
    label: 'Focus',
    preferenceKey: 'timerFocusMinutes',
    defaultMinutes: 25,
    minMinutes: 1,
    maxMinutes: 180,
  },
  {
    id: 'shortBreak',
    label: 'Short break',
    preferenceKey: 'timerShortBreakMinutes',
    defaultMinutes: 5,
    minMinutes: 1,
    maxMinutes: 60,
  },
  {
    id: 'longBreak',
    label: 'Long break',
    preferenceKey: 'timerLongBreakMinutes',
    defaultMinutes: 15,
    minMinutes: 1,
    maxMinutes: 120,
  },
]

export function getTimerMode(modeId) {
  return TIMER_MODES.find((mode) => mode.id === modeId) ?? TIMER_MODES[0]
}

/* The saved preference, clamped to a sane duration. Used by the timer and by
   the idle display so changing a duration updates the dial immediately. */
export function getModeSeconds(modeId, preferences) {
  const mode = getTimerMode(modeId)
  const minutes = Number(preferences?.[mode.preferenceKey])

  const valid =
    Number.isInteger(minutes) &&
    minutes >= mode.minMinutes &&
    minutes <= mode.maxMinutes

  return (valid ? minutes : mode.defaultMinutes) * 60
}

export const DEFAULT_PREFERENCES = {
  activeView: 'dashboard',
  weeklyGoal: 5,
  timerFocusMinutes: 25,
  timerShortBreakMinutes: 5,
  timerLongBreakMinutes: 15,
}

/* ==========================================================================
   Storage
   Reads and writes one versioned object under `study-planner:v1`.
   Anything corrupt or missing falls back to safe defaults, so a bad value in
   localStorage can never stop the app from loading.
   ========================================================================== */

import {
  DEFAULT_PREFERENCES,
  DEFAULT_SUBJECTS,
  GENERAL_SUBJECT_ID,
  PRIORITY_LEVELS,
  SUBJECT_COLORS,
  TIMER_MODES,
} from './defaults'

export const STORAGE_KEY = 'study-planner:v1'
export const STORAGE_VERSION = 1

const isObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isText = (value) => typeof value === 'string' && value.trim() !== ''

function createSubjects() {
  return DEFAULT_SUBJECTS.map((subject) => ({ ...subject }))
}

export function createDefaultState() {
  return {
    version: STORAGE_VERSION,
    tasks: [],
    subjects: createSubjects(),
    sessions: [],
    preferences: { ...DEFAULT_PREFERENCES },
  }
}

function sanitiseSubjects(value) {
  if (!Array.isArray(value)) {
    return createSubjects()
  }

  const seen = new Set()
  const subjectColors = new Set(SUBJECT_COLORS)
  const subjects = []

  for (const subject of value) {
    if (!isObject(subject) || !isText(subject.id) || !isText(subject.name)) {
      continue
    }

    const id = subject.id.trim()
    if (seen.has(id)) {
      continue
    }

    seen.add(id)
    const color = isText(subject.color) ? subject.color.trim() : ''

    subjects.push({
      id,
      name: subject.name.trim(),
      color: subjectColors.has(color) ? color : 'subject-8',
    })
  }

  if (subjects.length === 0) {
    return createSubjects()
  }

  /* General is the safe home for tasks whose subject is deleted, so it must
     always exist. */
  if (!subjects.some((subject) => subject.id === GENERAL_SUBJECT_ID)) {
    const general = DEFAULT_SUBJECTS.find(
      (subject) => subject.id === GENERAL_SUBJECT_ID,
    )
    subjects.push({ ...general })
  }

  return subjects
}

function sanitiseTasks(value) {
  if (!Array.isArray(value)) {
    return []
  }

  const priorities = new Set(PRIORITY_LEVELS.map((level) => level.id))

  return value
    .filter(
      (task) =>
        isObject(task) && isText(task.id) && typeof task.title === 'string',
    )
    .map((task) => ({
      id: task.id,
      title: task.title,
      notes: typeof task.notes === 'string' ? task.notes : '',
      subjectId: isText(task.subjectId)
        ? task.subjectId
        : GENERAL_SUBJECT_ID,
      priority: priorities.has(task.priority) ? task.priority : 'medium',
      date: isText(task.date) ? task.date : '',
      completed: Boolean(task.completed),
      completedAt: isText(task.completedAt) ? task.completedAt : null,
      createdAt: isText(task.createdAt) ? task.createdAt : null,
    }))
}

function sanitisePreferences(value) {
  const preferences = isObject(value)
    ? { ...DEFAULT_PREFERENCES, ...value }
    : { ...DEFAULT_PREFERENCES }

  const weeklyGoal = Number(preferences.weeklyGoal)

  const sanitised = {
    ...preferences,
    activeView: isText(preferences.activeView)
      ? preferences.activeView
      : DEFAULT_PREFERENCES.activeView,
    /* The weekly goal is a small positive whole number; anything else
       (hand-edited storage, old data) falls back to the default. */
    weeklyGoal:
      Number.isInteger(weeklyGoal) && weeklyGoal >= 1 && weeklyGoal <= 99
        ? weeklyGoal
        : DEFAULT_PREFERENCES.weeklyGoal,
  }

  /* Timer durations are whole minutes inside each mode's limit. Invalid,
     missing or unreasonable values fall back to that mode's default. */
  for (const mode of TIMER_MODES) {
    const minutes = Number(preferences[mode.preferenceKey])
    sanitised[mode.preferenceKey] =
      Number.isInteger(minutes) &&
      minutes >= mode.minMinutes &&
      minutes <= mode.maxMinutes
        ? minutes
        : mode.defaultMinutes
  }

  return sanitised
}

const SESSION_MODES = new Set(TIMER_MODES.map((mode) => mode.id))
const SESSION_STATUSES = new Set(['completed', 'interrupted'])

function parseTimestamp(value) {
  if (!isText(value)) {
    return null
  }

  const time = Date.parse(value)

  return Number.isNaN(time) ? null : new Date(time).toISOString()
}

/* Sessions are recorded focus runs. Anything malformed is dropped, and a
   duplicate id (for example from two tabs writing at once) is kept once. */
function sanitiseSessions(value) {
  if (!Array.isArray(value)) {
    return []
  }

  const seen = new Set()
  const sessions = []

  for (const session of value) {
    if (!isObject(session) || !isText(session.id)) {
      continue
    }

    const id = session.id.trim()
    if (seen.has(id)) {
      continue
    }

    const startedAt = parseTimestamp(session.startedAt)
    const endedAt = parseTimestamp(session.endedAt)
    const durationSeconds = Number(session.durationSeconds)

    if (
      !startedAt ||
      !endedAt ||
      !Number.isFinite(durationSeconds) ||
      durationSeconds <= 0
    ) {
      continue
    }

    seen.add(id)
    sessions.push({
      id,
      mode: SESSION_MODES.has(session.mode) ? session.mode : 'focus',
      status: SESSION_STATUSES.has(session.status)
        ? session.status
        : 'completed',
      startedAt,
      endedAt,
      durationSeconds: Math.round(durationSeconds),
      taskId: isText(session.taskId) ? session.taskId : null,
      subjectId: isText(session.subjectId) ? session.subjectId : null,
    })
  }

  return sessions
}

function sanitiseState(value) {
  if (!isObject(value)) {
    return createDefaultState()
  }

  const subjects = sanitiseSubjects(value.subjects)
  const subjectIds = new Set(subjects.map((subject) => subject.id))

  /* A task can point at a subject that no longer exists if localStorage was
     edited by hand. Move it to General rather than hiding it. */
  const tasks = sanitiseTasks(value.tasks).map((task) =>
    subjectIds.has(task.subjectId)
      ? task
      : { ...task, subjectId: GENERAL_SUBJECT_ID },
  )

  return {
    version: STORAGE_VERSION,
    tasks,
    subjects,
    sessions: sanitiseSessions(value.sessions),
    preferences: sanitisePreferences(value.preferences),
  }
}

export function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return createDefaultState()
    }

    return sanitiseState(JSON.parse(stored))
  } catch {
    /* Private mode, blocked storage, or invalid JSON. Keep the app usable. */
    return createDefaultState()
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    /* The app still works for this visit even if saving is unavailable. */
    return false
  }
}

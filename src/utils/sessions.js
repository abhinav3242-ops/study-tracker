/* ==========================================================================
   Session helpers
   Formatting and study-time statistics for recorded focus sessions. All
   totals come from real session records: a task being completed never adds
   study time on its own.
   ========================================================================== */

import { addDays, startOfWeek, toDateKey } from './dates'

const DAY_FORMAT = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
})
const MONTH_FORMAT = new Intl.DateTimeFormat('en-GB', { month: 'short' })

/* Countdown display: 25:00, or 1:05:00 for long sessions. */
export function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.round(totalSeconds))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const rest = seconds % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(rest).padStart(2, '0')

  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

/* Human study time: 45s, 25m, 1h 10m. */
export function formatStudyTime(totalSeconds) {
  const seconds = Math.max(0, Math.round(totalSeconds))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const rest = seconds % 60

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
  }

  if (minutes > 0) {
    return rest > 0 ? `${minutes}m ${rest}s` : `${minutes}m`
  }

  return `${rest}s`
}

export function getSessionDate(session) {
  const date = new Date(session.startedAt)

  return Number.isNaN(date.getTime()) ? null : date
}

export function formatSessionDate(session) {
  const date = getSessionDate(session)

  return date ? DAY_FORMAT.format(date) : 'Unknown date'
}

export function formatSessionTime(session) {
  const date = getSessionDate(session)

  return date ? TIME_FORMAT.format(date) : '--:--'
}

export function formatSessionMonth(session) {
  const date = getSessionDate(session)

  return date ? MONTH_FORMAT.format(date) : '--'
}

export function getSessionDay(session) {
  const date = getSessionDate(session)

  return date ? String(date.getDate()) : '--'
}

export function sortSessionsNewestFirst(sessions) {
  return [...sessions].sort((a, b) => {
    const left = Date.parse(a.startedAt) || 0
    const right = Date.parse(b.startedAt) || 0

    return right - left
  })
}

const isCounted = (session) =>
  session.mode === 'focus' && session.status === 'completed'

/* Headline numbers for the Focus page. "Today" and "this week" are measured
   from each session's start time in local time, and the week is Monday-first
   to match the calendar. */
export function getStudyStats(sessions, today = new Date()) {
  const todayKey = toDateKey(today)
  const weekStart = startOfWeek(today)
  const weekEnd = addDays(weekStart, 7)

  let todaySeconds = 0
  let weekSeconds = 0
  let totalSeconds = 0
  let sessionCount = 0

  for (const session of sessions) {
    if (!isCounted(session)) {
      continue
    }

    const date = getSessionDate(session)
    if (!date) {
      continue
    }

    sessionCount += 1
    totalSeconds += session.durationSeconds

    if (toDateKey(date) === todayKey) {
      todaySeconds += session.durationSeconds
    }

    if (date >= weekStart && date < weekEnd) {
      weekSeconds += session.durationSeconds
    }
  }

  return {
    todaySeconds,
    weekSeconds,
    sessionCount,
    totalSeconds,
    averageSeconds:
      sessionCount === 0 ? 0 : Math.round(totalSeconds / sessionCount),
  }
}

/* One row per subject with recorded time, plus an "Unassigned" bucket for
   sessions that had no subject (or whose subject was deleted). */
export function getSubjectStudyTime(sessions, subjects) {
  const totals = new Map()

  for (const session of sessions) {
    if (!isCounted(session)) {
      continue
    }

    const key = session.subjectId ?? 'none'
    totals.set(key, (totals.get(key) ?? 0) + session.durationSeconds)
  }

  const subjectIds = new Set(subjects.map((subject) => subject.id))
  const rows = []
  let unassigned = totals.get('none') ?? 0

  for (const subject of subjects) {
    const seconds = totals.get(subject.id) ?? 0

    if (seconds > 0) {
      rows.push({
        id: subject.id,
        name: subject.name,
        color: subject.color,
        seconds,
      })
    }
  }

  for (const [id, seconds] of totals) {
    if (id !== 'none' && !subjectIds.has(id)) {
      unassigned += seconds
    }
  }

  if (unassigned > 0) {
    rows.push({
      id: 'unassigned',
      name: 'Unassigned',
      color: 'subject-8',
      seconds: unassigned,
    })
  }

  return rows.sort((a, b) => b.seconds - a.seconds)
}

/* ==========================================================================
   Progress helpers
   Pure statistics for the Progress view: task totals, per-subject progress,
   weekly completion activity and upcoming deadlines.
   ========================================================================== */

import { PRIORITY_LEVELS } from '../data/defaults'
import { addDays, parseDateKey, toDateKey } from './dates'

/* PRIORITY_LEVELS runs low to high, so flip the index: high sorts first. */
const PRIORITY_RANK = new Map(
  PRIORITY_LEVELS.map((level, index) => [
    level.id,
    PRIORITY_LEVELS.length - 1 - index,
  ]),
)

const WEEKDAY_FORMAT = new Intl.DateTimeFormat('en-GB', { weekday: 'short' })
const LONG_WEEKDAY_FORMAT = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
})

/* Headline numbers for the stat cards. A completed task is never counted as
   overdue, and only tasks with a real due date can be overdue. */
export function getTaskStats(tasks, today = new Date()) {
  const todayKey = toDateKey(today)

  let completed = 0
  let overdue = 0

  for (const task of tasks) {
    if (task.completed) {
      completed += 1
    } else if (parseDateKey(task.date) && task.date < todayKey) {
      overdue += 1
    }
  }

  const total = tasks.length

  return {
    total,
    completed,
    pending: total - completed,
    overdue,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
  }
}

/* One row per subject, including subjects with no tasks (rate stays 0
   instead of dividing by zero). */
export function getSubjectProgress(subjects, tasks) {
  const counts = new Map()

  for (const task of tasks) {
    const entry = counts.get(task.subjectId) ?? { total: 0, completed: 0 }
    entry.total += 1

    if (task.completed) {
      entry.completed += 1
    }

    counts.set(task.subjectId, entry)
  }

  return subjects.map((subject) => {
    const entry = counts.get(subject.id) ?? { total: 0, completed: 0 }

    return {
      id: subject.id,
      name: subject.name,
      color: subject.color,
      total: entry.total,
      completed: entry.completed,
      pending: entry.total - entry.completed,
      completionRate:
        entry.total === 0
          ? 0
          : Math.round((entry.completed / entry.total) * 100),
    }
  })
}

/* The local date a task was completed on. Returns null when the task is not
   completed or has no usable timestamp (older data saved before completedAt
   existed), so the chart never invents a day. */
function completedOnKey(task) {
  if (!task.completed) {
    return null
  }

  const value = Date.parse(task.completedAt ?? '')

  return Number.isNaN(value) ? null : toDateKey(new Date(value))
}

/* Seven day buckets for the week starting `weekStart`, plus honest notes about
   what can and cannot be counted. */
export function getWeeklyActivity(tasks, weekStart, today = new Date()) {
  const todayKey = toDateKey(today)
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(weekStart, index)

    return {
      key: toDateKey(date),
      label: WEEKDAY_FORMAT.format(date),
      longLabel: LONG_WEEKDAY_FORMAT.format(date),
      isToday: toDateKey(date) === todayKey,
      completed: 0,
    }
  })

  const byKey = new Map(days.map((day) => [day.key, day]))
  let undatedCompletions = 0

  for (const task of tasks) {
    if (!task.completed) {
      continue
    }

    const key = completedOnKey(task)
    const day = key === null ? null : byKey.get(key)

    if (day) {
      day.completed += 1
    } else if (key === null) {
      undatedCompletions += 1
    }
  }

  return {
    days,
    completedThisWeek: days.reduce((sum, day) => sum + day.completed, 0),
    undatedCompletions,
    hasHistory: tasks.some((task) => completedOnKey(task) !== null),
  }
}

/* Completions recorded during the week before `weekStart`, used for the
   comparison line only when real timestamps exist. */
export function getPreviousWeekCompleted(tasks, weekStart) {
  const keys = new Set(
    Array.from({ length: 7 }, (_, index) =>
      toDateKey(addDays(weekStart, -7 + index)),
    ),
  )

  let count = 0

  for (const task of tasks) {
    const key = completedOnKey(task)

    if (key !== null && keys.has(key)) {
      count += 1
    }
  }

  return count
}

/* The weekly goal is clamp-safe even if a hand-edited value slips through. */
export function getGoalProgress(goal, completedThisWeek) {
  const target = Math.max(1, Math.floor(Number(goal) || 1))
  const remaining = Math.max(0, target - completedThisWeek)

  return {
    target,
    completed: completedThisWeek,
    remaining,
    percent: Math.min(
      100,
      Math.round((completedThisWeek / target) * 100),
    ),
    reached: completedThisWeek >= target,
  }
}

/* Unfinished tasks with a due date, most urgent first: overdue dates sort
   before today and upcoming ones, then priority breaks same-day ties. */
export function getUpcomingDeadlines(tasks, today = new Date()) {
  const todayKey = toDateKey(today)

  return tasks
    .filter((task) => !task.completed && parseDateKey(task.date))
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (PRIORITY_RANK.get(a.priority) ?? 1) -
          (PRIORITY_RANK.get(b.priority) ?? 1) ||
        a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }),
    )
    .map((task) => ({ ...task, overdue: task.date < todayKey }))
}

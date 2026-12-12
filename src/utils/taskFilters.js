/* ==========================================================================
   Task query helpers
   Pure functions that filter, sort and group tasks for the Tasks view.
   Keeping them out of React makes the view easier to read and guarantees the
   same rules are used for every filter combination.
   ========================================================================== */

import { PRIORITY_LEVELS } from '../data/defaults'
import { parseDateKey, toDateKey } from './dates'

export const DEFAULT_TASK_FILTERS = {
  status: 'all',
  subjectId: 'all',
  priority: 'all',
  due: 'all',
  query: '',
  sort: 'due-asc',
  group: 'none',
}

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 }

/* A task falls into exactly one due-date bucket. Tasks with a missing or
   invalid date get their own bucket instead of disappearing. */
export function getDueBucket(key, today = new Date()) {
  if (!parseDateKey(key)) {
    return 'none'
  }

  const todayKey = toDateKey(today)

  if (key < todayKey) {
    return 'overdue'
  }

  if (key === todayKey) {
    return 'today'
  }

  return 'upcoming'
}

/* True when a task matches every active filter. Search only looks at the
   title and ignores letter case and surrounding spaces. */
export function filterTasks(tasks, filters, today = new Date()) {
  const search = filters.query.trim().toLowerCase()

  return tasks.filter((task) => {
    if (filters.status === 'active' && task.completed) {
      return false
    }

    if (filters.status === 'completed' && !task.completed) {
      return false
    }

    if (filters.subjectId !== 'all' && task.subjectId !== filters.subjectId) {
      return false
    }

    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false
    }

    if (
      filters.due !== 'all' &&
      getDueBucket(task.date, today) !== filters.due
    ) {
      return false
    }

    if (search && !task.title.toLowerCase().includes(search)) {
      return false
    }

    return true
  })
}

/* Compare due dates as `YYYY-MM-DD` text, which sorts correctly. Undated
   tasks always sit at the bottom, whichever direction is chosen. */
function compareDueDates(a, b, direction = 1) {
  const aValid = Boolean(parseDateKey(a.date))
  const bValid = Boolean(parseDateKey(b.date))

  if (!aValid || !bValid) {
    if (!aValid && !bValid) {
      return 0
    }

    return aValid ? -1 : 1
  }

  if (a.date === b.date) {
    return 0
  }

  return (a.date < b.date ? -1 : 1) * direction
}

function comparePriority(a, b) {
  return (
    (PRIORITY_RANK[a.priority] ?? PRIORITY_RANK.medium) -
    (PRIORITY_RANK[b.priority] ?? PRIORITY_RANK.medium)
  )
}

function compareTitles(a, b) {
  return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' })
}

function createdAtValue(task) {
  const value = Date.parse(task.createdAt ?? '')
  return Number.isNaN(value) ? 0 : value
}

export function sortTasks(tasks, sort) {
  const sorted = [...tasks]

  switch (sort) {
    case 'due-desc':
      sorted.sort(
        (a, b) =>
          compareDueDates(a, b, -1) ||
          comparePriority(a, b) ||
          compareTitles(a, b),
      )
      break

    case 'priority':
      sorted.sort(
        (a, b) =>
          comparePriority(a, b) ||
          compareDueDates(a, b) ||
          compareTitles(a, b),
      )
      break

    case 'created':
      sorted.sort(
        (a, b) =>
          createdAtValue(b) - createdAtValue(a) || compareTitles(a, b),
      )
      break

    default:
      sorted.sort(
        (a, b) =>
          compareDueDates(a, b) ||
          comparePriority(a, b) ||
          compareTitles(a, b),
      )
  }

  return sorted
}

const DUE_GROUPS = [
  { id: 'overdue', label: 'Overdue' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'none', label: 'No due date' },
]

const PRIORITY_GROUPS = ['high', 'medium', 'low']

/* Split the already-filtered, already-sorted list into labelled sections.
   `none` returns one unlabelled section so the view can render a plain list. */
export function groupTasks(tasks, groupBy, subjects, today = new Date()) {
  if (groupBy === 'due') {
    return DUE_GROUPS.map((group) => ({
      ...group,
      tasks: tasks.filter(
        (task) => getDueBucket(task.date, today) === group.id,
      ),
    })).filter((group) => group.tasks.length > 0)
  }

  if (groupBy === 'subject') {
    const knownIds = new Set(subjects.map((subject) => subject.id))
    const groups = subjects.map((subject) => ({
      id: subject.id,
      label: subject.name,
      color: subject.color,
      tasks: tasks.filter((task) => task.subjectId === subject.id),
    }))

    /* Stored data is repaired on load, but this fallback keeps an unexpected
       subject id visible instead of silently dropping its tasks. */
    const otherTasks = tasks.filter((task) => !knownIds.has(task.subjectId))
    if (otherTasks.length > 0) {
      groups.push({ id: 'other', label: 'Other', tasks: otherTasks })
    }

    return groups.filter((group) => group.tasks.length > 0)
  }

  if (groupBy === 'priority') {
    return PRIORITY_GROUPS.map((id) => {
      const level =
        PRIORITY_LEVELS.find((priority) => priority.id === id) ??
        PRIORITY_LEVELS[1]

      return {
        id,
        label: level.label,
        tasks: tasks.filter((task) => task.priority === id),
      }
    }).filter((group) => group.tasks.length > 0)
  }

  return [{ id: 'all', label: null, tasks }]
}

/* Filters only — sort and grouping choices are not "active filters", so the
   clear button stays hidden while the list is simply reordered. */
export function hasActiveTaskFilters(filters) {
  return (
    filters.status !== 'all' ||
    filters.subjectId !== 'all' ||
    filters.priority !== 'all' ||
    filters.due !== 'all' ||
    filters.query.trim() !== ''
  )
}

export function resetTaskFilters(filters) {
  return {
    ...filters,
    status: 'all',
    subjectId: 'all',
    priority: 'all',
    due: 'all',
    query: '',
  }
}

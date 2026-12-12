/* ==========================================================================
   Timer snapshot storage
   The running timer is kept in its own small localStorage entry so a refresh
   can restore it. Only state transitions are written (start, pause, resume,
   reset, target change); the countdown itself is recalculated from `endsAt`,
   so browser throttling cannot make it drift.
   ========================================================================== */

import { TIMER_MODES } from './defaults'

export const TIMER_STORAGE_KEY = 'study-planner:timer'

const MODE_IDS = new Set(TIMER_MODES.map((mode) => mode.id))
const STATUSES = new Set(['idle', 'running', 'paused', 'complete'])

const isObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isText = (value) => typeof value === 'string' && value.trim() !== ''

function toPositiveInteger(value) {
  const number = Number(value)

  return Number.isInteger(number) && number > 0 ? number : null
}

function sanitise(value) {
  if (!isObject(value)) {
    return null
  }

  const totalSeconds = toPositiveInteger(value.totalSeconds)
  if (!totalSeconds) {
    return null
  }

  const mode = MODE_IDS.has(value.mode) ? value.mode : 'focus'
  const status = STATUSES.has(value.status) ? value.status : 'idle'
  const endsAt = Number(value.endsAt)
  const startedAt = Number(value.startedAt)

  if (status === 'running' && (!Number.isFinite(endsAt) || endsAt <= 0)) {
    return null
  }

  const rawRemaining = Number(value.remainingSeconds)
  const remainingSeconds =
    status === 'running'
      ? totalSeconds
      : Math.min(
          totalSeconds,
          Math.max(
            0,
            Math.floor(Number.isFinite(rawRemaining) ? rawRemaining : totalSeconds),
          ),
        )

  return {
    mode,
    status,
    totalSeconds,
    remainingSeconds,
    endsAt: status === 'running' ? endsAt : null,
    startedAt: Number.isFinite(startedAt) && startedAt > 0 ? startedAt : null,
    sessionId: isText(value.sessionId) ? value.sessionId : null,
    taskId: isText(value.taskId) ? value.taskId : null,
    subjectId: isText(value.subjectId) ? value.subjectId : null,
  }
}

export function loadTimerSnapshot() {
  try {
    const stored = localStorage.getItem(TIMER_STORAGE_KEY)
    if (!stored) {
      return null
    }

    return sanitise(JSON.parse(stored))
  } catch {
    /* Blocked storage or invalid JSON: the timer simply starts fresh. */
    return null
  }
}

export function saveTimerSnapshot(timer) {
  try {
    localStorage.setItem(
      TIMER_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        mode: timer.mode,
        status: timer.status,
        totalSeconds: timer.totalSeconds,
        remainingSeconds: timer.remainingSeconds,
        endsAt: timer.endsAt,
        startedAt: timer.startedAt,
        sessionId: timer.sessionId,
        taskId: timer.taskId,
        subjectId: timer.subjectId,
      }),
    )
  } catch {
    /* The timer still works for this visit even if saving is unavailable. */
  }
}

export function clearTimerSnapshot() {
  try {
    localStorage.removeItem(TIMER_STORAGE_KEY)
  } catch {
    /* Nothing to do: the snapshot will be overwritten next time. */
  }
}

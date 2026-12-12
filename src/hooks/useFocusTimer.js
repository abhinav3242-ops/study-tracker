/* ==========================================================================
   useFocusTimer
   Timestamp-based countdown for the focus timer. The remaining time is
   always derived from `endsAt`, never from counting ticks, so a throttled or
   background tab (and a full page refresh) cannot make the timer drift.
   ========================================================================== */

import { useCallback, useEffect, useRef, useState } from 'react'
import { getModeSeconds, getTimerMode } from '../data/defaults'
import {
  clearTimerSnapshot,
  loadTimerSnapshot,
  saveTimerSnapshot,
} from '../data/timerStorage'

const IDLE = 'idle'
const RUNNING = 'running'
const PAUSED = 'paused'
const COMPLETE = 'complete'

function createId(prefix) {
  const random =
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

  return `${prefix}_${random}`
}

/* Build the timer state from a stored snapshot, re-deriving the remaining
   time from the wall clock. A run that finished while the page was away
   resolves to "complete" with its session id still attached, so it is
   recorded exactly once when the view mounts. */
function restoreFromSnapshot(snapshot) {
  const base = {
    mode: snapshot.mode,
    totalSeconds: snapshot.totalSeconds,
    taskId: snapshot.taskId,
    subjectId: snapshot.subjectId,
  }

  if (snapshot.status === RUNNING && snapshot.endsAt) {
    const remaining = Math.ceil((snapshot.endsAt - Date.now()) / 1000)

    if (remaining > 0) {
      return {
        ...base,
        status: RUNNING,
        remainingSeconds: remaining,
        endsAt: snapshot.endsAt,
        startedAt: snapshot.startedAt,
        sessionId: snapshot.sessionId,
      }
    }

    return {
      ...base,
      status: COMPLETE,
      remainingSeconds: 0,
      endsAt: snapshot.endsAt,
      startedAt: snapshot.startedAt,
      sessionId: snapshot.sessionId,
    }
  }

  if (snapshot.status === PAUSED) {
    return {
      ...base,
      status: PAUSED,
      remainingSeconds: Math.min(
        snapshot.remainingSeconds,
        snapshot.totalSeconds,
      ),
      endsAt: null,
      startedAt: snapshot.startedAt,
      sessionId: snapshot.sessionId,
    }
  }

  return {
    ...base,
    status: IDLE,
    remainingSeconds: snapshot.totalSeconds,
    endsAt: null,
    startedAt: null,
    sessionId: null,
  }
}

function createIdleTimer(modeId, preferences, targets = {}) {
  const totalSeconds = getModeSeconds(modeId, preferences)

  return {
    mode: modeId,
    status: IDLE,
    totalSeconds,
    remainingSeconds: totalSeconds,
    endsAt: null,
    startedAt: null,
    sessionId: null,
    taskId: targets.taskId ?? null,
    subjectId: targets.subjectId ?? null,
  }
}

/* Only the fields that matter for recovery are persisted. While running,
   `remainingSeconds` is derived, so it is excluded: ticking never writes. */
function persistenceKey(timer) {
  return JSON.stringify({
    mode: timer.mode,
    status: timer.status,
    totalSeconds: timer.totalSeconds,
    remainingSeconds:
      timer.status === RUNNING ? null : timer.remainingSeconds,
    endsAt: timer.endsAt,
    startedAt: timer.startedAt,
    sessionId: timer.sessionId,
    taskId: timer.taskId,
    subjectId: timer.subjectId,
  })
}

export function useFocusTimer({ preferences, onComplete }) {
  const [timer, setTimer] = useState(() => {
    const snapshot = loadTimerSnapshot()

    return snapshot
      ? restoreFromSnapshot(snapshot)
      : createIdleTimer('focus', preferences)
  })

  const onCompleteRef = useRef(onComplete)
  const savedKeyRef = useRef(null)
  const completionFiredRef = useRef(null)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  /* Persist on real transitions only. Idle and complete states need no
     snapshot: there is nothing to recover. */
  useEffect(() => {
    const key = persistenceKey(timer)

    if (key === savedKeyRef.current) {
      return
    }

    savedKeyRef.current = key

    if (timer.status === IDLE || timer.status === COMPLETE) {
      clearTimerSnapshot()
    } else {
      saveTimerSnapshot(timer)
    }
  }, [timer])

  /* One interval while running. Every tick recomputes from `endsAt`, so a
     throttled tab only delays the visual update, never the remaining time. */
  useEffect(() => {
    if (timer.status !== RUNNING) {
      return undefined
    }

    const endsAt = timer.endsAt

    const tick = () => {
      const remaining = Math.ceil((endsAt - Date.now()) / 1000)

      setTimer((current) => {
        if (current.status !== RUNNING || current.endsAt !== endsAt) {
          return current
        }

        if (remaining <= 0) {
          return { ...current, status: COMPLETE, remainingSeconds: 0 }
        }

        return current.remainingSeconds === remaining
          ? current
          : { ...current, remainingSeconds: remaining }
      })
    }

    tick()

    const intervalId = window.setInterval(tick, 250)

    /* Coming back to the tab (or the window) recomputes immediately instead
       of waiting for the next throttled interval. */
    const handleVisibility = () => {
      if (!document.hidden) {
        tick()
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('focus', tick)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('focus', tick)
    }
  }, [timer.status, timer.endsAt])

  /* Fire completion exactly once per session id, after React has settled the
     final state. Refresh recovery goes through the same path. */
  useEffect(() => {
    if (timer.status !== COMPLETE || !timer.sessionId) {
      return
    }

    if (completionFiredRef.current === timer.sessionId) {
      return
    }

    completionFiredRef.current = timer.sessionId
    onCompleteRef.current(timer)
  }, [timer])

  const start = useCallback(() => {
    setTimer((current) => {
      if (current.status === RUNNING) {
        return current
      }

      const now = Date.now()
      const resuming = current.status === PAUSED
      const remainingSeconds = resuming
        ? current.remainingSeconds
        : getModeSeconds(current.mode, preferences)

      return {
        ...current,
        status: RUNNING,
        totalSeconds: resuming ? current.totalSeconds : remainingSeconds,
        remainingSeconds,
        endsAt: now + remainingSeconds * 1000,
        startedAt: resuming ? current.startedAt : now,
        sessionId: resuming ? current.sessionId : createId('session'),
      }
    })
  }, [preferences])

  const pause = useCallback(() => {
    setTimer((current) => {
      if (current.status !== RUNNING) {
        return current
      }

      const remainingSeconds = Math.max(
        0,
        Math.ceil((current.endsAt - Date.now()) / 1000),
      )

      return {
        ...current,
        status: PAUSED,
        remainingSeconds,
        endsAt: null,
      }
    })
  }, [])

  const resume = useCallback(() => start(), [start])

  /* Discard the run without recording it. Targets are kept so the same
     task can be retried straight away. */
  const reset = useCallback(() => {
    setTimer((current) =>
      createIdleTimer(current.mode, preferences, current),
    )
  }, [preferences])

  const setMode = useCallback(
    (modeId) => {
      const mode = getTimerMode(modeId)

      setTimer((current) => {
        if (
          current.mode === mode.id ||
          current.status === RUNNING ||
          current.status === PAUSED
        ) {
          return current
        }

        return createIdleTimer(mode.id, preferences, current)
      })
    },
    [preferences],
  )

  /* Associate the next session with a task/subject. Locked once a run has
     started so the recorded session keeps the labels it began with. */
  const setTargets = useCallback((patch) => {
    setTimer((current) => {
      if (current.status === RUNNING || current.status === PAUSED) {
        return current
      }

      return {
        ...current,
        taskId: patch.taskId !== undefined ? patch.taskId : current.taskId,
        subjectId:
          patch.subjectId !== undefined ? patch.subjectId : current.subjectId,
      }
    })
  }, [])

  const modeSeconds = getModeSeconds(timer.mode, preferences)

  return {
    timer,
    isRunning: timer.status === RUNNING,
    isPaused: timer.status === PAUSED,
    isComplete: timer.status === COMPLETE,
    isLocked: timer.status === RUNNING || timer.status === PAUSED,
    secondsRemaining:
      timer.status === COMPLETE
        ? 0
        : timer.status === RUNNING || timer.status === PAUSED
          ? timer.remainingSeconds
          : modeSeconds,
    totalSeconds: timer.status === IDLE ? modeSeconds : timer.totalSeconds,
    start,
    pause,
    resume,
    reset,
    setMode,
    setTargets,
  }
}

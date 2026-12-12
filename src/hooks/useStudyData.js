/* ==========================================================================
   useStudyData
   The app's single source of truth for tasks, subjects and preferences.
   Components read data from here and call the actions below to change it.
   Every change is saved to localStorage automatically.
   ========================================================================== */

import { useCallback, useEffect, useState } from 'react'
import {
  GENERAL_SUBJECT_ID,
  SUBJECT_COLORS,
} from '../data/defaults'
import { loadState, saveState } from '../data/storage'
import { toDateKey } from '../utils/dates'

function createId(prefix) {
  const random =
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

  return `${prefix}_${random}`
}

export function useStudyData() {
  const [data, setData] = useState(loadState)

  useEffect(() => {
    saveState(data)
  }, [data])

  const addTask = useCallback((draft = {}) => {
    const task = {
      id: createId('task'),
      title: draft.title?.trim() || 'Untitled task',
      notes: draft.notes?.trim() || '',
      subjectId: draft.subjectId || GENERAL_SUBJECT_ID,
      priority: draft.priority || 'medium',
      date: draft.date || toDateKey(),
      completed: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
    }

    setData((current) => ({
      ...current,
      tasks: [...current.tasks, task],
    }))

    return task
  }, [])

  const updateTask = useCallback((id, patch) => {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === id ? { ...task, ...patch, id: task.id } : task,
      ),
    }))
  }, [])

  const deleteTask = useCallback((id) => {
    setData((current) => ({
      ...current,
      tasks: current.tasks.filter((task) => task.id !== id),
    }))
  }, [])

  const toggleTask = useCallback((id) => {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              completedAt: task.completed ? null : new Date().toISOString(),
            }
          : task,
      ),
    }))
  }, [])

  const addSubject = useCallback((draft = {}) => {
    const subject = {
      id: createId('subject'),
      name: draft.name?.trim() || 'New subject',
      color: draft.color || SUBJECT_COLORS[0],
    }

    setData((current) => ({
      ...current,
      subjects: [...current.subjects, subject],
    }))

    return subject
  }, [])

  const updateSubject = useCallback((id, patch) => {
    setData((current) => ({
      ...current,
      subjects: current.subjects.map((subject) =>
        subject.id === id
          ? { ...subject, ...patch, id: subject.id }
          : subject,
      ),
    }))
  }, [])

  const deleteSubject = useCallback((id) => {
    if (id === GENERAL_SUBJECT_ID) {
      return
    }

    setData((current) => ({
      ...current,
      subjects: current.subjects.filter((subject) => subject.id !== id),
      /* Move any remaining tasks to General instead of losing them. */
      tasks: current.tasks.map((task) =>
        task.subjectId === id
          ? { ...task, subjectId: GENERAL_SUBJECT_ID }
          : task,
      ),
    }))
  }, [])

  const setPreference = useCallback((key, value) => {
    setData((current) => ({
      ...current,
      preferences: { ...current.preferences, [key]: value },
    }))
  }, [])

  /* Record a finished focus session. The id doubles as a dedupe key, so a
     completion that fires twice (Strict Mode, two tabs, refresh recovery)
     can never create two entries. */
  const addSession = useCallback((draft = {}) => {
    if (
      !draft.id ||
      typeof draft.startedAt !== 'string' ||
      typeof draft.endedAt !== 'string'
    ) {
      return
    }

    const durationSeconds = Math.round(Number(draft.durationSeconds))

    if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
      return
    }

    setData((current) => {
      if (current.sessions.some((session) => session.id === draft.id)) {
        return current
      }

      const session = {
        id: String(draft.id),
        mode:
          draft.mode === 'shortBreak' || draft.mode === 'longBreak'
            ? draft.mode
            : 'focus',
        status: draft.status === 'interrupted' ? 'interrupted' : 'completed',
        startedAt: draft.startedAt,
        endedAt: draft.endedAt,
        durationSeconds,
        taskId: draft.taskId ?? null,
        subjectId: draft.subjectId ?? null,
      }

      return { ...current, sessions: [session, ...current.sessions] }
    })
  }, [])

  return {
    ...data,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    addSubject,
    updateSubject,
    deleteSubject,
    addSession,
    setPreference,
  }
}

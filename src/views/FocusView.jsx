/* ==========================================================================
   FocusView
   Stage 08: a focus timer with task/subject targeting, persistent session
   history and study-time statistics.
   ========================================================================== */

import { useCallback, useMemo, useState } from 'react'
import FocusTargets from '../components/focus/FocusTargets'
import FocusTimer from '../components/focus/FocusTimer'
import SessionHistory from '../components/focus/SessionHistory'
import StudyStats from '../components/focus/StudyStats'
import SubjectStudyTime from '../components/focus/SubjectStudyTime'
import TimerSettings from '../components/focus/TimerSettings'
import { useFocusTimer } from '../hooks/useFocusTimer'
import {
  getStudyStats,
  getSubjectStudyTime,
  sortSessionsNewestFirst,
} from '../utils/sessions'

export default function FocusView({
  tasks,
  subjects,
  sessions,
  preferences,
  setPreference,
  addSession,
}) {
  /* Freeze "today" for the visit so every section agrees on the same date. */
  const [today] = useState(() => new Date())

  /* A finished focus run is recorded exactly once. Breaks are not study time
     and are never recorded; tasks are never marked complete from here. */
  const handleComplete = useCallback(
    (finished) => {
      if (finished.mode !== 'focus' || !finished.sessionId) {
        return
      }

      const endedAt = new Date(
        finished.endsAt ?? Date.now(),
      ).toISOString()
      const startedAt = new Date(
        finished.startedAt ??
          (finished.endsAt ?? Date.now()) - finished.totalSeconds * 1000,
      ).toISOString()

      addSession({
        id: finished.sessionId,
        mode: 'focus',
        status: 'completed',
        startedAt,
        endedAt,
        durationSeconds: finished.totalSeconds,
        taskId: finished.taskId,
        subjectId: finished.subjectId,
      })
    },
    [addSession],
  )

  const timer = useFocusTimer({ preferences, onComplete: handleComplete })

  const stats = useMemo(() => getStudyStats(sessions, today), [sessions, today])
  const subjectTimes = useMemo(
    () => getSubjectStudyTime(sessions, subjects),
    [sessions, subjects],
  )
  const history = useMemo(
    () => sortSessionsNewestFirst(sessions),
    [sessions],
  )

  function startMode(modeId) {
    timer.setMode(modeId)
    timer.start()
  }

  return (
    <div className="focus-view">
      <div className="focus-hero">
        <FocusTimer
          timer={timer.timer}
          secondsRemaining={timer.secondsRemaining}
          totalSeconds={timer.totalSeconds}
          isLocked={timer.isLocked}
          onStart={timer.start}
          onPause={timer.pause}
          onResume={timer.resume}
          onReset={timer.reset}
          onModeChange={timer.setMode}
          onStartMode={startMode}
        />

        <div className="focus-side">
          <FocusTargets
            timer={timer.timer}
            tasks={tasks}
            subjects={subjects}
            onTargets={timer.setTargets}
          />
          <TimerSettings
            preferences={preferences}
            setPreference={setPreference}
          />
        </div>
      </div>

      <StudyStats stats={stats} />

      <div className="focus-grid">
        <SessionHistory sessions={history} tasks={tasks} subjects={subjects} />
        <SubjectStudyTime rows={subjectTimes} />
      </div>
    </div>
  )
}

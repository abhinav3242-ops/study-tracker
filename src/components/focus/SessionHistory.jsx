/* ==========================================================================
   SessionHistory
   A readable list of recorded focus sessions: date, start time, duration,
   subject, associated task and status.
   ========================================================================== */

import { History } from 'lucide-react'
import SubjectChip from '../ui/SubjectChip'
import {
  formatSessionDate,
  formatSessionMonth,
  formatSessionTime,
  formatStudyTime,
  getSessionDay,
} from '../../utils/sessions'

export default function SessionHistory({ sessions, tasks, subjects }) {
  const hasSessions = sessions.length > 0

  return (
    <section className="focus-panel" aria-labelledby="focus-history-title">
      <header className="focus-panel__head">
        <h2 className="focus-panel__title" id="focus-history-title">
          Session history
        </h2>
        <p className="focus-panel__hint">
          {hasSessions
            ? `${sessions.length} ${sessions.length === 1 ? 'session' : 'sessions'}`
            : 'Completed focus sessions'}
        </p>
      </header>

      {hasSessions ? (
        <ul className="session-list">
          {sessions.map((session) => {
            const task = tasks.find((item) => item.id === session.taskId)
            const subject = subjects.find(
              (item) => item.id === session.subjectId,
            )

            return (
              <li className="session-row" key={session.id}>
                <span className="session-row__date" aria-hidden="true">
                  <span className="session-row__day">
                    {getSessionDay(session)}
                  </span>
                  <span className="session-row__month">
                    {formatSessionMonth(session)}
                  </span>
                </span>

                <div className="session-row__body">
                  <p className="session-row__title">
                    {task ? task.title : 'Focus session'}
                  </p>
                  <p className="session-row__meta">
                    <span>{formatSessionDate(session)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatSessionTime(session)}</span>
                    {subject && <SubjectChip subject={subject} />}
                  </p>
                </div>

                <div className="session-row__side">
                  <span className="session-row__duration">
                    {formatStudyTime(session.durationSeconds)}
                  </span>
                  <span className={`session-status session-status--${session.status}`}>
                    {session.status === 'interrupted'
                      ? 'Interrupted'
                      : 'Completed'}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="focus-empty">
          <span className="focus-empty__icon" aria-hidden="true">
            <History size={20} strokeWidth={1.7} />
          </span>
          <p>
            <strong>No study sessions yet.</strong>
            Finish a focus session and it will appear here with its date,
            duration and subject.
          </p>
        </div>
      )}
    </section>
  )
}

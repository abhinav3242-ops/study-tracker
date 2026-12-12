/* ==========================================================================
   SubjectStudyTime
   Completed focus time grouped by subject, with a relative bar per row.
   ========================================================================== */

import ProgressBar from '../progress/ProgressBar'
import { formatStudyTime } from '../../utils/sessions'

export default function SubjectStudyTime({ rows }) {
  const maxSeconds = rows.reduce(
    (max, row) => Math.max(max, row.seconds),
    0,
  )

  return (
    <section className="focus-panel" aria-labelledby="focus-subjects-title">
      <header className="focus-panel__head">
        <h2 className="focus-panel__title" id="focus-subjects-title">
          Time by subject
        </h2>
        <p className="focus-panel__hint">Completed sessions</p>
      </header>

      {rows.length === 0 ? (
        <p className="focus-panel__empty">
          No study time recorded yet. Your first finished focus session will
          show up here.
        </p>
      ) : (
        <ul className="study-subject-list">
          {rows.map((row) => (
            <li className="study-subject" key={row.id}>
              <div className="study-subject__head">
                <span
                  className="study-subject__dot"
                  style={{ '--subject-color': `var(--${row.color})` }}
                  aria-hidden="true"
                />
                <span className="study-subject__name">{row.name}</span>
                <span className="study-subject__time">
                  {formatStudyTime(row.seconds)}
                </span>
              </div>
              <ProgressBar
                percent={maxSeconds > 0 ? (row.seconds / maxSeconds) * 100 : 0}
                color={row.color}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

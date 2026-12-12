import { CalendarDays } from 'lucide-react'
import { PRIORITY_LEVELS } from '../../data/defaults'
import { formatDueDate } from '../../utils/dates'
import SubjectChip from '../ui/SubjectChip'

/* Compact deadline list: overdue tasks first (they sort before upcoming
   dates), each row showing title, subject, priority and due date. */
export default function DeadlineList({ deadlines, subjects, hiddenCount }) {
  const subjectById = new Map(subjects.map((subject) => [subject.id, subject]))

  if (deadlines.length === 0) {
    return (
      <p className="progress-empty">
        Nothing scheduled. Add a due date to a task and it will appear here.
      </p>
    )
  }

  return (
    <>
      <ul className="deadline-list">
        {deadlines.map((task) => {
          const subject = subjectById.get(task.subjectId) ?? subjects[0]
          const priority =
            PRIORITY_LEVELS.find((level) => level.id === task.priority) ??
            PRIORITY_LEVELS[1]

          return (
            <li
              key={task.id}
              className={`deadline${task.overdue ? ' is-overdue' : ''}`}
            >
              <div className="deadline__body">
                <p className="deadline__title">{task.title}</p>

                <div className="deadline__meta">
                  {subject && <SubjectChip subject={subject} />}

                  <span className={`priority priority--${priority.tone}`}>
                    {priority.label}
                  </span>
                </div>
              </div>

              <span className="deadline__date">
                <CalendarDays size={12} strokeWidth={1.8} aria-hidden="true" />
                {formatDueDate(task.date)}
                {task.overdue && (
                  <span className="deadline__flag">Overdue</span>
                )}
              </span>
            </li>
          )
        })}
      </ul>

      {hiddenCount > 0 && (
        <p className="progress-empty">
          {hiddenCount} more {hiddenCount === 1 ? 'task' : 'tasks'} scheduled.
        </p>
      )}
    </>
  )
}

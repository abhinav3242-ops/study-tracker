/* ==========================================================================
   CalendarTask
   A compact task chip for one day of the week grid. The checkbox toggles
   completion, the title opens the shared task form, and a dot carries the
   priority. The subject colour is passed in as a CSS variable so the chip
   matches the rest of the app in both themes.
   ========================================================================== */

import { Check } from 'lucide-react'
import { PRIORITY_LEVELS } from '../../data/defaults'
import { isOverdue } from '../../utils/dates'

export default function CalendarTask({ task, subject, onToggle, onEdit }) {
  const priority =
    PRIORITY_LEVELS.find((level) => level.id === task.priority) ??
    PRIORITY_LEVELS[1]
  const overdue = !task.completed && isOverdue(task.date)
  const toggleLabel = task.completed
    ? `Mark "${task.title}" as not finished`
    : `Mark "${task.title}" as finished`

  const classes = [
    'calendar-task',
    task.completed ? 'is-completed' : '',
    overdue ? 'is-overdue' : '',
    task.priority === 'high' ? 'is-high' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <li
      className={classes}
      style={{ '--subject-color': `var(--${subject.color})` }}
    >
      <button
        type="button"
        className="calendar-task__check"
        aria-pressed={task.completed}
        aria-label={toggleLabel}
        title={task.completed ? 'Mark as not finished' : 'Mark as finished'}
        onClick={() => onToggle(task.id)}
      >
        <Check size={11} strokeWidth={3} aria-hidden="true" />
      </button>

      <button
        type="button"
        className="calendar-task__title"
        title={`Edit "${task.title}"`}
        onClick={() => onEdit(task)}
      >
        {task.title}
      </button>

      <span
        className={`calendar-task__priority calendar-task__priority--${priority.tone}`}
        title={`${priority.label} priority`}
      >
        <span className="sr-only">{priority.label} priority</span>
      </span>
    </li>
  )
}

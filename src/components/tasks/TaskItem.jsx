import { CalendarDays, Check, Pencil, Trash2 } from 'lucide-react'
import { PRIORITY_LEVELS } from '../../data/defaults'
import { formatDueDate, isOverdue } from '../../utils/dates'
import SubjectChip from '../ui/SubjectChip'

export default function TaskItem({
  task,
  subject,
  onToggle,
  onEdit,
  onDelete,
}) {
  const priority =
    PRIORITY_LEVELS.find((level) => level.id === task.priority) ??
    PRIORITY_LEVELS[1]
  const overdue = !task.completed && isOverdue(task.date)
  const toggleLabel = task.completed
    ? `Mark "${task.title}" as not finished`
    : `Mark "${task.title}" as finished`

  return (
    <li className={`task-item${task.completed ? ' is-completed' : ''}`}>
      <label className="task-check">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
        <span className="task-check__box" aria-hidden="true">
          <Check size={13} strokeWidth={3} />
        </span>
        <span className="sr-only">{toggleLabel}</span>
      </label>

      <div className="task-item__body">
        <p className="task-item__title">{task.title}</p>

        <div className="task-item__meta">
          <SubjectChip subject={subject} />

          <span
            className={`task-item__date${overdue ? ' is-overdue' : ''}`}
          >
            <CalendarDays size={12} strokeWidth={1.8} aria-hidden="true" />
            {formatDueDate(task.date)}
            {overdue && <span className="task-item__overdue">Overdue</span>}
          </span>

          <span className={`priority priority--${priority.tone}`}>
            {priority.label}
          </span>
        </div>
      </div>

      <div className="task-item__actions">
        <button
          type="button"
          className="task-action"
          aria-label={`Edit "${task.title}"`}
          title="Edit task"
          onClick={() => onEdit(task)}
        >
          <Pencil size={15} strokeWidth={1.8} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="task-action task-action--danger"
          aria-label={`Delete "${task.title}"`}
          title="Delete task"
          onClick={() => onDelete(task)}
        >
          <Trash2 size={15} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}

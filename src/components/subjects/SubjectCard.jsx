import { Lock, Pencil, Trash2 } from 'lucide-react'
import { GENERAL_SUBJECT_ID } from '../../data/defaults'

export default function SubjectCard({
  subject,
  taskCount,
  onEdit,
  onDelete,
}) {
  const isGeneral = subject.id === GENERAL_SUBJECT_ID
  const taskLabel =
    taskCount === 0
      ? 'No tasks yet'
      : `${taskCount} ${taskCount === 1 ? 'task' : 'tasks'}`

  return (
    <li
      className="subject-card"
      style={{ '--subject-color': `var(--${subject.color})` }}
    >
      <span className="subject-card__bar" aria-hidden="true" />

      <div className="subject-card__head">
        <span className="subject-card__dot" aria-hidden="true" />
        {isGeneral && <span className="subject-card__badge">Fallback</span>}
      </div>

      <div className="subject-card__body">
        <h2>{subject.name}</h2>
        <p className="subject-card__count">{taskLabel}</p>
      </div>

      <div className="subject-card__actions">
        <button
          type="button"
          className="subject-action"
          aria-label={`Edit "${subject.name}"`}
          title="Edit subject"
          onClick={() => onEdit(subject)}
        >
          <Pencil size={14} strokeWidth={1.8} aria-hidden="true" />
          Edit
        </button>

        {isGeneral ? (
          <span
            className="subject-card__lock"
            title="General can't be deleted"
          >
            <Lock size={13} strokeWidth={1.8} aria-hidden="true" />
            Protected
          </span>
        ) : (
          <button
            type="button"
            className="subject-action subject-action--danger"
            aria-label={`Delete "${subject.name}"`}
            title="Delete subject"
            onClick={() => onDelete(subject)}
          >
            <Trash2 size={14} strokeWidth={1.8} aria-hidden="true" />
            Delete
          </button>
        )}
      </div>
    </li>
  )
}

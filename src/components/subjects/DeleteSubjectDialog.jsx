import { AlertTriangle, Trash2 } from 'lucide-react'
import Modal from '../ui/Modal'

/* Deleting a subject never deletes its tasks. The copy tells the person
   exactly how many tasks will move to General before they confirm. */
export default function DeleteSubjectDialog({
  subject,
  taskCount = 0,
  onClose,
  onConfirm,
}) {
  const titleId = 'delete-subject-dialog-title'
  const descriptionId = 'delete-subject-dialog-description'
  const taskLabel = taskCount === 1 ? '1 task' : `${taskCount} tasks`

  return (
    <Modal
      open={Boolean(subject)}
      onClose={onClose}
      labelledBy={titleId}
      describedBy={descriptionId}
      className="dialog--confirm"
    >
      <div className="confirm-dialog">
        <div className="dialog__icon dialog__icon--danger" aria-hidden="true">
          <AlertTriangle size={22} strokeWidth={1.7} />
        </div>

        <h2 className="dialog__title" id={titleId}>
          Delete this subject?
        </h2>
        <p className="dialog__description" id={descriptionId}>
          {subject ? (
            <>
              <strong>&ldquo;{subject.name}&rdquo;</strong> will be removed from
              this device. This cannot be undone.{' '}
              {taskCount > 0
                ? `${taskLabel} will move to General so nothing is lost.`
                : 'It has no tasks attached.'}
            </>
          ) : (
            'This subject will be removed from this device.'
          )}
        </p>

        <div className="dialog__actions">
          <button
            type="button"
            className="button button--secondary"
            data-autofocus
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="button button--danger"
            onClick={onConfirm}
          >
            <Trash2 size={16} strokeWidth={1.9} aria-hidden="true" />
            Delete subject
          </button>
        </div>
      </div>
    </Modal>
  )
}

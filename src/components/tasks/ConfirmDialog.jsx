import { AlertTriangle, Trash2 } from 'lucide-react'
import Modal from '../ui/Modal'

export default function ConfirmDialog({ task, onClose, onConfirm }) {
  const titleId = 'delete-dialog-title'
  const descriptionId = 'delete-dialog-description'

  return (
    <Modal
      open={Boolean(task)}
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
          Delete this task?
        </h2>
        <p className="dialog__description" id={descriptionId}>
          {task ? (
            <>
              <strong>&ldquo;{task.title}&rdquo;</strong> will be removed from
              this device. This cannot be undone.
            </>
          ) : (
            'This task will be removed from this device.'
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
            Delete task
          </button>
        </div>
      </div>
    </Modal>
  )
}

/* ==========================================================================
   SubjectFormDialog
   One form for creating and editing subjects. Keeping both modes together
   means the fields, validation and colour picker always behave the same way.
   ========================================================================== */

import { useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import {
  SUBJECT_COLOR_OPTIONS,
  SUBJECT_COLORS,
} from '../../data/defaults'
import {
  isSubjectNameTaken,
  normaliseSubjectName,
} from '../../utils/subjects'
import Modal from '../ui/Modal'

const NAME_MAX_LENGTH = 40

function resolveInitialValues(subject) {
  return {
    name: subject?.name ?? '',
    color: SUBJECT_COLORS.includes(subject?.color)
      ? subject.color
      : SUBJECT_COLORS[0],
  }
}

export default function SubjectFormDialog({
  open,
  subject,
  subjects,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(() => resolveInitialValues(subject))
  const [nameError, setNameError] = useState('')
  const nameRef = useRef(null)

  function updateName(value) {
    setValues((current) => ({ ...current, name: value }))
    if (nameError) {
      setNameError('')
    }
  }

  function validate(name) {
    if (!name) {
      return 'Enter a name for this subject.'
    }

    if (name.length > NAME_MAX_LENGTH) {
      return `Keep the name under ${NAME_MAX_LENGTH} characters.`
    }

    if (isSubjectNameTaken(name, subjects, subject?.id)) {
      return 'A subject with this name already exists.'
    }

    return ''
  }

  function handleSubmit(event) {
    event.preventDefault()

    const name = normaliseSubjectName(values.name)
    const error = validate(name)
    setNameError(error)

    if (error) {
      nameRef.current?.focus()
      return
    }

    onSubmit({ name, color: values.color })
  }

  const isEditing = Boolean(subject)
  const titleId = 'subject-dialog-title'
  const descriptionId = 'subject-dialog-description'

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      describedBy={descriptionId}
      className="dialog--form"
    >
      <form className="subject-form" onSubmit={handleSubmit} noValidate>
        <header className="dialog__head">
          <div>
            <p className="dialog__eyebrow">
              {isEditing ? 'Update subject' : 'New subject'}
            </p>
            <h2 className="dialog__title" id={titleId}>
              {isEditing ? 'Edit subject' : 'Add a subject'}
            </h2>
            <p className="dialog__description" id={descriptionId}>
              {isEditing
                ? 'Change the name or colour, then save your changes.'
                : 'Give this subject a clear name and a colour you can spot at a glance.'}
            </p>
          </div>

          <button
            type="button"
            className="dialog__close"
            aria-label="Close dialog"
            title="Close"
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        <div className="subject-form__body">
          <div className={`field${nameError ? ' field--invalid' : ''}`}>
            <label className="field__label" htmlFor="subject-name">
              Subject name
            </label>
            <input
              className="input"
              id="subject-name"
              name="name"
              type="text"
              ref={nameRef}
              data-autofocus
              value={values.name}
              maxLength={NAME_MAX_LENGTH}
              placeholder="e.g. Biology"
              autoComplete="off"
              aria-invalid={Boolean(nameError)}
              aria-describedby={
                nameError ? 'subject-name-error' : 'subject-name-hint'
              }
              onChange={(event) => updateName(event.target.value)}
            />
            {nameError ? (
              <p className="field__error" id="subject-name-error" role="alert">
                {nameError}
              </p>
            ) : (
              <p className="field__hint" id="subject-name-hint">
                This is the name shown on tasks and filters.
              </p>
            )}
          </div>

          <fieldset className="field field--fieldset">
            <legend className="field__label">Colour</legend>
            <div className="subject-colors">
              {SUBJECT_COLOR_OPTIONS.map((option) => (
                <label className="subject-color-option" key={option.id}>
                  <input
                    type="radio"
                    name="subject-color"
                    value={option.id}
                    checked={values.color === option.id}
                    onChange={() =>
                      setValues((current) => ({
                        ...current,
                        color: option.id,
                      }))
                    }
                  />
                  <span
                    className="subject-color-option__swatch"
                    style={{ '--subject-color': `var(--${option.id})` }}
                    aria-hidden="true"
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>
                  <span className="subject-color-option__label">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
            <p className="field__hint">
              This colour marks the subject throughout the planner.
            </p>
          </fieldset>
        </div>

        <footer className="dialog__actions">
          <button
            type="button"
            className="button button--secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="button button--primary">
            <Check size={17} strokeWidth={2} aria-hidden="true" />
            {isEditing ? 'Save changes' : 'Create subject'}
          </button>
        </footer>
      </form>
    </Modal>
  )
}

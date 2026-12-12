/* ==========================================================================
   TaskFormDialog
   Create or edit a task. The same form is reused for both so the fields,
   validation and keyboard behaviour always stay in sync.
   ========================================================================== */

import { useRef, useState } from 'react'
import { CalendarDays, Check, ChevronDown, X } from 'lucide-react'
import { GENERAL_SUBJECT_ID, PRIORITY_LEVELS } from '../../data/defaults'
import { parseDateKey, toDateKey } from '../../utils/dates'
import Modal from '../ui/Modal'

const TITLE_MAX_LENGTH = 120

/* The General subject is the safe home for tasks whose subject no longer
   exists, so fall back to it when needed. */
function getFallbackSubjectId(subjects) {
  return subjects.some((subject) => subject.id === GENERAL_SUBJECT_ID)
    ? GENERAL_SUBJECT_ID
    : (subjects[0]?.id ?? GENERAL_SUBJECT_ID)
}

/* Work out the first values for the form. Editing uses the saved task;
   creating starts with an empty draft, prefilled with `defaultDate` when the
   caller picked a day (for example, from the calendar). Invalid stored values
   fall back to safe defaults so the form can never open with a broken
   selection. */
function resolveInitialValues(task, subjects, defaultDate, allowEmptyDate) {
  const subjectExists = subjects.some(
    (subject) => subject.id === task?.subjectId,
  )
  const priorityExists = PRIORITY_LEVELS.some(
    (level) => level.id === task?.priority,
  )

  let date = defaultDate || toDateKey()

  if (task) {
    date = allowEmptyDate ? (task.date ?? '') : task.date || toDateKey()
  }

  return {
    title: task?.title ?? '',
    subjectId: subjectExists ? task.subjectId : getFallbackSubjectId(subjects),
    date,
    priority: priorityExists ? task.priority : 'medium',
  }
}

export default function TaskFormDialog({
  open,
  task,
  subjects,
  defaultDate,
  allowEmptyDate = false,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(() =>
    resolveInitialValues(task, subjects, defaultDate, allowEmptyDate),
  )
  const [errors, setErrors] = useState({})
  const titleRef = useRef(null)
  const dateRef = useRef(null)

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }))

    setErrors((current) => {
      if (!current[field]) {
        return current
      }

      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function validate() {
    const nextErrors = {}
    const title = values.title.trim()

    if (!title) {
      nextErrors.title = 'Enter a title so you know what this task is for.'
    } else if (title.length > TITLE_MAX_LENGTH) {
      nextErrors.title = `Keep the title under ${TITLE_MAX_LENGTH} characters.`
    }

    if (!values.date) {
      if (!allowEmptyDate) {
        nextErrors.date = 'Choose a due date.'
      }
    } else if (!parseDateKey(values.date)) {
      nextErrors.date = 'Choose a valid due date.'
    }

    return nextErrors
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = validate()
    setErrors(nextErrors)

    if (nextErrors.title) {
      titleRef.current?.focus()
      return
    }

    if (nextErrors.date) {
      dateRef.current?.focus()
      return
    }

    const subjectId = subjects.some(
      (subject) => subject.id === values.subjectId,
    )
      ? values.subjectId
      : getFallbackSubjectId(subjects)

    onSubmit({
      title: values.title.trim(),
      subjectId,
      date: values.date,
      priority: values.priority,
    })
  }

  const isEditing = Boolean(task)
  const titleId = 'task-dialog-title'
  const descriptionId = 'task-dialog-description'

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      describedBy={descriptionId}
      className="dialog--form"
    >
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <header className="dialog__head">
          <div>
            <p className="dialog__eyebrow">
              {isEditing ? 'Update task' : 'New task'}
            </p>
            <h2 className="dialog__title" id={titleId}>
              {isEditing ? 'Edit task' : 'Add a task'}
            </h2>
            <p className="dialog__description" id={descriptionId}>
              {isEditing
                ? 'Adjust the details below, then save your changes.'
                : 'Keep it clear and specific — small steps are easier to start.'}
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

        <div className="task-form__body">
          <div
            className={`field${errors.title ? ' field--invalid' : ''}`}
          >
            <label className="field__label" htmlFor="task-title">
              Task title
            </label>
            <input
              className="input"
              id="task-title"
              name="title"
              type="text"
              ref={titleRef}
              data-autofocus
              value={values.title}
              maxLength={TITLE_MAX_LENGTH}
              placeholder="e.g. Revise chapter 4"
              autoComplete="off"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              onChange={(event) => updateField('title', event.target.value)}
            />
            {errors.title ? (
              <p className="field__error" id="task-title-error" role="alert">
                {errors.title}
              </p>
            ) : (
              <p className="field__hint">
                A short description of what you need to do.
              </p>
            )}
          </div>

          <div className="task-form__row">
            <div className="field">
              <label className="field__label" htmlFor="task-subject">
                Subject
              </label>
              <div className="select-wrap">
                <select
                  className="input select"
                  id="task-subject"
                  name="subject"
                  value={values.subjectId}
                  onChange={(event) =>
                    updateField('subjectId', event.target.value)
                  }
                >
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="select-wrap__icon"
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </div>
              <p className="field__hint">
                General is used when no subject fits.
              </p>
            </div>

            <div
              className={`field${errors.date ? ' field--invalid' : ''}`}
            >
              <label className="field__label" htmlFor="task-date">
                Due date
              </label>
              <div className="input-with-icon">
                <CalendarDays
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <input
                  className="input"
                  id="task-date"
                  name="date"
                  type="date"
                  ref={dateRef}
                  value={values.date}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={
                    errors.date ? 'task-date-error' : undefined
                  }
                  onChange={(event) => updateField('date', event.target.value)}
                />
              </div>
              {errors.date ? (
                <p className="field__error" id="task-date-error" role="alert">
                  {errors.date}
                </p>
              ) : (
                <p className="field__hint">
                  {allowEmptyDate
                    ? 'Leave empty to keep it unscheduled.'
                    : 'When you would like it finished.'}
                </p>
              )}
            </div>
          </div>

          <fieldset className="field field--fieldset">
            <legend className="field__label">Priority</legend>
            <div className="priority-options">
              {PRIORITY_LEVELS.map((level) => (
                <label className="priority-option" key={level.id}>
                  <input
                    type="radio"
                    name="priority"
                    value={level.id}
                    checked={values.priority === level.id}
                    onChange={() => updateField('priority', level.id)}
                  />
                  <span className="priority-option__pill">
                    <span
                      className="priority-option__dot"
                      aria-hidden="true"
                    />
                    {level.label}
                  </span>
                </label>
              ))}
            </div>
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
            {isEditing ? 'Save changes' : 'Create task'}
          </button>
        </footer>
      </form>
    </Modal>
  )
}

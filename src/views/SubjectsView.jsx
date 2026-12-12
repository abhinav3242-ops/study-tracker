import { useMemo, useState } from 'react'
import { BookOpen, Plus } from 'lucide-react'
import { GENERAL_SUBJECT_ID } from '../data/defaults'
import {
  countTasksBySubject,
  normaliseSubjectName,
} from '../utils/subjects'
import SubjectCard from '../components/subjects/SubjectCard'
import SubjectFormDialog from '../components/subjects/SubjectFormDialog'
import DeleteSubjectDialog from '../components/subjects/DeleteSubjectDialog'

export default function SubjectsView({
  subjects,
  tasks,
  addSubject,
  updateSubject,
  deleteSubject,
}) {
  const [formOpen, setFormOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState(null)
  const [subjectToDelete, setSubjectToDelete] = useState(null)

  const taskCounts = useMemo(() => countTasksBySubject(tasks), [tasks])

  const subjectLabel =
    subjects.length === 1 ? '1 subject' : `${subjects.length} subjects`
  const taskLabel = tasks.length === 1 ? '1 task' : `${tasks.length} tasks`

  function openCreateForm() {
    setEditingSubject(null)
    setFormOpen(true)
  }

  function openEditForm(subject) {
    setEditingSubject(subject)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingSubject(null)
  }

  function handleFormSubmit(draft) {
    const name = normaliseSubjectName(draft.name)

    if (editingSubject) {
      updateSubject(editingSubject.id, { name, color: draft.color })
    } else {
      addSubject({ name, color: draft.color })
    }

    closeForm()
  }

  function handleDeleteConfirm() {
    /* The hook and the card both protect General. This is a final guard so
       the action can never remove the fallback subject. */
    if (subjectToDelete && subjectToDelete.id !== GENERAL_SUBJECT_ID) {
      deleteSubject(subjectToDelete.id)
    }

    setSubjectToDelete(null)
  }

  const deleteTaskCount = subjectToDelete
    ? (taskCounts.get(subjectToDelete.id) ?? 0)
    : 0

  return (
    <div className="subjects-view">
      <section className="subject-toolbar" aria-label="Subject toolbar">
        <div>
          <p className="section-label">Subject library</p>
          <p className="subject-toolbar__summary" aria-live="polite">
            {subjectLabel} · {taskLabel}
          </p>
        </div>

        <button
          type="button"
          className="button button--primary subject-toolbar__add"
          onClick={openCreateForm}
        >
          <Plus size={17} strokeWidth={2} aria-hidden="true" />
          Add subject
        </button>
      </section>

      {subjects.length === 1 && (
        <section className="subject-hint" aria-labelledby="subject-hint-title">
          <div className="subject-hint__icon" aria-hidden="true">
            <BookOpen size={22} strokeWidth={1.7} />
          </div>
          <div className="subject-hint__copy">
            <h2 id="subject-hint-title">Add a subject to get organised</h2>
            <p>
              General is ready for tasks that do not fit anywhere else. Add
              your own subjects to group tasks and spot them at a glance.
            </p>
          </div>
          <button
            type="button"
            className="button button--secondary subject-hint__action"
            onClick={openCreateForm}
          >
            <Plus size={15} strokeWidth={1.9} aria-hidden="true" />
            Add subject
          </button>
        </section>
      )}

      <ul className="subject-grid" aria-label="Study subjects">
        {subjects.map((subject) => (
          <SubjectCard
            key={subject.id}
            subject={subject}
            taskCount={taskCounts.get(subject.id) ?? 0}
            onEdit={openEditForm}
            onDelete={setSubjectToDelete}
          />
        ))}
      </ul>

      <p className="view-note">
        Task counts include finished tasks. Deleting a subject keeps its tasks
        safe by moving them to General.
      </p>

      <SubjectFormDialog
        key={formOpen ? (editingSubject?.id ?? 'new') : 'closed'}
        open={formOpen}
        subject={editingSubject}
        subjects={subjects}
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <DeleteSubjectDialog
        subject={subjectToDelete}
        taskCount={deleteTaskCount}
        onClose={() => setSubjectToDelete(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

/* ==========================================================================
   Subject helpers
   Small pure functions shared by the subject form and the Subjects view.
   Keeping them here makes the rules easy to reuse and reason about.
   ========================================================================== */

/* Trim the outside and collapse repeated spaces inside, so "  Maths   Notes "
   and "Maths Notes" are treated as the same name. */
export function normaliseSubjectName(value) {
  return typeof value === 'string'
    ? value.trim().replace(/\s+/g, ' ')
    : ''
}

/* Duplicate names are ignored by letter case and by the subject currently
   being edited, so saving an unchanged name is always allowed. */
export function isSubjectNameTaken(name, subjects, ignoreId = null) {
  const target = normaliseSubjectName(name).toLowerCase()

  if (!target) {
    return false
  }

  return subjects.some(
    (subject) =>
      subject.id !== ignoreId &&
      normaliseSubjectName(subject.name).toLowerCase() === target,
  )
}

/* Count tasks once per render instead of filtering the whole task list again
   for every card. */
export function countTasksBySubject(tasks) {
  const counts = new Map()

  for (const task of tasks) {
    counts.set(task.subjectId, (counts.get(task.subjectId) ?? 0) + 1)
  }

  return counts
}

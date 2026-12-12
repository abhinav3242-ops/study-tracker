export default function SubjectChip({ subject }) {
  return (
    <span
      className="subject-chip"
      style={{ '--subject-color': `var(--${subject.color})` }}
    >
      <span className="subject-chip__dot" aria-hidden="true" />
      {subject.name}
    </span>
  )
}

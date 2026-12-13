export default function EmptyState({
  icon: Icon,
  label,
  title,
  description,
  children,
}) {
  return (
    <section className="empty-state">
      <div className="empty-state__copy">
        <p className="empty-state__label">{label}</p>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
        {children}
      </div>

      <div className="empty-state__art" aria-hidden="true">
        <Icon size={46} strokeWidth={1.25} />
      </div>
    </section>
  )
}

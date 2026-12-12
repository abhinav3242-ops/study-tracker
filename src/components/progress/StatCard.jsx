/* One headline number in the Progress overview. `tone` picks the accent
   colour: default, success, danger or accent. */
export default function StatCard({ icon: Icon, label, value, detail, tone }) {
  return (
    <article className={`stat-card${tone ? ` stat-card--${tone}` : ''}`}>
      <span className="stat-card__icon" aria-hidden="true">
        <Icon size={16} strokeWidth={1.8} />
      </span>
      <p className="stat-card__value">{value}</p>
      <p className="stat-card__label">{label}</p>
      {detail && <p className="stat-card__detail">{detail}</p>}
    </article>
  )
}

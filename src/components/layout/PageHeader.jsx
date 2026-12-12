import { CalendarDays } from 'lucide-react'
import { formatLongDate } from '../../utils/dates'

export default function PageHeader({ view }) {
  return (
    <header className="page-header">
      <div className="page-header__copy">
        <p className="eyebrow">{view.eyebrow}</p>
        <h1 className="page-title" tabIndex={-1}>
          {view.title}
        </h1>
        <p className="page-header__description">{view.description}</p>
      </div>

      <div className="page-header__meta">
        <span className="date-pill">
          <CalendarDays size={14} strokeWidth={1.8} aria-hidden="true" />
          {formatLongDate()}
        </span>
      </div>
    </header>
  )
}

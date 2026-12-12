/* Seven bars, one per day. Heights are relative to the busiest day, and the
   count above each bar is text rather than colour alone. */
export default function WeeklyChart({ days }) {
  const max = Math.max(1, ...days.map((day) => day.completed))

  return (
    <ul className="weekly-chart">
      {days.map((day) => {
        const height = day.completed === 0 ? 0 : (day.completed / max) * 100

        return (
          <li
            key={day.key}
            className={`weekly-chart__day${day.isToday ? ' is-today' : ''}`}
            aria-label={`${day.longLabel}: ${day.completed} ${day.completed === 1 ? 'task' : 'tasks'} completed`}
          >
            <span
              className="weekly-chart__count"
              aria-hidden="true"
            >
              {day.completed > 0 ? day.completed : ''}
            </span>

            <span className="weekly-chart__track" aria-hidden="true">
              <span
                className="weekly-chart__bar"
                style={{ height: `${height}%` }}
              />
            </span>

            <span className="weekly-chart__label" aria-hidden="true">
              {day.label}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

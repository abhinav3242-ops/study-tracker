/* ==========================================================================
   Date helpers
   Tasks store plain `YYYY-MM-DD` strings in local time, which avoids the
   classic bug where a date jumps back a day in certain timezones.
   ========================================================================== */

export function toDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function formatLongDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
}

/* Turn a `YYYY-MM-DD` key back into a local Date. Returns null for invalid
   keys so callers can fall back gracefully. */
export function parseDateKey(key) {
  if (typeof key !== 'string') {
    return null
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!match) {
    return null
  }

  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  )

  /* Reject impossible dates such as 2026-02-31, which Date would roll over
     into March. */
  return toDateKey(date) === key ? date : null
}

/* Friendly labels for task due dates: Today, Tomorrow, then a short date. */
export function formatDueDate(key, today = new Date()) {
  const date = parseDateKey(key)
  if (!date) {
    return 'No due date'
  }

  if (key === toDateKey(today)) {
    return 'Today'
  }

  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  if (key === toDateKey(tomorrow)) {
    return 'Tomorrow'
  }

  const options = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }

  if (date.getFullYear() !== today.getFullYear()) {
    options.year = 'numeric'
  }

  return new Intl.DateTimeFormat('en-GB', options).format(date)
}

export function isOverdue(key, today = new Date()) {
  if (!parseDateKey(key)) {
    return false
  }

  return key < toDateKey(today)
}

/* ==========================================================================
   Week helpers
   The calendar is Monday-first. Every helper works with local midnight dates
   so a day never shifts across timezones or daylight-saving changes.
   ========================================================================== */

/* The Monday that starts the week containing `date`. */
export function startOfWeek(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const daysSinceMonday = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - daysSinceMonday)

  return start
}

/* Add (or subtract) whole days without mutating the original date. */
export function addDays(date, amount) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  next.setDate(next.getDate() + amount)

  return next
}

const MONTH_NAME = new Intl.DateTimeFormat('en-GB', { month: 'long' })
const SHORT_MONTH_NAME = new Intl.DateTimeFormat('en-GB', { month: 'short' })

/* A readable label for the seven days starting at `start`, e.g.
   "8 – 14 December 2026" or "29 Dec – 4 Jan 2026". */
export function formatWeekRange(start) {
  const end = addDays(start, 6)

  if (start.getFullYear() !== end.getFullYear()) {
    return `${start.getDate()} ${SHORT_MONTH_NAME.format(start)} ${start.getFullYear()} – ${end.getDate()} ${SHORT_MONTH_NAME.format(end)} ${end.getFullYear()}`
  }

  if (start.getMonth() !== end.getMonth()) {
    return `${start.getDate()} ${SHORT_MONTH_NAME.format(start)} – ${end.getDate()} ${SHORT_MONTH_NAME.format(end)} ${end.getFullYear()}`
  }

  return `${start.getDate()} – ${end.getDate()} ${MONTH_NAME.format(start)} ${start.getFullYear()}`
}

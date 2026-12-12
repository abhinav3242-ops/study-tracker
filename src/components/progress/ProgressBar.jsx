/* A slim progress bar shared by the subject rows and the weekly goal.
   The surrounding row already spells out the numbers, so the bar itself is
   decorative for assistive tech. */
export default function ProgressBar({ percent, color }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)))

  return (
    <div
      className="progress-bar"
      aria-hidden="true"
      style={color ? { '--bar-color': `var(--${color})` } : undefined}
    >
      <span className="progress-bar__fill" style={{ width: `${value}%` }} />
    </div>
  )
}

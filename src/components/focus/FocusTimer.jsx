/* ==========================================================================
   FocusTimer
   The circular countdown, mode switcher, controls and completion
   celebration. The remaining fraction comes from useFocusTimer, which always
   derives it from a timestamp, so this component only renders.
   ========================================================================== */

import {
  Coffee,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react'
import { TIMER_MODES, getTimerMode } from '../../data/defaults'
import { formatClock } from '../../utils/sessions'

const HUNDRED = 100

export default function FocusTimer({
  timer,
  secondsRemaining,
  totalSeconds,
  isLocked,
  onStart,
  onPause,
  onResume,
  onReset,
  onModeChange,
  onStartMode,
}) {
  const mode = getTimerMode(timer.mode)
  const isRunning = timer.status === 'running'
  const isPaused = timer.status === 'paused'
  const isComplete = timer.status === 'complete'
  const isIdle = timer.status === 'idle'

  const safeTotal = Math.max(1, totalSeconds)
  const remaining = Math.max(0, Math.min(secondsRemaining, safeTotal))
  const percent = Math.round((remaining / safeTotal) * HUNDRED)
  const clock = formatClock(remaining)

  const ring = `conic-gradient(
    var(--timer-tone, var(--accent)) ${percent}%,
    var(--surface-soft) ${percent}% ${HUNDRED}%
  )`

  const statusLabel = isRunning
    ? 'In progress'
    : isPaused
      ? 'Paused'
      : isComplete
        ? 'Session complete'
        : 'Ready when you are'

  return (
    <section
      className="focus-timer"
      data-mode={timer.mode}
      aria-labelledby="focus-timer-title"
    >
      <h2 className="sr-only" id="focus-timer-title">
        {mode.label} timer
      </h2>

      <div className="focus-modes" role="group" aria-label="Session mode">
        {TIMER_MODES.map((item) => {
          const active = item.id === timer.mode

          return (
            <button
              type="button"
              key={item.id}
              className={`focus-mode${active ? ' is-active' : ''}`}
              aria-pressed={active}
              disabled={isLocked}
              onClick={() => onModeChange(item.id)}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div
        className="focus-dial"
        style={{ background: ring }}
        role="img"
        aria-label={`${percent}% of the ${mode.label.toLowerCase()} session remaining`}
      >
        <div className="focus-dial__center">
          <p className="focus-clock__mode">
            {isComplete ? (
              <>
                <Coffee size={14} strokeWidth={1.9} aria-hidden="true" />
                Session done
              </>
            ) : (
              mode.label
            )}
          </p>

          <p className="focus-clock" aria-label={`Time remaining: ${clock}`}>
            {clock}
          </p>

          <p className="focus-clock__status">{statusLabel}</p>
        </div>
      </div>

      <div className="focus-controls">
        {isIdle && (
          <button
            type="button"
            className="button button--primary focus-controls__main"
            onClick={onStart}
          >
            <Play size={19} strokeWidth={2} aria-hidden="true" />
            Start
          </button>
        )}

        {isRunning && (
          <button
            type="button"
            className="button button--secondary focus-controls__main"
            onClick={onPause}
          >
            <Pause size={19} strokeWidth={2} aria-hidden="true" />
            Pause
          </button>
        )}

        {isPaused && (
          <button
            type="button"
            className="button button--primary focus-controls__main"
            onClick={onResume}
          >
            <Play size={19} strokeWidth={2} aria-hidden="true" />
            Resume
          </button>
        )}

        {isComplete && (
          <button
            type="button"
            className="button button--primary focus-controls__main"
            onClick={onReset}
          >
            <Target size={19} strokeWidth={2} aria-hidden="true" />
            New session
          </button>
        )}

        {(isRunning || isPaused) && (
          <button
            type="button"
            className="button button--ghost focus-controls__reset"
            onClick={onReset}
          >
            <RotateCcw size={17} strokeWidth={2} aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      {isComplete && (
        <div className="focus-celebration" role="status">
          <span className="focus-celebration__icon" aria-hidden="true">
            <Sparkles size={20} strokeWidth={1.8} />
          </span>

          <div className="focus-celebration__copy">
            <p className="focus-celebration__title">
              {timer.mode === 'focus'
                ? 'Focus session complete'
                : 'Break complete'}
            </p>
            <p className="focus-celebration__text">
              {timer.mode === 'focus'
                ? 'Nice work. The session was saved to your history.'
                : 'You are recharged. Ready for another round?'}
            </p>
          </div>

          <div className="focus-celebration__actions">
            <button
              type="button"
              className="button button--secondary"
              onClick={() =>
                onStartMode(timer.mode === 'focus' ? 'shortBreak' : 'focus')
              }
            >
              {timer.mode === 'focus' ? 'Take a break' : 'Back to focus'}
            </button>
            <button type="button" className="button button--ghost" onClick={onReset}>
              Dismiss
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

import { useState } from 'react'
import { Sparkles, Target } from 'lucide-react'
import { getGoalProgress } from '../../utils/progress'
import ProgressBar from './ProgressBar'

/* Weekly completion goal: shows progress against the target, lets the user
   change it, and celebrates when the target is reached. */
export default function GoalCard({ goal, completedThisWeek, onChange }) {
  const [draft, setDraft] = useState(String(goal))
  const progress = getGoalProgress(goal, completedThisWeek)

  function handleSubmit(event) {
    event.preventDefault()

    const next = Number(draft)

    if (Number.isInteger(next) && next >= 1 && next <= 99) {
      onChange(next)
      setDraft(String(next))
    } else {
      setDraft(String(goal))
    }
  }

  const draftValue = Number(draft)
  const saveDisabled =
    !Number.isInteger(draftValue) ||
    draftValue < 1 ||
    draftValue > 99 ||
    draftValue === goal

  return (
    <div className="goal-card">
      <p className="goal-card__summary">
        <strong>
          {progress.completed} of {progress.target}
        </strong>{' '}
        tasks completed this week
      </p>

      <ProgressBar percent={progress.percent} color="subject-1" />

      <p className="goal-card__remaining">
        {progress.reached
          ? 'You reached your weekly goal.'
          : `${progress.remaining} ${progress.remaining === 1 ? 'task' : 'tasks'} to go.`}
      </p>

      {progress.reached && (
        <p className="goal-card__celebrate" role="status">
          <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" />
          Target reached. Nicely done.
        </p>
      )}

      <form className="goal-card__form" onSubmit={handleSubmit}>
        <label className="goal-card__label" htmlFor="weekly-goal">
          Weekly target
        </label>

        <div className="goal-card__controls">
          <span className="goal-card__input-wrap">
            <Target size={15} strokeWidth={1.8} aria-hidden="true" />
            <input
              id="weekly-goal"
              className="input goal-card__input"
              type="number"
              inputMode="numeric"
              min="1"
              max="99"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          </span>

          <button
            type="submit"
            className="button button--secondary goal-card__save"
            disabled={saveDisabled}
          >
            Save
          </button>
        </div>
      </form>
    </div>
  )
}

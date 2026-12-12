import { useState } from 'react'
import { TIMER_MODES } from '../../data/defaults'

function initialValues(preferences) {
  return Object.fromEntries(
    TIMER_MODES.map((mode) => [mode.id, String(preferences[mode.preferenceKey])]),
  )
}

export default function TimerSettings({ preferences, setPreference }) {
  const [values, setValues] = useState(() => initialValues(preferences))
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)

  function handleChange(modeId, value) {
    setValues((current) => ({ ...current, [modeId]: value }))
    setSaved(false)
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}
    const nextValues = {}

    for (const mode of TIMER_MODES) {
      const raw = values[mode.id].trim()
      const minutes = Number(raw)

      if (
        raw === '' ||
        !Number.isInteger(minutes) ||
        minutes < mode.minMinutes ||
        minutes > mode.maxMinutes
      ) {
        nextErrors[mode.id] = `Use a whole number from ${mode.minMinutes} to ${mode.maxMinutes}.`
        continue
      }

      nextValues[mode.id] = minutes
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setSaved(false)
      return
    }

    for (const mode of TIMER_MODES) {
      setPreference(mode.preferenceKey, nextValues[mode.id])
    }

    setSaved(true)
  }

  return (
    <section className="focus-panel" aria-labelledby="focus-settings-title">
      <header className="focus-panel__head">
        <h2 className="focus-panel__title" id="focus-settings-title">
          Durations
        </h2>
        <p className="focus-panel__hint">Minutes</p>
      </header>

      <form className="focus-settings" onSubmit={handleSubmit} noValidate>
        <div className="focus-settings__grid">
          {TIMER_MODES.map((mode) => {
            const inputId = `focus-${mode.id}-minutes`
            const error = errors[mode.id]

            return (
              <div
                className={`focus-settings__field${error ? ' field--invalid' : ''}`}
                key={mode.id}
              >
                <label className="field__label" htmlFor={inputId}>
                  {mode.label}
                </label>
                <input
                  className="input"
                  id={inputId}
                  type="number"
                  inputMode="numeric"
                  min={mode.minMinutes}
                  max={mode.maxMinutes}
                  step={1}
                  value={values[mode.id]}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${inputId}-error` : undefined}
                  onChange={(event) => handleChange(mode.id, event.target.value)}
                />
                {error && (
                  <p className="field__error" id={`${inputId}-error`} role="alert">
                    {error}
                  </p>
                )}
              </div>
            )
          })}
        </div>

        <div className="focus-settings__actions">
          <button type="submit" className="button button--secondary">
            Save durations
          </button>
          <p className="focus-settings__note" role="status">
            {saved ? 'Saved for this browser.' : 'Changes apply to new sessions.'}
          </p>
        </div>
      </form>
    </section>
  )
}

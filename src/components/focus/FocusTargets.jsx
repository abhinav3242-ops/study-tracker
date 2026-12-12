/* ==========================================================================
   FocusTargets
   Associate the next session with an existing task and/or subject. Picking a
   task fills in its subject automatically; nothing here writes to task data.
   ========================================================================== */

import { ChevronDown, Link2, Lock } from 'lucide-react'
import SubjectChip from '../ui/SubjectChip'

export default function FocusTargets({ timer, tasks, subjects, onTargets }) {
  const selectedTask = tasks.find((task) => task.id === timer.taskId) ?? null
  const selectedSubject =
    subjects.find((subject) => subject.id === timer.subjectId) ?? null
  const locked = timer.status === 'running' || timer.status === 'paused'
  const subjectValue = selectedSubject ? selectedSubject.id : ''

  function handleTaskChange(event) {
    const taskId = event.target.value
    const task = tasks.find((item) => item.id === taskId) ?? null

    onTargets({
      taskId: task ? task.id : null,
      /* Keep the chosen subject when clearing the task; otherwise follow
         the task's subject so the two fields stay in agreement. */
      subjectId: task ? task.subjectId : timer.subjectId,
    })
  }

  function handleSubjectChange(event) {
    onTargets({ subjectId: event.target.value || null })
  }

  return (
    <section className="focus-panel" aria-labelledby="focus-targets-title">
      <header className="focus-panel__head">
        <h2 className="focus-panel__title" id="focus-targets-title">
          Session target
        </h2>
        <p className="focus-panel__hint">Optional</p>
      </header>

      <div className="focus-targets">
        <div className="focus-targets__field">
          <label className="field__label" htmlFor="focus-task">
            Task
          </label>
          <div className="select-wrap">
            <select
              className="input select"
              id="focus-task"
              value={selectedTask ? selectedTask.id : ''}
              disabled={locked}
              onChange={handleTaskChange}
            >
              <option value="">No specific task</option>
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>
            <ChevronDown
              className="select-wrap__icon"
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="focus-targets__field">
          <label className="field__label" htmlFor="focus-subject">
            Subject
          </label>
          <div className="select-wrap">
            <select
              className="input select"
              id="focus-subject"
              value={subjectValue}
              disabled={locked}
              onChange={handleSubjectChange}
            >
              <option value="">No specific subject</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="select-wrap__icon"
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>
        </div>

        {locked ? (
          <p className="focus-targets__note">
            <Lock size={13} strokeWidth={1.9} aria-hidden="true" />
            Targets are locked while the timer runs.
          </p>
        ) : selectedTask || selectedSubject ? (
          <p className="focus-targets__note focus-targets__note--linked">
            <Link2 size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>
              {selectedTask ? selectedTask.title : 'No task'}
              {selectedSubject && (
                <>
                  {' · '}
                  <SubjectChip subject={selectedSubject} />
                </>
              )}
            </span>
          </p>
        ) : (
          <p className="focus-targets__note">
            Sessions can be recorded without a task or subject.
          </p>
        )}
      </div>
    </section>
  )
}

/* ==========================================================================
   CalendarView
   A Monday-first weekly calendar built on the same task state as every other
   view. Tasks are placed on their due date, days can be navigated, and the
   shared task form handles creating and editing.
   ========================================================================== */

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import CalendarTask from '../components/calendar/CalendarTask'
import ConfirmDialog from '../components/tasks/ConfirmDialog'
import TaskFormDialog from '../components/tasks/TaskFormDialog'
import TaskItem from '../components/tasks/TaskItem'
import { GENERAL_SUBJECT_ID } from '../data/defaults'
import {
  addDays,
  formatWeekRange,
  parseDateKey,
  startOfWeek,
  toDateKey,
} from '../utils/dates'
import { sortTasks } from '../utils/taskFilters'

const WEEKDAY_FORMAT = new Intl.DateTimeFormat('en-GB', { weekday: 'short' })
const LONG_DAY_FORMAT = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

/* Priority order first, then push finished tasks to the bottom of the day. */
function orderDayTasks(tasks) {
  return sortTasks(tasks, 'priority').sort(
    (a, b) => Number(a.completed) - Number(b.completed),
  )
}

export default function CalendarView({
  tasks,
  subjects,
  addTask,
  updateTask,
  toggleTask,
  deleteTask,
}) {
  const [weekStart, setWeekStart] = useState(() => startOfWeek())
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [defaultDate, setDefaultDate] = useState(null)
  const [taskToDelete, setTaskToDelete] = useState(null)

  /* "Today" is frozen for the life of the component so re-renders and the
     navigation handlers all agree on the same date. */
  const [today] = useState(() => new Date())
  const todayKey = toDateKey(today)
  const isCurrentWeek = toDateKey(weekStart) === toDateKey(startOfWeek(today))

  const subjectById = useMemo(() => {
    const map = new Map()
    for (const subject of subjects) {
      map.set(subject.id, subject)
    }
    return map
  }, [subjects])

  /* The General subject is the safe home for tasks whose subject no longer
     exists, so fall back to it instead of showing a broken colour. */
  const generalSubject = subjectById.get(GENERAL_SUBJECT_ID) ?? subjects[0]

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  )

  const tasksByDate = useMemo(() => {
    const map = new Map()

    for (const task of tasks) {
      if (!parseDateKey(task.date)) {
        continue
      }

      const list = map.get(task.date) ?? []
      list.push(task)
      map.set(task.date, list)
    }

    return map
  }, [tasks])

  const unscheduledTasks = useMemo(
    () => orderDayTasks(tasks.filter((task) => !parseDateKey(task.date))),
    [tasks],
  )

  function goToPreviousWeek() {
    setWeekStart((current) => addDays(current, -7))
  }

  function goToNextWeek() {
    setWeekStart((current) => addDays(current, 7))
  }

  function goToToday() {
    setWeekStart(startOfWeek())
  }

  function openCreateForm(dateKey) {
    setEditingTask(null)
    setDefaultDate(dateKey ?? todayKey)
    setFormOpen(true)
  }

  function openEditForm(task) {
    setEditingTask(task)
    setDefaultDate(null)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingTask(null)
    setDefaultDate(null)
  }

  function handleFormSubmit(draft) {
    if (editingTask) {
      updateTask(editingTask.id, draft)
    } else {
      addTask(draft)
    }

    closeForm()
  }

  function handleDeleteConfirm() {
    if (taskToDelete) {
      deleteTask(taskToDelete.id)
    }

    setTaskToDelete(null)
  }

  /* Remount the form whenever it opens, so each day starts with that day's
     date and "Edit" starts from the chosen task. */
  const formKey = formOpen
    ? editingTask
      ? editingTask.id
      : `new-${defaultDate ?? 'today'}`
    : 'closed'

  return (
    <div className="calendar-view">
      <div className="calendar-toolbar">
        <div className="calendar-toolbar__range">
          <h2 className="calendar-toolbar__title" aria-live="polite">
            {formatWeekRange(weekStart)}
          </h2>
          <p className="calendar-toolbar__hint">
            {isCurrentWeek ? 'This week' : 'Week view'} · Monday first
          </p>
        </div>

        <div className="calendar-toolbar__actions">
          <div
            className="calendar-nav"
            role="group"
            aria-label="Week navigation"
          >
            <button
              type="button"
              className="calendar-nav__button"
              aria-label="Previous week"
              title="Previous week"
              onClick={goToPreviousWeek}
            >
              <ChevronLeft size={17} strokeWidth={1.9} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="calendar-nav__button calendar-nav__button--today"
              onClick={goToToday}
              disabled={isCurrentWeek}
            >
              Today
            </button>

            <button
              type="button"
              className="calendar-nav__button"
              aria-label="Next week"
              title="Next week"
              onClick={goToNextWeek}
            >
              <ChevronRight size={17} strokeWidth={1.9} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            className="button button--primary calendar-toolbar__add"
            onClick={() => openCreateForm(todayKey)}
          >
            <Plus size={17} strokeWidth={2} aria-hidden="true" />
            Add task
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {days.map((day) => {
          const dateKey = toDateKey(day)
          const dayTasks = orderDayTasks(tasksByDate.get(dateKey) ?? [])
          const dayIsToday = dateKey === todayKey
          const headingId = `calendar-day-${dateKey}`
          const longLabel = LONG_DAY_FORMAT.format(day)

          return (
            <section
              key={dateKey}
              className={`calendar-day${dayIsToday ? ' is-today' : ''}`}
              aria-labelledby={headingId}
            >
              <header className="calendar-day__head">
                <p className="calendar-day__weekday" aria-hidden="true">
                  {WEEKDAY_FORMAT.format(day)}
                </p>

                <p className="calendar-day__date" id={headingId}>
                  {day.getDate()}
                  <span className="sr-only"> {longLabel}</span>
                </p>

                {dayIsToday && (
                  <span className="calendar-day__today">Today</span>
                )}

                <button
                  type="button"
                  className="calendar-day__add"
                  aria-label={`Add a task on ${longLabel}`}
                  title="Add task on this day"
                  onClick={() => openCreateForm(dateKey)}
                >
                  <Plus size={14} strokeWidth={2} aria-hidden="true" />
                </button>
              </header>

              {dayTasks.length > 0 ? (
                <ul
                  className="calendar-day__tasks"
                  aria-label={`Tasks on ${longLabel}`}
                >
                  {dayTasks.map((task) => (
                    <CalendarTask
                      key={task.id}
                      task={task}
                      subject={subjectById.get(task.subjectId) ?? generalSubject}
                      onToggle={toggleTask}
                      onEdit={openEditForm}
                    />
                  ))}
                </ul>
              ) : (
                <p className="calendar-day__empty">No tasks</p>
              )}
            </section>
          )
        })}
      </div>

      <section
        className="calendar-unscheduled"
        aria-labelledby="calendar-unscheduled-title"
      >
        <header className="calendar-unscheduled__head">
          <h2
            className="calendar-unscheduled__title"
            id="calendar-unscheduled-title"
          >
            Unscheduled
            <span className="calendar-unscheduled__count">
              {unscheduledTasks.length}
            </span>
          </h2>
          <p className="calendar-unscheduled__hint">
            Tasks without a due date. Edit one to give it a day.
          </p>
        </header>

        {unscheduledTasks.length > 0 ? (
          <ul className="task-list" aria-label="Tasks without a due date">
            {unscheduledTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                subject={subjectById.get(task.subjectId) ?? generalSubject}
                onToggle={toggleTask}
                onEdit={openEditForm}
                onDelete={setTaskToDelete}
              />
            ))}
          </ul>
        ) : (
          <p className="calendar-day__empty">Every task has a due date.</p>
        )}
      </section>

      <TaskFormDialog
        key={formKey}
        open={formOpen}
        task={editingTask}
        subjects={subjects}
        defaultDate={defaultDate}
        allowEmptyDate={Boolean(editingTask)}
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

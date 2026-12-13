import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  ListChecks,
  Percent,
} from 'lucide-react'
import DeadlineList from '../components/progress/DeadlineList'
import GoalCard from '../components/progress/GoalCard'
import ProgressBar from '../components/progress/ProgressBar'
import StatCard from '../components/progress/StatCard'
import WeeklyChart from '../components/progress/WeeklyChart'
import { formatWeekRange, startOfWeek } from '../utils/dates'
import {
  getPreviousWeekCompleted,
  getSubjectProgress,
  getTaskStats,
  getUpcomingDeadlines,
  getWeeklyActivity,
} from '../utils/progress'

const DEADLINE_LIMIT = 8

export default function ProgressView({
  tasks,
  subjects,
  preferences,
  setPreference,
}) {
  /* Freeze "today" for the visit so every section agrees on the same date. */
  const [today] = useState(() => new Date())
  const weekStart = useMemo(() => startOfWeek(today), [today])

  const stats = useMemo(() => getTaskStats(tasks, today), [tasks, today])
  const subjectProgress = useMemo(
    () => getSubjectProgress(subjects, tasks),
    [subjects, tasks],
  )
  const weekly = useMemo(
    () => getWeeklyActivity(tasks, weekStart, today),
    [tasks, weekStart, today],
  )
  const previousWeek = useMemo(
    () => getPreviousWeekCompleted(tasks, weekStart),
    [tasks, weekStart],
  )
  const deadlines = useMemo(
    () => getUpcomingDeadlines(tasks, today),
    [tasks, today],
  )

  const visibleDeadlines = deadlines.slice(0, DEADLINE_LIMIT)

  const comparison =
    !weekly.hasHistory
      ? null
      : previousWeek === weekly.completedThisWeek
      ? `Same as last week (${previousWeek}).`
      : weekly.completedThisWeek > previousWeek
        ? `${weekly.completedThisWeek - previousWeek} more than last week (${previousWeek}).`
        : `${previousWeek - weekly.completedThisWeek} fewer than last week (${previousWeek}).`

  return (
    <div className="progress-view">
      <section className="progress-stats" aria-label="Task overview">
        <StatCard
          icon={ListChecks}
          label="Total tasks"
          value={stats.total}
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={stats.completed}
          tone="success"
        />
        <StatCard
          icon={CircleDashed}
          label="Pending"
          value={stats.pending}
        />
        <StatCard
          icon={AlertTriangle}
          label="Overdue"
          value={stats.overdue}
          tone="danger"
        />
        <StatCard
          icon={Percent}
          label="Completion"
          value={`${stats.completionRate}%`}
          tone="accent"
        />
      </section>

      <div className="progress-grid">
        <section
          className="progress-panel"
          aria-labelledby="progress-subjects-title"
        >
          <header className="progress-panel__head">
            <h2 className="progress-panel__title" id="progress-subjects-title">
              By subject
            </h2>
            <p className="progress-panel__hint">
              {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'}
            </p>
          </header>

          <ul className="subject-progress">
            {subjectProgress.map((subject) => (
              <li key={subject.id} className="subject-progress__row">
                <div className="subject-progress__head">
                  <span
                    className="subject-progress__dot"
                    style={{ '--subject-color': `var(--${subject.color})` }}
                    aria-hidden="true"
                  />
                  <span className="subject-progress__name">
                    {subject.name}
                  </span>
                  <span className="subject-progress__count">
                    {subject.completed}/{subject.total}
                  </span>
                  <span className="subject-progress__rate">
                    {subject.completionRate}%
                  </span>
                </div>

                <ProgressBar
                  percent={subject.completionRate}
                  color={subject.color}
                />

                <span className="sr-only">
                  {subject.name}: {subject.completed} of {subject.total} tasks
                  completed, {subject.pending} pending.
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="progress-panel"
          aria-labelledby="progress-week-title"
        >
          <header className="progress-panel__head">
            <h2 className="progress-panel__title" id="progress-week-title">
              This week
            </h2>
            <p className="progress-panel__hint">{formatWeekRange(weekStart)}</p>
          </header>

          <p className="weekly-summary">
            <strong>{weekly.completedThisWeek}</strong>{' '}
            {weekly.completedThisWeek === 1 ? 'task' : 'tasks'} completed
          </p>

          <WeeklyChart days={weekly.days} />

          {comparison && (
            <p className="weekly-compare">{comparison}</p>
          )}

          {weekly.undatedCompletions > 0 && (
            <p className="weekly-note">
              {weekly.undatedCompletions} finished{' '}
              {weekly.undatedCompletions === 1 ? 'task has' : 'tasks have'} no
              completion date, so{' '}
              {weekly.undatedCompletions === 1 ? 'it is' : 'they are'} not
              placed on a day.
            </p>
          )}
        </section>
      </div>

      <div className="progress-grid">
        <section
          className="progress-panel"
          aria-labelledby="progress-goal-title"
        >
          <header className="progress-panel__head">
            <h2 className="progress-panel__title" id="progress-goal-title">
              Weekly goal
            </h2>
            <p className="progress-panel__hint">Completed this week</p>
          </header>

          <GoalCard
            goal={preferences.weeklyGoal}
            completedThisWeek={weekly.completedThisWeek}
            onChange={(value) => setPreference('weeklyGoal', value)}
          />
        </section>

        <section
          className="progress-panel"
          aria-labelledby="progress-deadlines-title"
        >
          <header className="progress-panel__head">
            <h2 className="progress-panel__title" id="progress-deadlines-title">
              Deadlines
            </h2>
            <p className="progress-panel__hint">
              {stats.overdue > 0
                ? `${stats.overdue} overdue`
                : 'Sorted by due date'}
            </p>
          </header>

          <DeadlineList
            deadlines={visibleDeadlines}
            subjects={subjects}
            hiddenCount={deadlines.length - visibleDeadlines.length}
          />
        </section>
      </div>
    </div>
  )
}

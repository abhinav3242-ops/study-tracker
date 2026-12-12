/* Headline study-time numbers for the Focus page. */

import { CalendarDays, CheckCircle2, Clock3, Timer } from 'lucide-react'
import StatCard from '../progress/StatCard'
import { formatStudyTime } from '../../utils/sessions'

export default function StudyStats({ stats }) {
  return (
    <section
      className="progress-stats focus-stats"
      aria-label="Study time overview"
    >
      <StatCard
        icon={Clock3}
        label="Today"
        value={formatStudyTime(stats.todaySeconds)}
        tone="accent"
      />
      <StatCard
        icon={CalendarDays}
        label="This week"
        value={formatStudyTime(stats.weekSeconds)}
      />
      <StatCard
        icon={CheckCircle2}
        label="Sessions"
        value={stats.sessionCount}
        tone="success"
        detail="Completed focus sessions"
      />
      <StatCard
        icon={Timer}
        label="Average"
        value={formatStudyTime(stats.averageSeconds)}
        detail="Per completed session"
      />
    </section>
  )
}

import { LayoutDashboard } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'

export default function DashboardView() {
  return (
    <EmptyState
      icon={LayoutDashboard}
      label="Next up"
      title="A clear view of your day"
      description="Today's tasks, upcoming deadlines and your progress will come together here. The shell, storage and themes are ready for them."
    >
      <p className="view-note">
        Dashboard cards and the daily progress ring arrive in a later stage.
      </p>
    </EmptyState>
  )
}

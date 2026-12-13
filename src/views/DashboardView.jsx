import { LayoutDashboard } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'

export default function DashboardView() {
  return (
    <EmptyState
      icon={LayoutDashboard}
      label="Next up"
      title="A clear view of your day"
    />
  )
}

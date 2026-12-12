/* ==========================================================================
   View definitions
   One list drives the sidebar, the page header and which view is rendered.
   Adding a section later means adding one entry here.
   ========================================================================== */

import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  LayoutDashboard,
  ListChecks,
  Timer,
} from 'lucide-react'

export const VIEWS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    eyebrow: 'Overview',
    title: 'Your study day',
    description:
      'A calm place to see what matters today — tasks, deadlines and progress, all in one view.',
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: ListChecks,
    eyebrow: 'Workspace',
    title: 'Tasks',
    description:
      'Every task in one list, organised by priority, subject and due date.',
  },
  {
    id: 'subjects',
    label: 'Subjects',
    icon: BookOpen,
    eyebrow: 'Workspace',
    title: 'Subjects',
    description:
      'Give each subject its own colour so tasks stay easy to scan at a glance.',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: CalendarDays,
    eyebrow: 'Plan ahead',
    title: 'Calendar',
    description:
      'A Monday-first week view of what is due, with gentle navigation between weeks.',
  },
  {
    id: 'progress',
    label: 'Progress',
    icon: ChartNoAxesColumn,
    eyebrow: 'Keep going',
    title: 'Progress',
    description:
      'See how much you have completed — by day, by week and by subject.',
  },
  {
    id: 'focus',
    label: 'Focus',
    icon: Timer,
    eyebrow: 'Deep work',
    title: 'Focus',
    description:
      'Run a focus session, take a break, and watch your study time add up.',
  },
]

export const DEFAULT_VIEW = VIEWS[0]

export function getView(viewId) {
  return VIEWS.find((view) => view.id === viewId) ?? DEFAULT_VIEW
}

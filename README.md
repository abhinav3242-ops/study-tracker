# Study Planner

**Live site: [study-task-tracker-ten.vercel.app](https://study-task-tracker-ten.vercel.app)**

A calm, responsive study planner for keeping tasks, subjects and deadlines in
one place. It is a beginner-friendly learning project built with React and
Vite, with all data saved locally in the browser.

## Current status

- Stages 1–4 complete: app shell and design system, local data layer, task
  management, and task search/filter/sort/grouping.
- Stage 5 complete: subject management with add, edit, delete, colour picker,
  task counts and safe task migration to General.
- Stage 6 complete: Monday-first weekly calendar with per-day task lists and
  an unscheduled section.
- Stage 7 complete: progress and analytics dashboard with overview stats,
  per-subject progress, a weekly chart, a weekly goal and upcoming deadlines.
- All five views (Dashboard, Tasks, Subjects, Calendar, Progress) are
  implemented.

## Features

### Tasks

- Create, edit, complete and delete tasks.
- Set a title, subject, due date and priority.
- Search by title and filter by status, subject, priority and due date.
- Sort by due date, priority or creation date.
- Group by due date, subject or priority, with per-group counts.
- Overdue and completion states are shown clearly.

### Subjects

- Create new subjects with a name and one of eight theme-aware colours.
- Rename or recolour any subject.
- See how many tasks belong to each subject.
- Delete any subject except General.
- Deleting a subject moves its tasks to General, so no tasks are lost.
- Empty and duplicate names are rejected.
- General always exists as the fallback subject and is protected from deletion.

### Progress

- Overview cards: total, completed, pending and overdue tasks, plus the
  overall completion percentage.
- Per-subject progress with task counts, completion rate and a colour-matched
  progress bar.
- Weekly productivity chart based on real completion timestamps.
- Weekly completion goal with a progress bar, remaining count and a small
  celebration when the target is reached. The goal is saved with the rest of
  the app preferences.
- Upcoming deadlines sorted by due date, with overdue highlighting, subject,
  priority and due date.

### Interface

- Calm Focus visual style with custom typography, spacing and subtle motion.
- Light and dark themes, saved between visits.
- Responsive layout with a desktop sidebar and a mobile slide-over menu.
- Accessible dialogs, labels, focus states and reduced-motion support.

## Stack

- [React](https://react.dev/) 19
- [Vite](https://vite.dev/) 8
- Plain CSS with design tokens
- [lucide-react](https://lucide.dev/) icons
- Browser `localStorage` for persistence

There is no backend, router, chart library, Tailwind or test framework.

## Run locally

PowerShell on this machine blocks `npm.ps1`, so use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev      # http://127.0.0.1:5173
npm.cmd run lint     # oxlint
npm.cmd run build    # production build into dist/
npm.cmd run preview  # preview the production build
```

## Project structure

```text
src/
  components/
    layout/          Sidebar, mobile navigation, page header, theme switch
    progress/        Stat card, progress bar, weekly chart, goal and deadlines
    subjects/        Subject card, add/edit form and delete confirmation
    tasks/           Task list, task form, toolbar and delete confirmation
    ui/              Shared Modal, EmptyState and SubjectChip
  config/            View definitions used by navigation and headers
  data/              Seed data and localStorage validation
  hooks/             useStudyData and useTheme
  styles/            Design tokens, base styles and app styles
  utils/             Date, task-query, subject and progress helpers
  views/             Dashboard, Tasks, Subjects, Calendar and Progress
```

## Data and persistence

All app data is stored under one versioned localStorage key:
`study-planner:v1`.

```js
{
  version: 1,
  tasks: [],
  subjects: [],
  preferences: { activeView: 'dashboard', weeklyGoal: 5 }
}
```

- `src/data/storage.js` validates and repairs stored data before the app uses
  it. Corrupt or missing values fall back to safe defaults.
- `src/hooks/useStudyData.js` is the single source of truth for reading and
  changing tasks, subjects and preferences. Every change saves automatically.
- Six starter subjects are seeded on first run.
- `General` is the fallback subject. Tasks whose subject no longer exists are
  moved to General instead of being hidden or deleted.
- Subject names are compared case-insensitively when checking for duplicates.
- The weekly goal is validated on load (whole number 1–99) and falls back to 5.
- The weekly chart counts tasks by their `completedAt` timestamp. Completions
  saved without a timestamp are reported separately instead of being placed
  on a guessed day.
- The theme preference is stored separately under `study-planner:theme`.

## Verification checklist

Manual browser checks:

1. Create a subject and confirm it appears in the subject grid.
2. Edit its name and colour and confirm task chips update.
3. Try an empty name and a duplicate name; both should show an inline error.
4. Delete a subject with tasks and confirm the tasks move to General.
5. Confirm General has no delete action.
6. Reload the page and confirm subjects and task assignments persist.
7. Check the Subjects view and dialogs in light and dark themes.
8. Check desktop, tablet and mobile widths.
9. Confirm task creation, editing, filtering, grouping and deletion still work.
10. On Progress, confirm the stat cards match the task list, overdue only
    counts unfinished tasks, and subject bars match their task counts.
11. Complete a task and confirm the weekly chart and goal update, then change
    the weekly goal and reload to confirm it persists.
12. Check the Progress view in light/dark themes at desktop, tablet and mobile
    widths.

Then run:

```powershell
npm.cmd run lint
npm.cmd run build
```

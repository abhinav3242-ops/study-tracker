/* ==========================================================================
   TaskToolbar
   Search, status filters, field filters, sorting and grouping for the task
   list. Every control writes back through one `onChange` handler so the view
   keeps a single filter object.
   ========================================================================== */

import {
  ChevronDown,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'

const STATUS_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
]

const DUE_OPTIONS = [
  { id: 'all', label: 'All due dates' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
]

const SORT_OPTIONS = [
  { id: 'due-asc', label: 'Earliest due' },
  { id: 'due-desc', label: 'Latest due' },
  { id: 'priority', label: 'High to Low' },
  { id: 'created', label: 'Recently created' },
]

const GROUP_OPTIONS = [
  { id: 'none', label: 'No grouping' },
  { id: 'due', label: 'Due date' },
  { id: 'subject', label: 'Subject' },
  { id: 'priority', label: 'Priority' },
]

function FilterSelect({ id, label, value, onChange, children }) {
  return (
    <div className="filter-field">
      <label className="filter-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="select-wrap">
        <select
          className="input select filter-field__select"
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {children}
        </select>
        <ChevronDown
          className="select-wrap__icon"
          size={14}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

export default function TaskToolbar({
  subjects,
  filters,
  onChange,
  onReset,
  onAddTask,
  resultCount,
  totalCount,
  filtersActive,
}) {
  const summary = filtersActive
    ? `${resultCount} of ${totalCount} tasks`
    : totalCount === 1
      ? '1 task'
      : `${totalCount} tasks`

  return (
    <section className="task-toolbar" aria-label="Task toolbar">
      <div className="task-toolbar__top">
        <div className="task-search">
          <label className="sr-only" htmlFor="task-search">
            Search tasks by title
          </label>
          <Search
            className="task-search__icon"
            size={17}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            className="input task-search__input"
            id="task-search"
            type="text"
            value={filters.query}
            placeholder="Search tasks by title…"
            autoComplete="off"
            enterKeyHint="search"
            onChange={(event) => onChange('query', event.target.value)}
          />
          {filters.query !== '' && (
            <button
              type="button"
              className="task-search__clear"
              aria-label="Clear search"
              title="Clear search"
              onClick={() => onChange('query', '')}
            >
              <X size={15} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          className="button button--primary task-toolbar__add"
          onClick={onAddTask}
        >
          <Plus size={17} strokeWidth={2} aria-hidden="true" />
          Add task
        </button>
      </div>

      <div className="task-toolbar__filters">
        <div className="task-status" role="group" aria-label="Filter by status">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className="task-status__button"
              aria-pressed={filters.status === option.id}
              onClick={() => onChange('status', option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="task-toolbar__selects">
          <FilterSelect
            id="filter-subject"
            label="Subject"
            value={filters.subjectId}
            onChange={(value) => onChange('subjectId', value)}
          >
            <option value="all">All subjects</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            id="filter-priority"
            label="Priority"
            value={filters.priority}
            onChange={(value) => onChange('priority', value)}
          >
            <option value="all">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </FilterSelect>

          <FilterSelect
            id="filter-due"
            label="Due date"
            value={filters.due}
            onChange={(value) => onChange('due', value)}
          >
            {DUE_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            id="filter-sort"
            label="Sort by"
            value={filters.sort}
            onChange={(value) => onChange('sort', value)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            id="filter-group"
            label="Group by"
            value={filters.group}
            onChange={(value) => onChange('group', value)}
          >
            {GROUP_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </FilterSelect>
        </div>
      </div>

      <div className="task-toolbar__foot">
        <p className="task-toolbar__summary" aria-live="polite" aria-atomic="true">
          {totalCount === 0 ? 'No tasks yet' : summary}
        </p>

        {filtersActive && (
          <button
            type="button"
            className="button button--ghost task-toolbar__reset"
            onClick={onReset}
          >
            <RotateCcw size={14} strokeWidth={1.8} aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </section>
  )
}

import { useMemo, useState } from 'react'
import { ListChecks, RotateCcw, SearchX } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'
import TaskItem from '../components/tasks/TaskItem'
import TaskFormDialog from '../components/tasks/TaskFormDialog'
import TaskToolbar from '../components/tasks/TaskToolbar'
import ConfirmDialog from '../components/tasks/ConfirmDialog'
import { GENERAL_SUBJECT_ID } from '../data/defaults'
import {
  DEFAULT_TASK_FILTERS,
  filterTasks,
  groupTasks,
  hasActiveTaskFilters,
  resetTaskFilters,
  sortTasks,
} from '../utils/taskFilters'

export default function TasksView({
  tasks,
  subjects,
  addTask,
  updateTask,
  toggleTask,
  deleteTask,
}) {
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [filters, setFilters] = useState(DEFAULT_TASK_FILTERS)

  const subjectById = useMemo(() => {
    const map = new Map()
    for (const subject of subjects) {
      map.set(subject.id, subject)
    }
    return map
  }, [subjects])

  /* The General subject is the safe home for tasks whose subject no longer
     exists, so fall back to it instead of showing a broken chip. */
  const generalSubject = subjectById.get(GENERAL_SUBJECT_ID) ?? subjects[0]

  const filtersActive = hasActiveTaskFilters(filters)

  const visibleTasks = useMemo(
    () => sortTasks(filterTasks(tasks, filters), filters.sort),
    [tasks, filters],
  )

  const groups = useMemo(
    () => groupTasks(visibleTasks, filters.group, subjects),
    [visibleTasks, filters.group, subjects],
  )

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  function clearFilters() {
    setFilters((current) => resetTaskFilters(current))
  }

  function openCreateForm() {
    setEditingTask(null)
    setFormOpen(true)
  }

  function openEditForm(task) {
    setEditingTask(task)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingTask(null)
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

  function renderTasks(list) {
    return list.map((task) => {
      const subject = subjectById.get(task.subjectId) ?? generalSubject

      return (
        <TaskItem
          key={task.id}
          task={task}
          subject={subject}
          onToggle={toggleTask}
          onEdit={openEditForm}
          onDelete={setTaskToDelete}
        />
      )
    })
  }

  return (
    <div className="tasks-view">
      <TaskToolbar
        subjects={subjects}
        filters={filters}
        onChange={updateFilter}
        onReset={clearFilters}
        onAddTask={openCreateForm}
        resultCount={visibleTasks.length}
        totalCount={tasks.length}
        filtersActive={filtersActive}
      />

      {tasks.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          label="Task workspace"
          title="No tasks yet"
          description="Add your first task with the button above. Tasks are saved in this browser and can be edited or completed at any time."
        >
          <p className="view-note">
            Nothing here is sample data — the list is genuinely empty.
          </p>
        </EmptyState>
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          icon={SearchX}
          label="No matches"
          title="No tasks fit those filters"
          description="Try a different search term, or clear the filters to bring every task back into view."
        >
          <button
            type="button"
            className="button button--secondary empty-state__action"
            onClick={clearFilters}
          >
            <RotateCcw size={15} strokeWidth={1.8} aria-hidden="true" />
            Clear filters
          </button>
        </EmptyState>
      ) : (
        <div className="task-groups">
          {groups.map((group) =>
            group.label ? (
              <section
                key={`${filters.group}-${group.id}`}
                className="task-group"
                aria-labelledby={`task-group-${filters.group}-${group.id}`}
              >
                <header className="task-group__head">
                  <h2
                    className="task-group__title"
                    id={`task-group-${filters.group}-${group.id}`}
                  >
                    {group.color && (
                      <span
                        className="task-group__dot"
                        style={{
                          '--subject-color': `var(--${group.color})`,
                        }}
                        aria-hidden="true"
                      />
                    )}
                    <span>{group.label}</span>{' '}
                    <span className="task-group__count">
                      {group.tasks.length}{' '}
                      {group.tasks.length === 1 ? 'task' : 'tasks'}
                    </span>
                  </h2>
                </header>

                <ul
                  className="task-list"
                  aria-label={`${group.label} tasks`}
                >
                  {renderTasks(group.tasks)}
                </ul>
              </section>
            ) : (
              <ul key={group.id} className="task-list" aria-label="Tasks">
                {renderTasks(group.tasks)}
              </ul>
            ),
          )}
        </div>
      )}

      <TaskFormDialog
        /* The key remounts the form whenever it opens, so each time you open
           "Add task" the form starts empty, and "Edit" starts from that task. */
        key={formOpen ? (editingTask ? editingTask.id : 'new') : 'closed'}
        open={formOpen}
        task={editingTask}
        subjects={subjects}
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

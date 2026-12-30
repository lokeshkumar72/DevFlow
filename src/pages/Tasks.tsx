import { useEffect, useState } from 'react'
import {
  Plus,
  Search,
  CalendarDays,
  Trash2,
  Pencil,
  Eye,
} from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import useDebounce from '../hooks/useDebounce'
import useTasks from '../hooks/useTasks'
import { useToast } from '../context/ToastContext'
import type { Task } from '../types/task'
import KanbanBoard from '../components/common/KanbanBoard'
import type { FormSubmitEvent, InputChangeEvent } from '../types/events'
import { Link, useSearchParams } from 'react-router-dom'

function Tasks() {
  const { showToast } = useToast()
  const [searchParams] = useSearchParams()
  const {
    tasks,
    isLoading,
    error,
    fetchTasks,
    addTask,
    editTask,
    removeTask,
  } = useTasks()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([])
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    category: 'Development',
    status: 'Pending' as Task['status'],
    priority: 'Medium' as Task['priority'],
    dueDate: '',
  })
  const [search, setSearch] = useState(() => searchParams.get('search') ?? '')
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list')

  const debouncedSearch = useDebounce(search, 500)

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setPriorityFilter('All')
    setCategoryFilter('All')
    setOverdueFilter(false)
    setStartDate('')
    setEndDate('')
    setSortBy('newest')
    setCurrentPage(1)
  }

  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [overdueFilter, setOverdueFilter] = useState(false)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    setSearch(searchParams.get('search') ?? '')
    setCurrentPage(1)
  }, [searchParams])
  const itemsPerPage = 5

  const today = new Date()
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const isTaskOverdue = (task: Task) =>
    task.status !== 'Completed' &&
    task.dueDate !== '' &&
    task.dueDate !== 'No due date' &&
    task.dueDate < todayString

  const filteredTasks = tasks.filter((task) => {
    const searchTerm = debouncedSearch.toLowerCase().trim()

    const matchesSearch =
      task.id.toLowerCase().includes(searchTerm) ||
      task.title.toLowerCase().includes(searchTerm) ||
      task.category.toLowerCase().includes(searchTerm) ||
      task.status.toLowerCase().includes(searchTerm) ||
      task.priority.toLowerCase().includes(searchTerm) ||
      (searchTerm.includes('-') && task.dueDate.toLowerCase().includes(searchTerm))

    const matchesStatus =
      statusFilter === 'All' || task.status === statusFilter

    const matchesPriority =
      priorityFilter === 'All' || task.priority === priorityFilter

    const matchesCategory =
      categoryFilter === 'All' || task.category === categoryFilter

    const matchesOverdue =
      !overdueFilter || isTaskOverdue(task)

    const hasDueDate =
      task.dueDate !== 'No due date' && task.dueDate !== ''

    const matchesStartDate =
      !startDate || (hasDueDate && task.dueDate >= startDate)

    const matchesEndDate =
      !endDate || (hasDueDate && task.dueDate <= endDate)

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesCategory &&
      matchesOverdue &&
      matchesStartDate &&
      matchesEndDate
    )
  })

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title)
    }

    if (sortBy === 'priority') {
      const priorityOrder = { High: 3, Medium: 2, Low: 1 }
      return priorityOrder[b.priority] - priorityOrder[a.priority]
    }

    if (sortBy === 'dueDate') {
      const dateA = a.dueDate === 'No due date'
        ? Infinity
        : new Date(a.dueDate).getTime()

      const dateB = b.dueDate === 'No due date'
        ? Infinity
        : new Date(b.dueDate).getTime()

      return dateA - dateB
    }

    return b.id.localeCompare(a.id)
  })

  const totalPages = Math.ceil(sortedTasks.length / itemsPerPage)

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(1, totalPages),
  )

  const paginatedTasks = sortedTasks.slice(
    (safeCurrentPage - 1) * itemsPerPage,
    safeCurrentPage * itemsPerPage,
  )

  const completedTasks = tasks.filter(
    (task) => task.status === 'Completed',
  ).length

  const pendingTasks = tasks.filter(
    (task) => task.status === 'Pending',
  ).length

  const inProgressTasks = tasks.filter(
    (task) => task.status === 'In Progress',
  ).length

  const handleEditTask = (task: Task) => {
    setEditingTaskId(task.id)

    setFormData({
      title: task.title,
      category: task.category,
      status: task.status,
      priority: task.priority,
      dueDate:
        task.dueDate === 'No due date'
          ? ''
          : new Date(task.dueDate).toISOString().split('T')[0],
    })

    setIsModalOpen(true)
  }
  const handleSelectTask = (taskId: string) => {
    setSelectedTaskIds((previous) =>
      previous.includes(taskId)
        ? previous.filter((id) => id !== taskId)
        : [...previous, taskId],
    )
  }

  const handleDeleteTask = (taskId: string) => {
    setSelectedTaskId(taskId)
  }

  const handleConfirmDelete = async () => {
    if (!selectedTaskId || isDeleting) return

    setIsDeleting(true)

    try {
      await removeTask(selectedTaskId)
      showToast('Task deleted successfully.')
      setSelectedTaskId(null)
    } catch (error) {
      console.error('Failed to delete task:', error)
      showToast('Unable to delete task. Please try again.', 'error')
    } finally {
      setIsDeleting(false)
    }
  }
  const handleBulkDelete = async () => {
    if (selectedTaskIds.length === 0 || isDeleting) return

    setIsDeleting(true)

    try {
      await Promise.all(selectedTaskIds.map((taskId) => removeTask(taskId)))
      showToast(`${selectedTaskIds.length} tasks deleted successfully.`)
      setSelectedTaskIds([])
    } catch (error) {
      console.error('Failed to delete selected tasks:', error)
      showToast('Unable to delete all selected tasks.', 'error')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleBulkStatusUpdate = async (
    status: Task['status'],
  ) => {
    if (selectedTaskIds.length === 0) return

    try {
      await Promise.all(
        selectedTaskIds.map((taskId) => editTask(taskId, { status })),
      )

      showToast(`${selectedTaskIds.length} tasks updated successfully.`)
      setSelectedTaskIds([])
    } catch (error) {
      console.error('Failed to update selected tasks:', error)
      showToast('Unable to update all selected tasks.', 'error')
    }
  }
  const handleToggleComplete = async (taskId: string) => {
    const task = tasks.find((item) => item.id === taskId)

    if (!task) return

    const updatedStatus =
      task.status === 'Completed' ? 'Pending' : 'Completed'

    try {
      await editTask(taskId, { status: updatedStatus })
      showToast(updatedStatus === 'Completed' ? 'Task completed successfully.' : 'Task reopened successfully.')
    } catch (error) {
      console.error('Failed to update task:', error)
      showToast('Unable to update task. Please try again.', 'error')
    }
  }
  const handleKanbanStatusChange = async (
    taskId: string,
    status: Task['status'],
  ) => {
    try {
      await editTask(taskId, { status })
      showToast(`Task moved to ${status}.`)
    } catch (error) {
      console.error('Failed to update task status:', error)
      showToast('Unable to move task. Please try again.', 'error')
      throw error
    }
  }

  const handleAddTask = async (event: FormSubmitEvent) => {
    event.preventDefault()

    if (!formData.title.trim() || isSaving) return

    const taskData = {
      ...formData,
      title: formData.title.trim(),
      dueDate: formData.dueDate,
    }

    setIsSaving(true)

    try {
      if (editingTaskId) {
        await editTask(editingTaskId, taskData)
        showToast('Task updated successfully.')
      } else {
        await addTask(taskData)
        showToast('Task created successfully.')
      }

      setFormData({
        title: '',
        category: 'Development',
        status: 'Pending',
        priority: 'Medium',
        dueDate: '',
      })

      setEditingTaskId(null)
      setIsModalOpen(false)
    } catch (error) {
      console.error('Failed to save task:', error)
      showToast('Unable to save task. Please try again.', 'error')
    } finally {
      setIsSaving(false)
    }
  }
  return (
    <div className="space-y-8">
      {isLoading && (
        <p className="text-center text-sm text-blue-400">
          Loading tasks...
        </p>
      )}

      {error && (
        <div className="flex flex-col gap-3 rounded-lg bg-red-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-400">{error}</p>
          <button
            type="button"
            onClick={fetchTasks}
            disabled={isLoading}
            className="rounded-lg bg-red-500/20 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? 'Retrying...' : 'Try again'}
          </button>
        </div>
      )}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">My Tasks</h2>
          <p className="mt-1 text-sm text-slate-400">
            Organize your work and track your progress.
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)}><Plus size={18} className="mr-2" />
          Add Task
        </Button>
      </div>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-400">In Progress</p>
          <h3 className="mt-2 text-3xl font-bold text-blue-400">
            {inProgressTasks}
          </h3>
        </Card>

        <Card>
          <p className="text-sm text-slate-400">Completed</p>
          <h3 className="mt-2 text-3xl font-bold text-emerald-400">
            {completedTasks}
          </h3>
        </Card>

        <Card>
          <p className="text-sm text-slate-400">Pending</p>
          <h3 className="mt-2 text-3xl font-bold text-amber-400">
            {pendingTasks}
          </h3>
        </Card>
      </section>

      <Card title="All Tasks" description="Manage and review your tasks.">
        <div className="mb-6 flex justify-end gap-2">
          <Button
            size="sm"
            variant={viewMode === 'list' ? 'primary' : 'outline'}
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
          >
            List View
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'board' ? 'primary' : 'outline'}
            onClick={() => setViewMode('board')}
            aria-pressed={viewMode === 'board'}
          >
            Board View
          </Button>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(event) => { setSearch(event.target.value); setCurrentPage(1) }}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
            />

            {search !== debouncedSearch && (
              <p className="mt-2 text-xs text-slate-500">
                Searching...
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="date"
              aria-label="From Date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => {
                setStartDate(event.target.value)
                setCurrentPage(1)
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
            />

            <input
              type="date"
              aria-label="To Date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => {
                setEndDate(event.target.value)
                setCurrentPage(1)
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
            />

            <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white">
              <input
                type="checkbox"
                checked={overdueFilter}
                onChange={(event) => {
                  setOverdueFilter(event.target.checked)
                  setCurrentPage(1)
                }}
                className="h-4 w-4 accent-red-500"
              />
              Overdue Only
            </label>

            <select
              value={statusFilter}
              onChange={(event) => { setStatusFilter(event.target.value); setCurrentPage(1) }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) => { setPriorityFilter(event.target.value); setCurrentPage(1) }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(event) => { setCategoryFilter(event.target.value); setCurrentPage(1) }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="All">All Categories</option>
              {[...new Set(tasks.map((task) => task.category))].map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(event) => { setSortBy(event.target.value); setCurrentPage(1) }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="newest">Newest First</option>
              <option value="title">Title (A-Z)</option>
              <option value="priority">Priority (High-Low)</option>
              <option value="dueDate">Due Date (Earliest)</option>
            </select>
          </div>
          <div className="flex flex-wrap justify-end gap-2 sm:col-span-2 lg:col-span-4">
            {selectedTaskIds.length > 0 && (
              <>
                <Button
                  variant="outline"
                  onClick={() => handleBulkStatusUpdate('Pending')}
                >
                  Set Pending
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleBulkStatusUpdate('In Progress')}
                >
                  Set In Progress
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleBulkStatusUpdate('Completed')}
                >
                  Set Completed
                </Button>
              </>
            )}
            {selectedTaskIds.length > 0 && (
              <Button
                variant="danger"
                onClick={handleBulkDelete}
                disabled={isDeleting}
              >
                <Trash2 size={15} className="mr-2" />
                {isDeleting ? 'Deleting...' : `Delete Selected (${selectedTaskIds.length})`}
              </Button>
            )}
            <Button variant="outline" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>
        </div>

        {viewMode === 'board' ? (
          <KanbanBoard
            tasks={sortedTasks}
            onStatusChange={handleKanbanStatusChange}
          />
        ) : (
          <>        <div className="space-y-3">
          {sortedTasks.length > 0 ? (
            paginatedTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    aria-label={`Select ${task.title}`}
                    checked={selectedTaskIds.includes(task.id)}
                    onChange={() => handleSelectTask(task.id)}
                    className="mt-1 h-4 w-4 accent-blue-500"
                  />
                  <div>
                    <h4 className="font-medium text-white">{task.title}</h4>
                    <p className="mt-1 text-xs text-slate-500">
                      {task.category}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      task.status === 'Completed'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : task.status === 'In Progress'
                          ? 'bg-blue-500/10 text-blue-400'
                          : 'bg-amber-500/10 text-amber-400'
                    }`}
                  >
                    {task.status}
                  </span>

                  {isTaskOverdue(task) && (
                    <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400">
                      Overdue
                    </span>
                  )}

                  <span
                    className={`text-xs font-medium ${
                      task.priority === 'High'
                        ? 'text-red-400'
                        : task.priority === 'Medium'
                          ? 'text-amber-400'
                          : 'text-slate-400'
                    }`}
                  >
                    {task.priority} Priority
                  </span>

                  <span className="flex items-center gap-2 text-xs text-slate-400">
                    <CalendarDays size={15} />
                    {task.dueDate}
                  </span>

                  <Link
                    to={`/tasks/${task.id}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-blue-500 hover:text-blue-400"
                  >
                    <Eye size={15} />
                    Details
                  </Link>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditTask(task)}
                  >
                    <Pencil size={15} />
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleComplete(task.id)}
                  >
                    {task.status === 'Completed' ? 'Reopen' : 'Mark Complete'}
                  </Button>

                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDeleteTask(task.id)}
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">
              <Search size={18} className="mr-2 inline" />
              No tasks found.
            </p>
          )}
        </div>

        {sortedTasks.length > 0 && (
          <div className="mt-6 flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-400">
              Showing {(safeCurrentPage - 1) * itemsPerPage + 1}-{Math.min(safeCurrentPage * itemsPerPage, sortedTasks.length)} of {sortedTasks.length} tasks
            </p>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-4">
                <Button
                  variant="outline"
                  disabled={safeCurrentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                >
                  Previous
                </Button>

                <span className="text-sm text-slate-400">
                  Page {safeCurrentPage} of {totalPages}
                </span>

                <Button
                  variant="outline"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        )}
          </>
        )}      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTaskId ? "Edit Task" : "Create New Task"}
      >
        <form onSubmit={handleAddTask} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Task Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(event: InputChangeEvent) =>
                setFormData({ ...formData, title: event.target.value })
              }
              placeholder="Enter task title"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(event) =>
                setFormData({ ...formData, category: event.target.value })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
            >
              <option>Development</option>
              <option>Learning</option>
              <option>Design</option>
              <option>Documentation</option>
              <option>Personal</option>
              <option>Testing</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    status: event.target.value as Task['status'],
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
              >
                <option>Pending</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    priority: event.target.value as Task['priority'],
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Due Date
            </label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(event) =>
                setFormData({ ...formData, dueDate: event.target.value })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsModalOpen(false)
                setEditingTaskId(null)
                setFormData({
                  title: '',
                  category: 'Development',
                  status: 'Pending',
                  priority: 'Medium',
                  dueDate: '',
                })
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>{isSaving ? "Saving..." : editingTaskId ? "Update Task" : "Create Task"}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={selectedTaskId !== null}
        onClose={() => {
          if (!isDeleting) setSelectedTaskId(null)
        }}
        title="Delete Task"
      >
        <div className="space-y-5">
          <p className="text-sm text-slate-300">
            Are you sure you want to delete
            <span className="font-semibold text-white">
              {' '}{tasks.find((task) => task.id === selectedTaskId)?.title ?? 'this task'}
            </span>?
            This action cannot be undone.
          </p>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setSelectedTaskId(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={isDeleting || !selectedTaskId}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? 'Deleting...' : 'Delete Task'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Tasks

import { useState } from 'react'
import {
  Plus,
  Search,
  SlidersHorizontal,
  CalendarDays,
  Trash2,
  Pencil,
} from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import useDebounce from '../hooks/useDebounce'
import useLocalStorage from '../hooks/useLocalStorage'
import type { Task } from '../types/task'

const initialTasks: Task[] = [
  {
    id: '1',
    title: 'Complete project dashboard UI',
    category: 'Development',
    status: 'In Progress',
    priority: 'High',
    dueDate: 'Dec 12, 2026',
  },
  {
    id: '2',
    title: 'Review React TypeScript concepts',
    category: 'Learning',
    status: 'Completed',
    priority: 'Medium',
    dueDate: 'Dec 11, 2026',
  },
  {
    id: '3',
    title: 'Design authentication screens',
    category: 'Design',
    status: 'Pending',
    priority: 'High',
    dueDate: 'Dec 14, 2026',
  },
  {
    id: '4',
    title: 'Prepare project documentation',
    category: 'Documentation',
    status: 'Pending',
    priority: 'Low',
    dueDate: 'Dec 16, 2026',
  },
]

function Tasks() {
  const [tasks, setTasks] = useLocalStorage<Task[]>(
    'devflow-tasks',
    initialTasks,
  )

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    category: 'Development',
    status: 'Pending' as Task['status'],
    priority: 'Medium' as Task['priority'],
    dueDate: '',
  })
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)

  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(debouncedSearch.toLowerCase()),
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
  const handleDeleteTask = (taskId: string) => {
    const shouldDelete = window.confirm(
      'Are you sure you want to delete this task?',
    )

    if (!shouldDelete) return

    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== taskId),
    )
  }
  const handleToggleComplete = (taskId: string) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status:
                task.status === 'Completed' ? 'Pending' : 'Completed',
            }
          : task,
      ),
    )
  }
  const handleAddTask = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!formData.title.trim()) return

    const formattedDueDate = formData.dueDate
      ? new Date(`${formData.dueDate}T00:00:00`).toLocaleDateString(
          'en-US',
          { month: 'short', day: '2-digit', year: 'numeric' },
        )
      : 'No due date'

    if (editingTaskId) {
      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                ...formData,
                title: formData.title.trim(),
                dueDate: formattedDueDate,
              }
            : task,
        ),
      )
    } else {
      const newTask: Task = {
        id: crypto.randomUUID(),
        ...formData,
        title: formData.title.trim(),
        dueDate: formattedDueDate,
      }

      setTasks((previousTasks) => [newTask, ...previousTasks])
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
  }
  return (
    <div className="space-y-8">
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
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
            />

            {search !== debouncedSearch && (
              <p className="mt-2 text-xs text-slate-500">
                Searching...
              </p>
            )}
          </div>

          <Button variant="outline">
            <SlidersHorizontal size={17} className="mr-2" />
            Filters
          </Button>
        </div>

        <div className="space-y-3">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h4 className="font-medium text-white">{task.title}</h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {task.category}
                  </p>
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
      </Card>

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
              onChange={(event) =>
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
            <Button type="submit">{editingTaskId ? "Update Task" : "Create Task"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Tasks

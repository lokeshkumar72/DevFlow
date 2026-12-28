import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, Clock, Folder, Flag } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Card from '../components/ui/Card'
import { getTaskById } from '../services/taskService'
import type { Task } from '../types/task'

function TaskDetails() {
  const { id } = useParams<{ id: string }>()
  const [task, setTask] = useState<Task | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isActive = true

    const loadTask = async () => {
      if (!id) {
        setError('Invalid task ID.')
        setIsLoading(false)
        return
      }

      try {
        const result = await getTaskById(id)
        if (isActive) setTask(result)
      } catch {
        if (isActive) setError('Unable to load this task. It may not exist or you may not have access.')
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    loadTask()

    return () => {
      isActive = false
    }
  }, [id])

  const formatDate = (value?: string) => {
    if (!value || value === 'No due date') return 'Not available'

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return 'Not available'

    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const statusColor = task?.status === 'Completed'
    ? 'text-emerald-400 bg-emerald-500/10'
    : task?.status === 'In Progress'
      ? 'text-blue-400 bg-blue-500/10'
      : 'text-amber-400 bg-amber-500/10'

  const priorityColor = task?.priority === 'High'
    ? 'text-red-400'
    : task?.priority === 'Medium'
      ? 'text-amber-400'
      : 'text-slate-400'

  if (isLoading) {
    return <p className="py-12 text-center text-sm text-blue-400">Loading task details...</p>
  }

  if (error || !task) {
    return (
      <Card>
        <div className="space-y-4 text-center">
          <p className="text-sm text-red-400">{error || 'Task not found.'}</p>
          <Link
            to="/tasks"
            className="inline-flex items-center rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-blue-500 hover:text-blue-400"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to Tasks
          </Link>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Link to="/tasks" className="inline-flex items-center text-sm text-slate-400 transition hover:text-white">
        <ArrowLeft size={16} className="mr-2" />
        Back to Tasks
      </Link>

      <div>
        <p className="text-sm text-blue-400">Task Details</p>
        <h2 className="mt-1 text-2xl font-bold text-white">{task.title}</h2>
        <p className="mt-2 text-sm text-slate-400">Review the information and progress of this task.</p>
      </div>

      <Card title="Overview" description="Task information and current progress.">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <Folder size={16} /> Category
            </p>
            <p className="font-medium text-white">{task.category}</p>
          </div>

          <div>
            <p className="mb-2 text-sm text-slate-400">Status</p>
            <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${statusColor}`}>
              {task.status}
            </span>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <Flag size={16} /> Priority
            </p>
            <p className={`font-medium ${priorityColor}`}>{task.priority}</p>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <CalendarDays size={16} /> Due Date
            </p>
            <p className="font-medium text-white">{formatDate(task.dueDate)}</p>
          </div>
        </div>
      </Card>

      <Card title="Activity Information" description="Task creation and last update dates.">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <Clock size={16} /> Created
            </p>
            <p className="text-sm text-white">{formatDate(task.createdAt)}</p>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <Clock size={16} /> Last Updated
            </p>
            <p className="text-sm text-white">{formatDate(task.updatedAt)}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default TaskDetails

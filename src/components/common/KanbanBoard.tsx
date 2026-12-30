import { useState } from 'react'
import type { DragEvent } from 'react'
import { CalendarDays, GripVertical, ListTodo } from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../ui/Card'
import type { Task, TaskStatus } from '../../types/task'

interface KanbanBoardProps {
  tasks: Task[]
  onStatusChange: (taskId: string, status: TaskStatus) => Promise<void>
}

const columns: {
  status: TaskStatus
  description: string
  color: string
  badge: string
}[] = [
  {
    status: 'Pending',
    description: 'Waiting to be started',
    color: 'border-amber-500',
    badge: 'bg-amber-500/10 text-amber-400',
  },
  {
    status: 'In Progress',
    description: 'Currently being worked on',
    color: 'border-blue-500',
    badge: 'bg-blue-500/10 text-blue-400',
  },
  {
    status: 'Completed',
    description: 'Successfully finished',
    color: 'border-emerald-500',
    badge: 'bg-emerald-500/10 text-emerald-400',
  },
]

const priorityStyles = {
  High: 'bg-red-500/10 text-red-400',
  Medium: 'bg-amber-500/10 text-amber-400',
  Low: 'bg-slate-700 text-slate-300',
}

const isTaskOverdue = (task: Task) => {
  const today = new Date()
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  return (
    task.status !== 'Completed' &&
    task.dueDate !== '' &&
    task.dueDate !== 'No due date' &&
    task.dueDate < todayString
  )
}
function KanbanBoard({ tasks, onStatusChange }: KanbanBoardProps) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null)
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null)
  const [activeColumn, setActiveColumn] = useState<TaskStatus | null>(null)

  const handleDragStart = (
    event: DragEvent<HTMLDivElement>,
    taskId: string,
  ) => {
    setDraggedTaskId(taskId)
    event.dataTransfer.setData('text/plain', taskId)
    event.dataTransfer.effectAllowed = 'move'
  }

  const handleDrop = async (
    event: DragEvent<HTMLDivElement>,
    status: TaskStatus,
  ) => {
    event.preventDefault()

    const taskId = event.dataTransfer.getData('text/plain') || draggedTaskId

    if (!taskId) return

    setActiveColumn(null)
    setDraggedTaskId(null)

    const task = tasks.find((item) => item.id === taskId)

    if (!task || task.status === status || updatingTaskId) return

    setUpdatingTaskId(taskId)

    try {
      await onStatusChange(taskId, status)
    } catch {
      // The parent component handles API errors and user notifications.
    } finally {
      setUpdatingTaskId(null)
    }
  }

  const handleStatusSelect = async (
    taskId: string,
    status: TaskStatus,
  ) => {
    const task = tasks.find((item) => item.id === taskId)

    if (!task || task.status === status || updatingTaskId) return

    setUpdatingTaskId(taskId)

    try {
      await onStatusChange(taskId, status)
    } catch {
      // The parent component handles API errors and user notifications.
    } finally {
      setUpdatingTaskId(null)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {columns.map((column) => {
        const columnTasks = tasks.filter(
          (task) => task.status === column.status,
        )

        return (
          <div
            key={column.status}
            onDragOver={(event) => {
              event.preventDefault()
              event.dataTransfer.dropEffect = 'move'
              setActiveColumn(column.status)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                setActiveColumn(null)
              }
            }}
            onDrop={(event) => void handleDrop(event, column.status)}
            className={`min-h-64 rounded-xl border border-slate-800 bg-slate-950/50 p-4 transition ${
              activeColumn === column.status
                ? 'border-blue-500 bg-blue-500/5'
                : ''
            }`}
          >
            <div className={`mb-4 border-l-4 pl-3 ${column.color}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">
                  {column.status}
                </h3>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${column.badge}`}>
                  {columnTasks.length}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {column.description}
              </p>
            </div>

            <div className="space-y-3">
              {columnTasks.length > 0 ? (
                columnTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable={updatingTaskId !== task.id}
                    onDragStart={(event) => handleDragStart(event, task.id)}
                    onDragEnd={() => {
                      setDraggedTaskId(null)
                      setActiveColumn(null)
                    }}
                    className={`cursor-grab active:cursor-grabbing ${
                      draggedTaskId === task.id ? 'opacity-40' : ''
                    }`}
                  >
                    <Card className="border-slate-700 transition hover:border-blue-500">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="break-words text-sm font-semibold text-white">
                            {task.title}
                          </h4>
                          <p className="mt-1 text-xs text-slate-500">
                            {task.category}
                          </p>
                        </div>

                        <GripVertical
                          size={18}
                          className="shrink-0 text-slate-500"
                          aria-label="Drag task"
                        />
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityStyles[task.priority]}`}>
                          {task.priority}
                        </span>

                        {isTaskOverdue(task) && (
                          <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-400">
                            Overdue
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <CalendarDays size={13} />
                          {task.dueDate || 'No due date'}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-800 pt-3">
                        <Link
                          to={`/tasks/${task.id}`}
                          className="text-xs font-medium text-blue-400 transition hover:text-blue-300"
                        >
                          View details
                        </Link>

                        <select
                          aria-label={`Change status of ${task.title}`}
                          value={task.status}
                          disabled={updatingTaskId === task.id}
                          onChange={(event) =>
                            void handleStatusSelect(
                              task.id,
                              event.target.value as TaskStatus,
                            )
                          }
                          className="max-w-32 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-slate-300 outline-none focus:border-blue-500 disabled:opacity-50"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>

                      {updatingTaskId === task.id && (
                        <p className="mt-2 text-xs text-blue-400">
                          Updating status...
                        </p>
                      )}
                    </Card>
                  </div>
                ))
              ) : (
                <div className="flex min-h-32 flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 text-slate-500">
                  <ListTodo size={24} className="mb-2" />
                  <p className="text-xs">No tasks in this column</p>
                  <p className="mt-1 text-xs">Drag tasks here</p>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default KanbanBoard


import { CalendarDays } from 'lucide-react'
import type { Task } from '../../types/task'

interface RecentTasksProps {
  tasks: Task[]
}

function RecentTasks({ tasks }: RecentTasksProps) {
  const recentTasks = [...tasks]
    .sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime()
      const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime()
      return dateB - dateA
    })
    .slice(0, 5)

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">Recent Tasks</h3>
        <p className="mt-1 text-sm text-slate-400">
          Your five most recently updated tasks.
        </p>
      </div>

      <div className="space-y-4">
        {recentTasks.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No tasks available yet. Create your first task to get started.
          </p>
        ) : (
          recentTasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <h4 className="font-medium text-white">{task.title}</h4>
                <p className="mt-1 text-xs text-slate-500">{task.category}</p>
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
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    task.priority === 'High'
                      ? 'bg-red-500/10 text-red-400'
                      : task.priority === 'Medium'
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-slate-500/10 text-slate-400'
                  }`}
                >
                  {task.priority}
                </span>

                <span className="flex items-center gap-2 text-xs text-slate-400">
                  <CalendarDays size={15} />
                  {task.dueDate || 'No due date'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

export default RecentTasks


import { AlertCircle, CalendarDays } from 'lucide-react'
import type { Task } from '../../types/task'

interface OverdueTasksProps {
  tasks: Task[]
}

function getDaysOverdue(dueDate: string) {
  const [year, month, day] = dueDate.split('-').map(Number)
  const due = Date.UTC(year, month - 1, day)
  const today = new Date()
  const todayUTC = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  )

  return Math.floor((todayUTC - due) / (1000 * 60 * 60 * 24))
}

function OverdueTasks({ tasks }: OverdueTasksProps) {
  const overdueTasks = tasks
    .filter(
      (task) =>
        task.dueDate &&
        task.status !== 'Completed' &&
        getDaysOverdue(task.dueDate) > 0,
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5)

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <AlertCircle size={20} className="text-red-400" />
          <h3 className="text-lg font-semibold text-white">
            Overdue Tasks
          </h3>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Tasks that are past their due date and still need attention.
        </p>
      </div>

      <div className="space-y-4">
        {overdueTasks.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Great job! You have no overdue tasks.
          </p>
        ) : (
          overdueTasks.map((task) => {
            const daysOverdue = getDaysOverdue(task.dueDate)

            return (
              <div
                key={task.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h4 className="font-medium text-white">{task.title}</h4>
                  <p className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <CalendarDays size={14} />
                    Due: {task.dueDate}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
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

                  <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400">
                    {daysOverdue} {daysOverdue === 1 ? 'day' : 'days'} overdue
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </section>
  )
}

export default OverdueTasks

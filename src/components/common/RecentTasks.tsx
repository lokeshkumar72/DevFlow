import { CalendarDays } from 'lucide-react'

const recentTasks = [
  {
    id: 1,
    title: 'Complete project dashboard UI',
    category: 'Development',
    status: 'In Progress',
    dueDate: 'Dec 10, 2026',
  },
  {
    id: 2,
    title: 'Review React TypeScript concepts',
    category: 'Learning',
    status: 'Completed',
    dueDate: 'Dec 09, 2026',
  },
  {
    id: 3,
    title: 'Design authentication screens',
    category: 'Design',
    status: 'Pending',
    dueDate: 'Dec 12, 2026',
  },
  {
    id: 4,
    title: 'Prepare project documentation',
    category: 'Documentation',
    status: 'In Progress',
    dueDate: 'Dec 14, 2026',
  },
]

function RecentTasks() {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Recent Tasks</h3>
          <p className="mt-1 text-sm text-slate-400">
            Keep track of your latest activities.
          </p>
        </div>
        <button className="text-sm font-medium text-blue-400 transition hover:text-blue-300">
          View all
        </button>
      </div>

      <div className="space-y-4">
        {recentTasks.map((task) => (
          <div
            key={task.id}
            className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center"
          >
            <div>
              <h4 className="font-medium text-white">{task.title}</h4>
              <p className="mt-1 text-xs text-slate-500">{task.category}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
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

              <span className="flex items-center gap-2 text-xs text-slate-400">
                <CalendarDays size={15} />
                {task.dueDate}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default RecentTasks

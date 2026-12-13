import { useState } from 'react'
import { Plus, Search, SlidersHorizontal, CalendarDays } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import useDebounce from '../hooks/useDebounce'

const initialTasks = [
  {
    id: 1,
    title: 'Complete project dashboard UI',
    category: 'Development',
    status: 'In Progress',
    priority: 'High',
    dueDate: 'Dec 12, 2026',
  },
  {
    id: 2,
    title: 'Review React TypeScript concepts',
    category: 'Learning',
    status: 'Completed',
    priority: 'Medium',
    dueDate: 'Dec 11, 2026',
  },
  {
    id: 3,
    title: 'Design authentication screens',
    category: 'Design',
    status: 'Pending',
    priority: 'High',
    dueDate: 'Dec 14, 2026',
  },
  {
    id: 4,
    title: 'Prepare project documentation',
    category: 'Documentation',
    status: 'Pending',
    priority: 'Low',
    dueDate: 'Dec 16, 2026',
  },
]

function Tasks() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)

  const filteredTasks = initialTasks.filter((task) =>
    task.title.toLowerCase().includes(debouncedSearch.toLowerCase()),
  )

  const completedTasks = initialTasks.filter(
    (task) => task.status === 'Completed',
  ).length

  const pendingTasks = initialTasks.filter(
    (task) => task.status === 'Pending',
  ).length

  const inProgressTasks = initialTasks.filter(
    (task) => task.status === 'In Progress',
  ).length

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">My Tasks</h2>
          <p className="mt-1 text-sm text-slate-400">
            Organize your work and track your progress.
          </p>
        </div>

        <Button>
          <Plus size={18} className="mr-2" />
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
    </div>
  )
}

export default Tasks






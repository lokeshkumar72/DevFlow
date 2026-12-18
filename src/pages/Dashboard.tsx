import { useEffect, useState } from 'react'
import {
  CheckSquare,
  Clock,
  ListTodo,
  Activity,
} from 'lucide-react'
import StatCard from '../components/common/StatCard'
import RecentTasks from '../components/common/RecentTasks'
import { getTasks } from '../services/taskService'
import type { Task } from '../types/task'

function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadTasks = async () => {
      try {
        setError('')
        const data = await getTasks()
        setTasks(data)
      } catch (error) {
        console.error('Failed to load dashboard tasks:', error)
        setError('Unable to load dashboard analytics.')
      } finally {
        setIsLoading(false)
      }
    }

    loadTasks()
  }, [])

  const completedTasks = tasks.filter(
    (task) => task.status === 'Completed',
  ).length

  const completionPercentage =
    tasks.length === 0
      ? 0
      : Math.round((completedTasks / tasks.length) * 100)

  const stats = [
    {
      title: 'Total Tasks',
      value: tasks.length,
      icon: ListTodo,
      iconColor: 'text-blue-400',
      iconBackground: 'bg-blue-500/10',
    },
    {
      title: 'Completed',
      value: tasks.filter((task) => task.status === 'Completed').length,
      icon: CheckSquare,
      iconColor: 'text-emerald-400',
      iconBackground: 'bg-emerald-500/10',
    },
    {
      title: 'In Progress',
      value: tasks.filter((task) => task.status === 'In Progress').length,
      icon: Activity,
      iconColor: 'text-amber-400',
      iconBackground: 'bg-amber-500/10',
    },
    {
      title: 'Pending',
      value: tasks.filter((task) => task.status === 'Pending').length,
      icon: Clock,
      iconColor: 'text-purple-400',
      iconBackground: 'bg-purple-500/10',
    },
  ]

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-white">Overview</h2>
        <p className="mt-1 text-sm text-slate-400">
          Track your productivity and stay on top of your work.
        </p>
      </section>

      {isLoading && (
        <p className="text-sm text-blue-400">Loading dashboard analytics...</p>
      )}

      {error && (
        <p className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </p>
      )}

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Task Completion Progress
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Your overall productivity
            </p>
          </div>

          <span className="text-2xl font-bold text-emerald-400">
            {completionPercentage}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>

        <p className="mt-3 text-sm text-slate-400">
          {completedTasks} of {tasks.length} tasks completed
        </p>
      </section>

      <RecentTasks tasks={tasks} />
    </div>
  )
}

export default Dashboard




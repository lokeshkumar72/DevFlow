import { lazy, Suspense, useEffect, useState } from 'react'
import {
  CheckSquare,
  Clock,
  ListTodo,
  Activity,
  CalendarDays,
  BarChart3,
  AlertCircle,
  Flame,
  Trophy,
} from 'lucide-react'
import StatCard from '../components/common/StatCard'
import RecentTasks from '../components/common/RecentTasks'
import OverdueTasks from '../components/common/OverdueTasks'
const TaskCompletionChart = lazy(() => import('../components/common/TaskCompletionChart'))
import { getTasks } from '../services/taskService'
import { calculateProductivityStreak, calculateTaskAnalytics } from '../utils/taskAnalytics'
import type { Task } from '../types/task'
import useTaskReminders from '../hooks/useTaskReminders'

function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useTaskReminders(tasks, isLoading)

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

  const analytics = calculateTaskAnalytics(tasks)
  const streak = calculateProductivityStreak(tasks)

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
      value: analytics.status.Completed,
      icon: CheckSquare,
      iconColor: 'text-emerald-400',
      iconBackground: 'bg-emerald-500/10',
    },
    {
      title: 'In Progress',
      value: analytics.status['In Progress'],
      icon: Activity,
      iconColor: 'text-amber-400',
      iconBackground: 'bg-amber-500/10',
    },
    {
      title: 'Pending',
      value: analytics.status.Pending,
      icon: Clock,
      iconColor: 'text-purple-400',
      iconBackground: 'bg-purple-500/10',
    },
    {
      title: 'Overdue',
      value: analytics.overdue,
      icon: AlertCircle,
      iconColor: 'text-red-400',
      iconBackground: 'bg-red-500/10',
    },
  ]

  const statusItems = [
    {
      label: 'Completed',
      count: analytics.status.Completed,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-400',
    },
    {
      label: 'In Progress',
      count: analytics.status['In Progress'],
      color: 'bg-amber-500',
      textColor: 'text-amber-400',
    },
    {
      label: 'Pending',
      count: analytics.status.Pending,
      color: 'bg-purple-500',
      textColor: 'text-purple-400',
    },
  ]

  const priorityItems = [
    {
      label: 'High',
      count: analytics.priority.High,
      color: 'bg-red-500',
      textColor: 'text-red-400',
    },
    {
      label: 'Medium',
      count: analytics.priority.Medium,
      color: 'bg-amber-500',
      textColor: 'text-amber-400',
    },
    {
      label: 'Low',
      count: analytics.priority.Low,
      color: 'bg-blue-500',
      textColor: 'text-blue-400',
    },
  ]

  const maxWeeklyActivity = Math.max(
    ...analytics.weeklyActivity.map((day) => day.count),
    1,
  )

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-white">Overview</h2>
        <p className="mt-1 text-sm text-slate-400">
          Track your productivity and stay on top of your work.
        </p>
      </section>

      {isLoading && (
        <p className="text-sm text-blue-400">
          Loading dashboard analytics...
        </p>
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

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
              <BarChart3 size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-white">Task Status</h3>
              <p className="text-xs text-slate-400">
                Distribution of your tasks
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {statusItems.map((item) => {
              const percentage =
                tasks.length === 0
                  ? 0
                  : Math.round((item.count / tasks.length) * 100)

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-slate-300">
                      {item.label}
                    </span>
                    <span className={`text-sm font-semibold ${item.textColor}`}>
                      {item.count} ({percentage}%)
                    </span>
                  </div>

                  <div
                    className="h-2 overflow-hidden rounded-full bg-slate-800"
                    role="progressbar"
                    aria-label={`${item.label} tasks`}
                    aria-valuenow={percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-red-500/10 p-2 text-red-400">
              <Activity size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-white">
                Priority Distribution
              </h3>
              <p className="text-xs text-slate-400">
                Tasks grouped by priority
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {priorityItems.map((item) => {
              const percentage =
                tasks.length === 0
                  ? 0
                  : Math.round((item.count / tasks.length) * 100)

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-slate-300">
                      {item.label} Priority
                    </span>
                    <span className={`text-sm font-semibold ${item.textColor}`}>
                      {item.count} ({percentage}%)
                    </span>
                  </div>

                  <div
                    className="h-2 overflow-hidden rounded-full bg-slate-800"
                    role="progressbar"
                    aria-label={`${item.label} priority tasks`}
                    aria-valuenow={percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Completion Rate"
          value={analytics.productivity.completionRate}
          icon={CheckSquare}
          iconColor="text-emerald-400"
          iconBackground="bg-emerald-500/10"
        />
        <StatCard
          title="Average Completion Time"
          value={analytics.productivity.averageCompletionTime}
          icon={Clock}
          iconColor="text-blue-400"
          iconBackground="bg-blue-500/10"
        />
        <StatCard
          title="Tasks Completed"
          value={analytics.productivity.completedTasks}
          icon={Activity}
          iconColor="text-purple-400"
          iconBackground="bg-purple-500/10"
        />
        <StatCard
          title="Current Streak (days)"
          value={streak.currentStreak}
          icon={Flame}
          iconColor="text-orange-400"
          iconBackground="bg-orange-500/10"
        />
        <StatCard
          title="Longest Streak (days)"
          value={streak.longestStreak}
          icon={Trophy}
          iconColor="text-yellow-400"
          iconBackground="bg-yellow-500/10"
        />
      </section>

      <Suspense fallback={
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
          Loading completion chart...
        </div>
      }>
        <TaskCompletionChart data={analytics.completionTrend} />
      </Suspense>

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400">
            <CalendarDays size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-white">Weekly Productivity</h3>
            <p className="text-xs text-slate-400">
              Tasks created over the last seven days
            </p>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-4">
          {analytics.weeklyActivity.map((day) => {
            const height =
              day.count === 0
                ? 4
                : Math.max(
                    (day.count / maxWeeklyActivity) * 100,
                    12,
                  )

            return (
              <div
                key={day.date}
                className="flex min-w-0 flex-col items-center gap-3"
              >
                <span className="text-xs font-medium text-slate-300">
                  {day.count}
                </span>

                <div
                  className="flex h-32 w-full items-end justify-center rounded-lg bg-slate-800/60 p-1"
                  title={`${day.date}: ${day.count} tasks created`}
                >
                  <div
                    className={`w-full max-w-8 rounded-t-md transition-all duration-500 ${
                      day.count > 0 ? 'bg-blue-500' : 'bg-slate-700'
                    }`}
                    style={{ height: `${height}%` }}
                  />
                </div>

                <span className="text-xs text-slate-400">
                  {day.day}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <OverdueTasks tasks={tasks} />
      <RecentTasks tasks={tasks} />
    </div>
  )
}

export default Dashboard



















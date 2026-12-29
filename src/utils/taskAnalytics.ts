import type { Task, TaskPriority, TaskStatus } from '../types/task'

export interface TaskAnalytics {
  status: Record<TaskStatus, number>
  priority: Record<TaskPriority, number>
  overdue: number
  weeklyActivity: {
    day: string
    date: string
    count: number
  }[]
  completionTrend: {
    day: string
    date: string
    count: number
  }[]
  productivity: {
    totalTasks: number
    completedTasks: number
    completionRate: number
    averageCompletionTime: number
  }
}

export function calculateTaskAnalytics(
  tasks: Task[],
  now: Date = new Date(),
): TaskAnalytics {
  const status: Record<TaskStatus, number> = {
    Pending: 0,
    'In Progress': 0,
    Completed: 0,
  }

  const priority: Record<TaskPriority, number> = {
    Low: 0,
    Medium: 0,
    High: 0,
  }

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')

  let overdue = 0

  tasks.forEach((task) => {
    status[task.status] += 1
    priority[task.priority] += 1

    if (
      task.dueDate &&
      task.dueDate < today &&
      task.status !== 'Completed'
    ) {
      overdue += 1
    }
  })

  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now)
    date.setDate(now.getDate() - (6 - index))

    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-')

    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      date: dateKey,
      count: tasks.filter((task) => {
        if (!task.createdAt) return false

        const createdAt = new Date(task.createdAt)

        if (Number.isNaN(createdAt.getTime())) return false

        const taskDate = [
          createdAt.getFullYear(),
          String(createdAt.getMonth() + 1).padStart(2, '0'),
          String(createdAt.getDate()).padStart(2, '0'),
        ].join('-')

        return taskDate === dateKey
      }).length,
    }
  })

  const completionTrend = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now)
    date.setDate(now.getDate() - (6 - index))

    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-')

    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      date: dateKey,
      count: tasks.filter((task) => {
        if (task.status !== 'Completed' || !task.completedAt) return false

        const completedAt = new Date(task.completedAt)

        if (Number.isNaN(completedAt.getTime())) return false

        const taskDate = [
          completedAt.getFullYear(),
          String(completedAt.getMonth() + 1).padStart(2, '0'),
          String(completedAt.getDate()).padStart(2, '0'),
        ].join('-')

        return taskDate === dateKey
      }).length,
    }
  })

  const completedTasks = status.Completed
  const totalTasks = tasks.length
  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)

  const completionDurations = tasks
    .filter(
      (task) =>
        task.status === 'Completed' &&
        task.createdAt &&
        task.completedAt,
    )
    .map((task) => {
      const createdAt = new Date(task.createdAt!).getTime()
      const completedAt = new Date(task.completedAt!).getTime()

      if (
        Number.isNaN(createdAt) ||
        Number.isNaN(completedAt) ||
        completedAt < createdAt
      ) {
        return null
      }

      return (completedAt - createdAt) / (1000 * 60 * 60 * 24)
    })
    .filter((duration): duration is number => duration !== null)

  const averageCompletionTime =
    completionDurations.length === 0
      ? 0
      : Math.round(
          (completionDurations.reduce((total, duration) => total + duration, 0) /
            completionDurations.length) *
            10,
        ) / 10

  const productivity = {
    totalTasks,
    completedTasks,
    completionRate,
    averageCompletionTime,
  }

  return {
    status,
    priority,
    overdue,
    weeklyActivity,
    completionTrend,
    productivity,
  }
}





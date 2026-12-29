import { describe, expect, it } from 'vitest'
import { calculateProductivityStreak, calculateTaskAnalytics } from './taskAnalytics'
import type { Task } from '../types/task'

const createTask = (overrides: Partial<Task> = {}): Task => ({
  id: '1',
  title: 'Test task',
  category: 'Development',
  status: 'Pending',
  priority: 'Medium',
  dueDate: '',
  ...overrides,
})

describe('calculateTaskAnalytics', () => {
  it('calculates task status counts correctly', () => {
    const tasks = [
      createTask({ status: 'Completed' }),
      createTask({ status: 'Completed', id: '2' }),
      createTask({ status: 'In Progress', id: '3' }),
      createTask({ status: 'Pending', id: '4' }),
    ]

    const result = calculateTaskAnalytics(tasks)

    expect(result.status).toEqual({
      Pending: 1,
      'In Progress': 1,
      Completed: 2,
    })
  })

  it('calculates priority counts correctly', () => {
    const tasks = [
      createTask({ priority: 'High' }),
      createTask({ priority: 'High', id: '2' }),
      createTask({ priority: 'Medium', id: '3' }),
      createTask({ priority: 'Low', id: '4' }),
    ]

    const result = calculateTaskAnalytics(tasks)

    expect(result.priority).toEqual({
      Low: 1,
      Medium: 1,
      High: 2,
    })
  })

  it('calculates task creation activity for the last seven days', () => {
    const now = new Date(2026, 11, 28, 12)

    const tasks = [
      createTask({ createdAt: '2026-12-28T09:00:00' }),
      createTask({ id: '2', createdAt: '2026-12-27T10:00:00' }),
      createTask({ id: '3', createdAt: '2026-12-27T14:00:00' }),
      createTask({ id: '4', createdAt: '2026-12-22T10:00:00' }),
      createTask({ id: '5', createdAt: '2026-12-21T10:00:00' }),
    ]

    const result = calculateTaskAnalytics(tasks, now)

    expect(result.weeklyActivity).toHaveLength(7)
    expect(result.weeklyActivity.map((day) => day.count)).toEqual([
      1, 0, 0, 0, 0, 2, 1,
    ])
  })

  it('ignores missing and invalid creation timestamps', () => {
    const tasks = [
      createTask(),
      createTask({ id: '2', createdAt: 'invalid-date' }),
      createTask({ id: '3', createdAt: '2026-12-28T09:00:00' }),
    ]

    const result = calculateTaskAnalytics(
      tasks,
      new Date(2026, 11, 28, 12),
    )

    expect(result.weeklyActivity[6].count).toBe(1)
    expect(
      result.weeklyActivity.reduce((total, day) => total + day.count, 0),
    ).toBe(1)
  })

  it('returns zero counts when there are no tasks', () => {
    const result = calculateTaskAnalytics([], new Date(2026, 11, 28))

    expect(result.status).toEqual({
      Pending: 0,
      'In Progress': 0,
      Completed: 0,
    })

    expect(result.priority).toEqual({
      Low: 0,
      Medium: 0,
      High: 0,
    })

    expect(result.weeklyActivity.every((day) => day.count === 0)).toBe(true)
  })
})

  it('counts overdue tasks excluding completed tasks and tasks due today', () => {
    const tasks = [
      createTask({ id: '1', dueDate: '2026-12-27' }),
      createTask({ id: '2', dueDate: '2026-12-26', status: 'In Progress' }),
      createTask({ id: '3', dueDate: '2026-12-27', status: 'Completed' }),
      createTask({ id: '4', dueDate: '2026-12-28' }),
      createTask({ id: '5', dueDate: '' }),
    ]

    const result = calculateTaskAnalytics(
      tasks,
      new Date(2026, 11, 28, 12),
    )

    expect(result.overdue).toBe(2)
  })

  it('returns zero overdue tasks when no tasks are overdue', () => {
    const tasks = [
      createTask({ dueDate: '2026-12-29' }),
      createTask({ dueDate: '2026-12-28' }),
      createTask({ dueDate: '2026-12-27', status: 'Completed' }),
    ]

    const result = calculateTaskAnalytics(
      tasks,
      new Date(2026, 11, 28, 12),
    )

    expect(result.overdue).toBe(0)
  })

describe('completionTrend', () => {
  it('counts completed tasks by day over the last seven days', () => {
    const now = new Date(2026, 11, 28, 12)

    const tasks = [
      createTask({
        id: '1',
        status: 'Completed',
        completedAt: '2026-12-28T09:00:00',
      }),
      createTask({
        id: '2',
        status: 'Completed',
        completedAt: '2026-12-27T10:00:00',
      }),
      createTask({
        id: '3',
        status: 'Completed',
        completedAt: '2026-12-27T14:00:00',
      }),
      createTask({
        id: '4',
        status: 'Pending',
        completedAt: '2026-12-28T11:00:00',
      }),
    ]

    const result = calculateTaskAnalytics(tasks, now)

    expect(result.completionTrend).toHaveLength(7)
    expect(result.completionTrend.map((day) => day.count)).toEqual([
      0, 0, 0, 0, 0, 2, 1,
    ])
  })

  it('ignores missing, invalid, and out-of-range completion dates', () => {
    const tasks = [
      createTask({ status: 'Completed' }),
      createTask({
        id: '2',
        status: 'Completed',
        completedAt: 'invalid-date',
      }),
      createTask({
        id: '3',
        status: 'Completed',
        completedAt: '2026-12-21T10:00:00',
      }),
      createTask({
        id: '4',
        status: 'Completed',
        completedAt: '2026-12-28T09:00:00',
      }),
    ]

    const result = calculateTaskAnalytics(
      tasks,
      new Date(2026, 11, 28, 12),
    )

    expect(result.completionTrend[6].count).toBe(1)
    expect(
      result.completionTrend.reduce((total, day) => total + day.count, 0),
    ).toBe(1)
  })

  it('returns zero completion counts when there are no tasks', () => {
    const result = calculateTaskAnalytics([], new Date(2026, 11, 28))

    expect(result.completionTrend.every((day) => day.count === 0)).toBe(true)
  })
})

describe('productivity', () => {
  it('calculates total tasks, completed tasks, and completion rate', () => {
    const tasks = [
      createTask({ status: 'Completed' }),
      createTask({ id: '2', status: 'Completed' }),
      createTask({ id: '3', status: 'In Progress' }),
      createTask({ id: '4', status: 'Pending' }),
    ]

    const result = calculateTaskAnalytics(tasks)

    expect(result.productivity).toMatchObject({
      totalTasks: 4,
      completedTasks: 2,
      completionRate: 50,
    })
  })

  it('calculates average completion time in days', () => {
    const tasks = [
      createTask({
        status: 'Completed',
        createdAt: '2026-12-25T10:00:00',
        completedAt: '2026-12-26T10:00:00',
      }),
      createTask({
        id: '2',
        status: 'Completed',
        createdAt: '2026-12-24T10:00:00',
        completedAt: '2026-12-26T10:00:00',
      }),
    ]

    const result = calculateTaskAnalytics(tasks)

    expect(result.productivity.averageCompletionTime).toBe(1.5)
  })

  it('ignores missing, invalid, and negative completion durations', () => {
    const tasks = [
      createTask({
        status: 'Completed',
        createdAt: '2026-12-25T10:00:00',
        completedAt: '2026-12-26T10:00:00',
      }),
      createTask({
        id: '2',
        status: 'Completed',
        createdAt: 'invalid-date',
        completedAt: '2026-12-26T10:00:00',
      }),
      createTask({
        id: '3',
        status: 'Completed',
        createdAt: '2026-12-25T10:00:00',
        completedAt: 'invalid-date',
      }),
      createTask({
        id: '4',
        status: 'Completed',
        createdAt: '2026-12-27T10:00:00',
        completedAt: '2026-12-26T10:00:00',
      }),
    ]

    const result = calculateTaskAnalytics(tasks)

    expect(result.productivity.averageCompletionTime).toBe(1)
  })

  it('returns zero productivity metrics when there are no tasks', () => {
    const result = calculateTaskAnalytics([])

    expect(result.productivity).toEqual({
      totalTasks: 0,
      completedTasks: 0,
      completionRate: 0,
      averageCompletionTime: 0,
    })
  })
})


describe('calculateProductivityStreak', () => {
  it('calculates the current and longest streak', () => {
    const tasks = [
      createTask({ status: 'Completed', completedAt: '2026-12-26T10:00:00' }),
      createTask({ id: '2', status: 'Completed', completedAt: '2026-12-27T10:00:00' }),
      createTask({ id: '3', status: 'Completed', completedAt: '2026-12-28T10:00:00' }),
    ]

    const result = calculateProductivityStreak(tasks, new Date(2026, 11, 28, 12))

    expect(result).toEqual({ currentStreak: 3, longestStreak: 3 })
  })

  it('counts multiple completions on the same day only once', () => {
    const tasks = [
      createTask({ status: 'Completed', completedAt: '2026-12-28T09:00:00' }),
      createTask({ id: '2', status: 'Completed', completedAt: '2026-12-28T15:00:00' }),
    ]

    const result = calculateProductivityStreak(tasks, new Date(2026, 11, 28, 12))

    expect(result).toEqual({ currentStreak: 1, longestStreak: 1 })
  })

  it('preserves the longest streak when a day is missed', () => {
    const tasks = [
      ...[22, 23, 24].map((day, index) =>
        createTask({
          id: String(index + 1),
          status: 'Completed',
          completedAt: `2026-12-${day}T10:00:00`,
        }),
      ),
      createTask({ id: '4', status: 'Completed', completedAt: '2026-12-27T10:00:00' }),
      createTask({ id: '5', status: 'Completed', completedAt: '2026-12-28T10:00:00' }),
    ]

    const result = calculateProductivityStreak(tasks, new Date(2026, 11, 28, 12))

    expect(result).toEqual({ currentStreak: 2, longestStreak: 3 })
  })

  it('allows a current streak when the last completion was yesterday', () => {
    const tasks = [
      createTask({ status: 'Completed', completedAt: '2026-12-27T10:00:00' }),
    ]

    const result = calculateProductivityStreak(tasks, new Date(2026, 11, 28, 12))

    expect(result.currentStreak).toBe(1)
  })

  it('returns zero streaks when there are no valid completions', () => {
    const tasks = [
      createTask({ status: 'Completed' }),
      createTask({ id: '2', status: 'Completed', completedAt: 'invalid-date' }),
    ]

    const result = calculateProductivityStreak(tasks, new Date(2026, 11, 28, 12))

    expect(result).toEqual({ currentStreak: 0, longestStreak: 0 })
  })
})

import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import OverdueTasks from './OverdueTasks'
import type { Task } from '../../types/task'

const createTask = (overrides: Partial<Task>): Task => ({
  id: '1',
  title: 'Test Task',
  category: 'Development',
  status: 'Pending',
  priority: 'Medium',
  dueDate: '',
  ...overrides,
})

describe('OverdueTasks', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('displays overdue tasks with priority and overdue duration', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-29T12:00:00'))

    const tasks = [
      createTask({
        id: '1',
        title: 'Fix Dashboard',
        priority: 'High',
        dueDate: '2026-12-27',
      }),
      createTask({
        id: '2',
        title: 'Update Tests',
        priority: 'Medium',
        dueDate: '2026-12-28',
      }),
    ]

    render(<OverdueTasks tasks={tasks} />)

    expect(screen.getByText('Fix Dashboard')).toBeInTheDocument()
    expect(screen.getByText('High')).toBeInTheDocument()
    expect(screen.getByText('2 days overdue')).toBeInTheDocument()
    expect(screen.getByText('1 day overdue')).toBeInTheDocument()
    expect(screen.getByText('Due: 2026-12-27')).toBeInTheDocument()
  })

  it('excludes completed tasks and tasks that are not overdue', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-29T12:00:00'))

    const tasks = [
      createTask({
        id: '1',
        title: 'Completed Task',
        status: 'Completed',
        dueDate: '2026-12-20',
      }),
      createTask({
        id: '2',
        title: 'Future Task',
        dueDate: '2026-12-30',
      }),
      createTask({
        id: '3',
        title: 'Today Task',
        dueDate: '2026-12-29',
      }),
    ]

    render(<OverdueTasks tasks={tasks} />)

    expect(screen.queryByText('Completed Task')).not.toBeInTheDocument()
    expect(screen.queryByText('Future Task')).not.toBeInTheDocument()
    expect(screen.queryByText('Today Task')).not.toBeInTheDocument()
    expect(
      screen.getByText('Great job! You have no overdue tasks.'),
    ).toBeInTheDocument()
  })

  it('displays overdue tasks in order of earliest due date', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-29T12:00:00'))

    const tasks = [
      createTask({
        id: '1',
        title: 'Recent Overdue Task',
        dueDate: '2026-12-28',
      }),
      createTask({
        id: '2',
        title: 'Oldest Overdue Task',
        dueDate: '2026-12-20',
      }),
    ]

    render(<OverdueTasks tasks={tasks} />)

    const headings = screen
      .getAllByRole('heading', { level: 4 })
      .map((heading) => heading.textContent)

    expect(headings[0]).toBe('Oldest Overdue Task')
    expect(headings[1]).toBe('Recent Overdue Task')
  })

  it('displays only the first five overdue tasks', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-29T12:00:00'))

    const tasks = Array.from({ length: 6 }, (_, index) =>
      createTask({
        id: String(index + 1),
        title: `Overdue Task ${index + 1}`,
        dueDate: `2026-12-${20 + index}`,
      }),
    )

    render(<OverdueTasks tasks={tasks} />)

    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(5)
    expect(screen.queryByText('Overdue Task 6')).not.toBeInTheDocument()
  })

  it('displays an empty state when there are no tasks', () => {
    render(<OverdueTasks tasks={[]} />)

    expect(
      screen.getByText('Great job! You have no overdue tasks.'),
    ).toBeInTheDocument()
  })
})

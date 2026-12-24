import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RecentTasks from './RecentTasks'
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

describe('RecentTasks', () => {
  it('displays the five most recently updated tasks first', () => {
    const tasks = [
      createTask({
        id: '1',
        title: 'Old Task',
        updatedAt: '2026-12-20T10:00:00.000Z',
      }),
      createTask({
        id: '2',
        title: 'Newest Task',
        updatedAt: '2026-12-24T10:00:00.000Z',
      }),
      createTask({
        id: '3',
        title: 'Middle Task',
        updatedAt: '2026-12-22T10:00:00.000Z',
      }),
      ...Array.from({ length: 4 }, (_, index) =>
        createTask({
          id: String(index + 4),
          title: `Extra Task ${index + 1}`,
          updatedAt: `2026-12-${19 - index}T10:00:00.000Z`,
        }),
      ),
    ]

    render(<RecentTasks tasks={tasks} />)

    const headings = screen
      .getAllByRole('heading', { level: 4 })
      .map((heading) => heading.textContent)

    expect(headings).toHaveLength(5)
    expect(headings[0]).toBe('Newest Task')
    expect(headings[1]).toBe('Middle Task')
    expect(headings[2]).toBe('Old Task')
    expect(headings[3]).toBe('Extra Task 1')
    expect(headings[4]).toBe('Extra Task 2')
    expect(screen.queryByText('Extra Task 3')).not.toBeInTheDocument()
    expect(screen.queryByText('Extra Task 1')).toBeInTheDocument()
  })

  it('uses createdAt when updatedAt is unavailable', () => {
    const tasks = [
      createTask({
        id: '1',
        title: 'Older Task',
        createdAt: '2026-12-20T10:00:00.000Z',
      }),
      createTask({
        id: '2',
        title: 'Newer Task',
        createdAt: '2026-12-24T10:00:00.000Z',
      }),
    ]

    render(<RecentTasks tasks={tasks} />)

    const headings = screen
      .getAllByRole('heading', { level: 4 })
      .map((heading) => heading.textContent)

    expect(headings[0]).toBe('Newer Task')
    expect(headings[1]).toBe('Older Task')
  })

  it('displays an empty state when there are no tasks', () => {
    render(<RecentTasks tasks={[]} />)

    expect(
      screen.getByText(
        'No tasks available yet. Create your first task to get started.',
      ),
    ).toBeInTheDocument()
  })
})


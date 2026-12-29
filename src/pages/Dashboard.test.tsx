import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Dashboard from './Dashboard'
import { getTasks } from '../services/taskService'
import type { Task } from '../types/task'

vi.mock('../services/taskService', () => ({
  getTasks: vi.fn(),
}))

vi.mock('../components/common/RecentTasks', () => ({
  default: ({ tasks }: { tasks: Task[] }) => (
    <div data-testid="recent-tasks">
      Recent tasks: {tasks.length}
    </div>
  ),
}))

vi.mock('../components/common/TaskCompletionChart', () => ({
  default: () => <div data-testid="task-completion-chart">Completion chart</div>,
}))

const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Build API',
    category: 'Development',
    status: 'Completed',
    priority: 'High',
    dueDate: '2026-12-25',
  },
  {
    id: '2',
    title: 'Design UI',
    category: 'Design',
    status: 'In Progress',
    priority: 'Medium',
    dueDate: '2026-12-26',
  },
  {
    id: '3',
    title: 'Write Tests',
    category: 'Testing',
    status: 'Pending',
    priority: 'Low',
    dueDate: '2026-12-27',
  },
  {
    id: '4',
    title: 'Fix Bugs',
    category: 'Development',
    status: 'Completed',
    priority: 'High',
    dueDate: '2026-12-28',
  },
]

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })


  it('displays the correct task statistics', async () => {
    vi.mocked(getTasks).mockResolvedValue(mockTasks)

    render(<Dashboard />)

    expect(await screen.findByText('Total Tasks')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getAllByText('Completed').length).toBeGreaterThan(0)
    expect(screen.getAllByText('In Progress').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Pending').length).toBeGreaterThan(0)

    expect(screen.getByText('2 of 4 tasks completed')).toBeInTheDocument()
  })
  it('calculates the completion percentage correctly', async () => {
    vi.mocked(getTasks).mockResolvedValue(mockTasks)

    render(<Dashboard />)

    expect(await screen.findByText('50%')).toBeInTheDocument()
  })

  it('shows zero progress when there are no tasks', async () => {
    vi.mocked(getTasks).mockResolvedValue([])

    render(<Dashboard />)

    expect(await screen.findByText('0%')).toBeInTheDocument()
    expect(screen.getByText('0 of 0 tasks completed')).toBeInTheDocument()
  })

  it('shows the loading message while tasks are being fetched', () => {
    vi.mocked(getTasks).mockReturnValue(new Promise(() => {}))

    render(<Dashboard />)

    expect(
      screen.getByText('Loading dashboard analytics...'),
    ).toBeInTheDocument()
  })

  it('shows an error message when fetching tasks fails', async () => {
    vi.mocked(getTasks).mockRejectedValue(new Error('Network error'))

    render(<Dashboard />)

    expect(
      await screen.findByText('Unable to load dashboard analytics.'),
    ).toBeInTheDocument()
  })

  it('passes fetched tasks to the RecentTasks component', async () => {
    vi.mocked(getTasks).mockResolvedValue(mockTasks)

    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByTestId('recent-tasks')).toHaveTextContent(
        'Recent tasks: 4',
      )
    })
  })
})

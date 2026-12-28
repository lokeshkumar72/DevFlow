import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Calendar from './Calendar'
import { getTasks } from '../services/taskService'
import type { Task } from '../types/task'

vi.mock('../services/taskService', () => ({
  getTasks: vi.fn(),
}))

const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Build API',
    category: 'Development',
    status: 'Completed',
    priority: 'High',
    dueDate: '2026-12-28',
  },
  {
    id: '2',
    title: 'Design UI',
    category: 'Design',
    status: 'In Progress',
    priority: 'Medium',
    dueDate: '2026-12-28',
  },
  {
    id: '3',
    title: 'Write Tests',
    category: 'Testing',
    status: 'Pending',
    priority: 'Low',
    dueDate: '2026-12-29',
  },
  {
    id: '4',
    title: 'No due date task',
    category: 'General',
    status: 'Pending',
    priority: 'Low',
    dueDate: '',
  },
]

describe('Calendar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getTasks).mockResolvedValue(mockTasks)
  })

  it('renders the current month and calendar controls', () => {
    render(<Calendar />)

    expect(screen.getByRole('heading', { name: 'Calendar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next month' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Today' })).toBeInTheDocument()
  })

  it('loads tasks from the task service', async () => {
    render(<Calendar />)

    await waitFor(() => {
      expect(getTasks).toHaveBeenCalledTimes(1)
    })
  })

  it('displays tasks when their due date is selected', async () => {
    render(<Calendar />)

    const taskDate = await screen.findByRole('button', {
      name: /Monday, December 28, 2026, 2 tasks/i,
    })

    fireEvent.click(taskDate)

    expect(await screen.findByText('Build API')).toBeInTheDocument()
    expect(screen.getByText('Design UI')).toBeInTheDocument()
    expect(screen.getByText('Completed')).toBeInTheDocument()
    expect(screen.getByText('In Progress')).toBeInTheDocument()
    expect(screen.getByText('High')).toBeInTheDocument()
    expect(screen.getByText('Medium')).toBeInTheDocument()
  })

  it('displays an empty state when a selected date has no tasks', async () => {
    render(<Calendar />)

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Wednesday, December 30, 2026',
      }),
    )

    expect(
      screen.getByText('No tasks scheduled for this date.'),
    ).toBeInTheDocument()
  })

  it('navigates to the next and previous months', () => {
    render(<Calendar />)

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }))

    expect(
      screen.getByText(/January 2027/),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }))

    expect(
      screen.getByText(/December 2026/),
    ).toBeInTheDocument()
  })

  it('shows an error when tasks fail to load', async () => {
    vi.mocked(getTasks).mockRejectedValue(new Error('Network error'))

    render(<Calendar />)

    expect(
      await screen.findByText('Unable to load calendar tasks. Please try again.'),
    ).toBeInTheDocument()
  })

  it('shows the loading state while tasks are being fetched', () => {
    vi.mocked(getTasks).mockReturnValue(new Promise(() => {}))

    render(<Calendar />)

    expect(screen.getByText('Loading calendar tasks...')).toBeInTheDocument()
  })
})

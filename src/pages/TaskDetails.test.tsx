import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import TaskDetails from './TaskDetails'
import {
  getTaskById,
  updateTask,
  getTaskComments,
  createTaskComment,
  deleteTaskComment,
  getTaskActivity,
} from '../services/taskService'
import { ToastProvider } from '../context/ToastContext'
import type { Task } from '../types/task'
import type { TaskComment, TaskActivity } from '../types/taskComment'

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 'user-123',
      name: 'Lokesh Kumar Singh',
      email: 'lokesh@example.com',
    },
  }),
}))

vi.mock('../services/taskService', () => ({
  getTaskById: vi.fn(),
  updateTask: vi.fn(),
  getTaskComments: vi.fn(),
  createTaskComment: vi.fn(),
  deleteTaskComment: vi.fn(),
  getTaskActivity: vi.fn(),
}))

const mockTask: Task = {
  id: '1',
  title: 'Build API',
  category: 'Development',
  status: 'In Progress',
  priority: 'High',
  dueDate: '2026-12-30',
  createdAt: '2026-12-20T10:00:00.000Z',
  updatedAt: '2026-12-25T10:00:00.000Z',
}

const mockComment: TaskComment = {
  id: 'comment-1',
  task: '1',
  content: 'API implementation is progressing well.',
  user: {
    id: 'user-123',
    name: 'Lokesh Kumar Singh',
  },
  createdAt: '2026-12-26T10:00:00.000Z',
  updatedAt: '2026-12-26T10:00:00.000Z',
}

const mockOtherComment: TaskComment = {
  id: 'comment-2',
  task: '1',
  content: 'Please review the API response.',
  user: {
    id: 'user-456',
    name: 'Other User',
  },
  createdAt: '2026-12-27T10:00:00.000Z',
  updatedAt: '2026-12-27T10:00:00.000Z',
}

const mockActivity: TaskActivity = {
  id: 'activity-1',
  task: '1',
  user: {
    id: 'user-123',
    name: 'Lokesh Kumar Singh',
  },
  action: 'created',
  description: 'Created this task',
  createdAt: '2026-12-20T10:00:00.000Z',
  updatedAt: '2026-12-20T10:00:00.000Z',
}

const renderTaskDetails = (path = '/tasks/1') =>
  render(
    <ToastProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/tasks/:id" element={<TaskDetails />} />
          <Route path="/tasks" element={<h1>Tasks Page</h1>} />
        </Routes>
      </MemoryRouter>
    </ToastProvider>,
  )

describe('TaskDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getTaskById).mockResolvedValue(mockTask)
    vi.mocked(getTaskComments).mockResolvedValue([])
    vi.mocked(getTaskActivity).mockResolvedValue([])
    vi.mocked(createTaskComment).mockResolvedValue(mockComment)
    vi.mocked(deleteTaskComment).mockResolvedValue(undefined)
    vi.mocked(updateTask).mockResolvedValue(mockTask)
  })

  it('shows a loading message while fetching task details', () => {
    vi.mocked(getTaskById).mockReturnValue(new Promise(() => {}))

    renderTaskDetails()

    expect(screen.getByText('Loading task details...')).toBeInTheDocument()
  })

  it('loads and displays task details', async () => {
    renderTaskDetails()

    expect(await screen.findByRole('heading', { name: 'Build API' })).toBeInTheDocument()
    expect(screen.getByText('Development')).toBeInTheDocument()
    expect(screen.getByText('In Progress')).toBeInTheDocument()
    expect(screen.getByText('High')).toBeInTheDocument()
    expect(screen.getByText('Overview')).toBeInTheDocument()
    expect(screen.getByText('Activity Information')).toBeInTheDocument()
    expect(screen.getByText('Comments')).toBeInTheDocument()
    expect(screen.getByText('Activity History')).toBeInTheDocument()

    await waitFor(() => {
      expect(getTaskById).toHaveBeenCalledWith('1')
      expect(getTaskComments).toHaveBeenCalledWith('1')
      expect(getTaskActivity).toHaveBeenCalledWith('1')
    })
  })

  it('displays an error when the task cannot be loaded', async () => {
    vi.mocked(getTaskById).mockRejectedValue(new Error('Network error'))

    renderTaskDetails()

    expect(
      await screen.findByText(/Unable to load this task/i),
    ).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /Back to Tasks/i })).toHaveAttribute('href', '/tasks')
  })

  it('opens the edit form with the current task information', async () => {
    renderTaskDetails()

    await screen.findByRole('heading', { name: 'Build API' })
    fireEvent.click(screen.getByRole('button', { name: /Edit Task/i }))

    expect(screen.getByLabelText('Task Title')).toHaveValue('Build API')
    expect(screen.getByLabelText('Category')).toHaveValue('Development')
    expect(screen.getByLabelText('Status')).toHaveValue('In Progress')
    expect(screen.getByLabelText('Priority')).toHaveValue('High')
    expect(screen.getByLabelText('Due Date')).toHaveValue('2026-12-30')
  })

  it('saves task updates and immediately displays the updated information', async () => {
    const updatedTask: Task = {
      ...mockTask,
      title: 'Build Authentication API',
      category: 'Backend',
      status: 'Completed',
      priority: 'Medium',
      dueDate: '2027-01-05',
    }

    vi.mocked(updateTask).mockResolvedValue(updatedTask)

    renderTaskDetails()

    await screen.findByRole('heading', { name: 'Build API' })
    fireEvent.click(screen.getByRole('button', { name: /Edit Task/i }))

    fireEvent.change(screen.getByLabelText('Task Title'), {
      target: { value: 'Build Authentication API' },
    })
    fireEvent.change(screen.getByLabelText('Category'), {
      target: { value: 'Backend' },
    })
    fireEvent.change(screen.getByLabelText('Status'), {
      target: { value: 'Completed' },
    })
    fireEvent.change(screen.getByLabelText('Priority'), {
      target: { value: 'Medium' },
    })
    fireEvent.change(screen.getByLabelText('Due Date'), {
      target: { value: '2027-01-05' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(await screen.findByRole('heading', {
      name: 'Build Authentication API',
    })).toBeInTheDocument()

    expect(screen.getByText('Backend')).toBeInTheDocument()
    expect(screen.getByText('Completed')).toBeInTheDocument()
    expect(screen.getByText('Medium')).toBeInTheDocument()
    expect(screen.getByText('5 January 2027')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Task updated successfully.')

    expect(updateTask).toHaveBeenCalledWith('1', {
      title: 'Build Authentication API',
      category: 'Backend',
      status: 'Completed',
      priority: 'Medium',
      dueDate: '2027-01-05',
    })
  })

  it('shows an error notification when updating a task fails', async () => {
    vi.mocked(updateTask).mockRejectedValue(new Error('Network error'))

    renderTaskDetails()

    await screen.findByRole('heading', { name: 'Build API' })
    fireEvent.click(screen.getByRole('button', { name: /Edit Task/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to update task. Please try again.',
    )

    expect(screen.getByRole('heading', { name: 'Build API' })).toBeInTheDocument()
  })

  it('displays comments and only allows deleting the current user comments', async () => {
    vi.mocked(getTaskComments).mockResolvedValue([
      mockComment,
      mockOtherComment,
    ])

    renderTaskDetails()

    expect(
      await screen.findByText('API implementation is progressing well.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Please review the API response.')).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Delete comment by Lokesh Kumar Singh' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Delete comment by Other User' }),
    ).not.toBeInTheDocument()
  })

  it('creates a comment and refreshes the activity history', async () => {
    renderTaskDetails()

    await screen.findByRole('heading', { name: 'Build API' })

    fireEvent.change(screen.getByLabelText('Add a comment'), {
      target: { value: '  API is ready for review.  ' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Post Comment' }))

    expect(
      await screen.findByText('API implementation is progressing well.'),
    ).toBeInTheDocument()

    expect(createTaskComment).toHaveBeenCalledWith(
      '1',
      'API is ready for review.',
    )
    expect(screen.getByLabelText('Add a comment')).toHaveValue('')
    expect(getTaskActivity).toHaveBeenCalledTimes(2)
  })

  it('deletes the current user comment and refreshes activity history', async () => {
    vi.mocked(getTaskComments).mockResolvedValue([mockComment])

    renderTaskDetails()

    await screen.findByText('API implementation is progressing well.')

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete comment by Lokesh Kumar Singh' }),
    )

    await waitFor(() => {
      expect(deleteTaskComment).toHaveBeenCalledWith('1', 'comment-1')
      expect(
        screen.queryByText('API implementation is progressing well.'),
      ).not.toBeInTheDocument()
    })

    expect(getTaskActivity).toHaveBeenCalledTimes(2)
  })

  it('displays task activity history', async () => {
    vi.mocked(getTaskActivity).mockResolvedValue([mockActivity])

    renderTaskDetails()

    expect(await screen.findByText('Created this task')).toBeInTheDocument()
    expect(screen.getByText(/Lokesh Kumar Singh/)).toBeInTheDocument()
  })

  it('navigates back to the Tasks page', async () => {
    renderTaskDetails()

    await screen.findByRole('heading', { name: 'Build API' })

    fireEvent.click(screen.getByRole('link', { name: /Back to Tasks/i }))

    expect(screen.getByRole('heading', { name: 'Tasks Page' })).toBeInTheDocument()
  })
})

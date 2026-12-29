import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import KanbanBoard from './KanbanBoard'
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

const renderBoard = (tasks: Task[], onStatusChange = vi.fn().mockResolvedValue(undefined)) =>
  render(
    <MemoryRouter>
      <KanbanBoard tasks={tasks} onStatusChange={onStatusChange} />
    </MemoryRouter>,
  )

describe('KanbanBoard', () => {
  it('renders all three status columns', () => {
    renderBoard([])

    expect(screen.getByRole('heading', { name: 'Pending' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'In Progress' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Completed' })).toBeInTheDocument()
  })

  it('displays tasks in their correct columns', () => {
    const tasks = [
      createTask({ id: '1', title: 'Pending Task', status: 'Pending' }),
      createTask({ id: '2', title: 'Active Task', status: 'In Progress' }),
      createTask({ id: '3', title: 'Finished Task', status: 'Completed' }),
    ]

    renderBoard(tasks)

    expect(screen.getByText('Pending Task')).toBeInTheDocument()
    expect(screen.getByText('Active Task')).toBeInTheDocument()
    expect(screen.getByText('Finished Task')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'View details' })).toHaveLength(3)
  })

  it('displays an empty state for columns without tasks', () => {
    renderBoard([])

    expect(screen.getAllByText('No tasks in this column')).toHaveLength(3)
    expect(screen.getAllByText('Drag tasks here')).toHaveLength(3)
  })

  it('updates task status using the status dropdown', async () => {
    const onStatusChange = vi.fn().mockResolvedValue(undefined)
    const task = createTask({ id: '1', title: 'Build UI' })

    renderBoard([task], onStatusChange)

    fireEvent.change(screen.getByRole('combobox', {
      name: 'Change status of Build UI',
    }), {
      target: { value: 'In Progress' },
    })

    await waitFor(() => {
      expect(onStatusChange).toHaveBeenCalledWith('1', 'In Progress')
    })
  })
  it('moves a task to another column using drag and drop', async () => {
    const onStatusChange = vi.fn().mockResolvedValue(undefined)
    const task = createTask({ id: '1', title: 'Drag Me' })

    renderBoard([task], onStatusChange)

    const dataTransfer = {
      setData: vi.fn(),
      getData: vi.fn().mockReturnValue('1'),
      effectAllowed: '',
      dropEffect: '',
    }

    const taskCard = screen.getByText('Drag Me').closest('[draggable="true"]')
    const completedColumn = screen.getByRole('heading', {
      name: 'Completed',
    }).closest('.min-h-64')

    expect(taskCard).toBeInTheDocument()
    expect(completedColumn).toBeInTheDocument()

    fireEvent.dragStart(taskCard!, { dataTransfer })
    fireEvent.drop(completedColumn!, { dataTransfer })

    await waitFor(() => {
      expect(onStatusChange).toHaveBeenCalledWith('1', 'Completed')
    })
  })
})


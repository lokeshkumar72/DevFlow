import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Tasks from './Tasks'
import { ToastProvider } from '../context/ToastContext'

const { mockUseTasks } = vi.hoisted(() => ({
  mockUseTasks: vi.fn(),
}))

vi.mock('../hooks/useTasks', () => ({
  default: () => mockUseTasks(),
}))

vi.mock('../hooks/useDebounce', () => ({
  default: (value: string) => value,
}))

const sampleTasks = [
  {
    id: '1',
    title: 'Build API',
    category: 'Development',
    status: 'In Progress',
    priority: 'High',
    dueDate: '2026-12-25',
  },
  {
    id: '2',
    title: 'Design Landing Page',
    category: 'Design',
    status: 'Pending',
    priority: 'Medium',
    dueDate: '2026-12-26',
  },
  {
    id: '3',
    title: 'Write Documentation',
    category: 'Documentation',
    status: 'Completed',
    priority: 'Low',
    dueDate: '2026-12-27',
  },
]

describe('Tasks search', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockUseTasks.mockReturnValue({
      tasks: sampleTasks,
      isLoading: false,
      error: null,
      fetchTasks: vi.fn(),
      addTask: vi.fn(),
      editTask: vi.fn(),
      removeTask: vi.fn(),
    })
  })

  const renderTasks = () =>
    render(
      <MemoryRouter>
        <ToastProvider>
          <Tasks />
        </ToastProvider>
      </MemoryRouter>,
    )

  it('searches tasks by title', () => {
    renderTasks()

    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'Build API' },
    })

    expect(screen.getByText('Build API')).toBeInTheDocument()
    expect(screen.queryByText('Design Landing Page')).not.toBeInTheDocument()
  })

  it('searches tasks by category', () => {
    renderTasks()

    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'Design' },
    })

    expect(screen.getByText('Design Landing Page')).toBeInTheDocument()
    expect(screen.queryByText('Build API')).not.toBeInTheDocument()
  })

  it('searches tasks by status', () => {
    renderTasks()

    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'Completed' },
    })

    expect(screen.getByText('Write Documentation')).toBeInTheDocument()
    expect(screen.queryByText('Build API')).not.toBeInTheDocument()
  })

  it('searches tasks by due date', () => {
    renderTasks()

    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: '2026-12-26' },
    })

    expect(screen.getByText('Design Landing Page')).toBeInTheDocument()
    expect(screen.queryByText('Build API')).not.toBeInTheDocument()
    expect(screen.queryByText('Write Documentation')).not.toBeInTheDocument()
  })
  it('filters tasks from the selected start date', () => {
    renderTasks()

    fireEvent.change(screen.getByLabelText('From Date'), {
      target: { value: '2026-12-26' },
    })

    expect(screen.getByText('Design Landing Page')).toBeInTheDocument()
    expect(screen.getByText('Write Documentation')).toBeInTheDocument()
    expect(screen.queryByText('Build API')).not.toBeInTheDocument()
  })
  it('filters tasks up to the selected end date', () => {
    renderTasks()

    fireEvent.change(screen.getByLabelText('To Date'), {
      target: { value: '2026-12-26' },
    })

    expect(screen.getByText('Build API')).toBeInTheDocument()
    expect(screen.getByText('Design Landing Page')).toBeInTheDocument()
    expect(screen.queryByText('Write Documentation')).not.toBeInTheDocument()
  })
  it('filters tasks within the selected date range', () => {
    renderTasks()

    fireEvent.change(screen.getByLabelText('From Date'), {
      target: { value: '2026-12-26' },
    })

    fireEvent.change(screen.getByLabelText('To Date'), {
      target: { value: '2026-12-26' },
    })

    expect(screen.getByText('Design Landing Page')).toBeInTheDocument()
    expect(screen.queryByText('Build API')).not.toBeInTheDocument()
    expect(screen.queryByText('Write Documentation')).not.toBeInTheDocument()
  })
  it('searches tasks by priority', () => {
    renderTasks()

    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'High' },
    })

    expect(screen.getByText('Build API')).toBeInTheDocument()
    expect(screen.queryByText('Design Landing Page')).not.toBeInTheDocument()
  })

  it('clears search and resets all filters', () => {
    renderTasks()

    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'Build API' },
    })

    const filters = screen.getAllByRole('combobox')

    fireEvent.change(filters[0], { target: { value: 'In Progress' } })
    fireEvent.change(filters[1], { target: { value: 'High' } })
    fireEvent.change(filters[2], { target: { value: 'Development' } })
    fireEvent.change(filters[3], { target: { value: 'priority' } })

    fireEvent.change(screen.getByLabelText('From Date'), {
      target: { value: '2026-12-25' },
    })

    fireEvent.change(screen.getByLabelText('To Date'), {
      target: { value: '2026-12-27' },
    })

    fireEvent.click(screen.getByLabelText('Overdue Only'))

    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters' }))

    expect(screen.getByPlaceholderText('Search tasks...')).toHaveValue('')
    expect(filters[0]).toHaveValue('All')
    expect(filters[1]).toHaveValue('All')
    expect(filters[2]).toHaveValue('All')
    expect(filters[3]).toHaveValue('newest')
    expect(screen.getByLabelText('From Date')).toHaveValue('')
    expect(screen.getByLabelText('To Date')).toHaveValue('')
    expect(screen.getByLabelText('Overdue Only')).not.toBeChecked()

    expect(screen.getByText('Build API')).toBeInTheDocument()
    expect(screen.getByText('Design Landing Page')).toBeInTheDocument()
    expect(screen.getByText('Write Documentation')).toBeInTheDocument()
  })

  it('shows an overdue badge only for overdue incomplete tasks', () => {
    const customTasks = [
      { ...sampleTasks[0], dueDate: '2020-01-01' },
      { ...sampleTasks[1], dueDate: '2099-01-01' },
      { ...sampleTasks[2], dueDate: '2020-01-01' },
    ]

    mockUseTasks.mockReturnValue({
      ...mockUseTasks(),
      tasks: customTasks,
    })

    renderTasks()

    expect(screen.getAllByText('Overdue')).toHaveLength(1)
    expect(screen.getByText('Build API')).toBeInTheDocument()
    expect(screen.getByText('Write Documentation')).toBeInTheDocument()
  })

  it('filters to overdue tasks only', () => {
    const customTasks = [
      { ...sampleTasks[0], dueDate: '2020-01-01' },
      { ...sampleTasks[1], dueDate: '2099-01-01' },
      { ...sampleTasks[2], dueDate: '2020-01-01' },
      {
        id: '4',
        title: 'Task Without Due Date',
        category: 'General',
        status: 'Pending',
        priority: 'Low',
        dueDate: '',
      },
    ]

    mockUseTasks.mockReturnValue({
      ...mockUseTasks(),
      tasks: customTasks,
    })

    renderTasks()

    fireEvent.click(screen.getByLabelText('Overdue Only'))

    expect(screen.getByText('Build API')).toBeInTheDocument()
    expect(screen.queryByText('Design Landing Page')).not.toBeInTheDocument()
    expect(screen.queryByText('Write Documentation')).not.toBeInTheDocument()
    expect(screen.queryByText('Task Without Due Date')).not.toBeInTheDocument()
  })

  it('filters tasks by selected category', () => {
    renderTasks()

    const categoryFilter = screen.getAllByRole('combobox')[2]

    fireEvent.change(categoryFilter, {
      target: { value: 'Development' },
    })

    expect(screen.getByText('Build API')).toBeInTheDocument()
    expect(screen.queryByText('Design Landing Page')).not.toBeInTheDocument()
    expect(screen.queryByText('Write Documentation')).not.toBeInTheDocument()
  })
  it('filters tasks by the Testing category', () => {
    mockUseTasks.mockReturnValue({
      ...mockUseTasks(),
      tasks: [
        ...sampleTasks,
        {
          id: '4',
          title: 'Write Unit Tests',
          category: 'Testing',
          status: 'Pending',
          priority: 'High',
          dueDate: '2026-12-28',
        },
      ],
    })

    renderTasks()

    const categoryFilter = screen.getAllByRole('combobox')[2]

    fireEvent.change(categoryFilter, {
      target: { value: 'Testing' },
    })

    expect(screen.getByText('Write Unit Tests')).toBeInTheDocument()
    expect(screen.queryByText('Build API')).not.toBeInTheDocument()
    expect(screen.queryByText('Design Landing Page')).not.toBeInTheDocument()
    expect(screen.queryByText('Write Documentation')).not.toBeInTheDocument()
  })
  it('creates a task with the selected category', async () => {
    renderTasks()

    const addTask = mockUseTasks.mock.results[0].value.addTask

    fireEvent.click(screen.getByRole('button', { name: 'Add Task' }))

    fireEvent.change(screen.getByPlaceholderText('Enter task title'), {
      target: { value: 'Learn TypeScript' },
    })

    const selects = screen.getAllByRole('combobox')

    fireEvent.change(selects[4], {
      target: { value: 'Learning' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Create Task' }))
    })

    expect(addTask).toHaveBeenCalledWith({
      title: 'Learn TypeScript',
      category: 'Learning',
      status: 'Pending',
      priority: 'Medium',
      dueDate: '',
    })
  })
  it('updates a task category when editing a task', async () => {
    renderTasks()

    const editTask = mockUseTasks.mock.results[0].value.editTask

    const taskTitle = screen.getByText('Build API')
    const taskCard = taskTitle.closest('.rounded-lg.border')

    expect(taskCard).not.toBeNull()

    const buttons = taskCard!.querySelectorAll('button')
    fireEvent.click(buttons[0])

    const categorySelect = screen.getAllByRole('combobox').find(
      (select) => (select as HTMLSelectElement).value === 'Development',
    )

    expect(categorySelect).toBeDefined()

    fireEvent.change(categorySelect!, {
      target: { value: 'Personal' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Update Task' }))
    })

    expect(editTask).toHaveBeenCalledWith(
      '1',
      expect.objectContaining({
        title: 'Build API',
        category: 'Personal',
      }),
    )
  })
  it('selects multiple tasks and deletes them together', async () => {
    renderTasks()

    const removeTask = mockUseTasks.mock.results[0].value.removeTask

    expect(
      screen.queryByRole('button', { name: /Delete Selected/ }),
    ).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Build API' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Design Landing Page' }))

    const deleteButton = screen.getByRole('button', {
      name: 'Delete Selected (2)',
    })

    await act(async () => {
      fireEvent.click(deleteButton)
    })

    expect(removeTask).toHaveBeenCalledTimes(2)
    expect(removeTask).toHaveBeenCalledWith('1')
    expect(removeTask).toHaveBeenCalledWith('2')
  })

  it('updates the status of multiple selected tasks together', async () => {
    renderTasks()

    const editTask = mockUseTasks.mock.results[0].value.editTask

    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Build API' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Design Landing Page' }))

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Set Completed' }))
    })

    expect(editTask).toHaveBeenCalledTimes(2)
    expect(editTask).toHaveBeenCalledWith('1', { status: 'Completed' })
    expect(editTask).toHaveBeenCalledWith('2', { status: 'Completed' })
  })
  it('creates a task with the Testing category', async () => {
    renderTasks()

    const addTask = mockUseTasks.mock.results[0].value.addTask

    fireEvent.click(screen.getByRole('button', { name: 'Add Task' }))

    fireEvent.change(screen.getByPlaceholderText('Enter task title'), {
      target: { value: 'Write Unit Tests' },
    })

    const selects = screen.getAllByRole('combobox')

    fireEvent.change(selects[4], {
      target: { value: 'Testing' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Create Task' }))
    })

    expect(addTask).toHaveBeenCalledWith({
      title: 'Write Unit Tests',
      category: 'Testing',
      status: 'Pending',
      priority: 'Medium',
      dueDate: '',
    })
  })

  it('searches tasks by task ID', () => {
    renderTasks()

    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: '2' },
    })

    expect(screen.getByText('Design Landing Page')).toBeInTheDocument()
    expect(screen.queryByText('Build API')).not.toBeInTheDocument()
    expect(screen.queryByText('Write Documentation')).not.toBeInTheDocument()
  })

  it('searches task IDs without case sensitivity', () => {
    const customTasks = [
      { ...sampleTasks[0], id: 'TASK-ABC-123' },
    ]

    mockUseTasks.mockReturnValue({
      ...mockUseTasks(),
      tasks: customTasks,
    })

    renderTasks()

    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'task-abc' },
    })

    expect(screen.getByText('Build API')).toBeInTheDocument()
  })
})

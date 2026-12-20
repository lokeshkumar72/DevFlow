import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Task } from '../types/task'

const apiMock = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('./api', () => ({
  default: apiMock,
}))

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from './taskService'

const mockMongoTask = {
  _id: 'task-123',
  title: 'Build DevFlow',
  category: 'Development',
  status: 'Pending' as const,
  priority: 'High' as const,
  dueDate: '2026-12-25',
}

const mockTask: Task = {
  id: 'task-123',
  title: 'Build DevFlow',
  category: 'Development',
  status: 'Pending',
  priority: 'High',
  dueDate: '2026-12-25',
}

describe('taskService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches tasks and maps MongoDB IDs correctly', async () => {
    apiMock.get.mockResolvedValue({
      data: {
        success: true,
        message: 'Tasks fetched',
        data: [mockMongoTask],
      },
    })

    const result = await getTasks()

    expect(apiMock.get).toHaveBeenCalledWith('/tasks')
    expect(result).toEqual([mockTask])
  })

  it('creates a task and maps the returned MongoDB ID', async () => {
    const newTask = { ...mockTask }
    delete (newTask as Partial<typeof mockTask>).id

    apiMock.post.mockResolvedValue({
      data: {
        success: true,
        message: 'Task created',
        data: mockMongoTask,
      },
    })

    const result = await createTask(newTask)

    expect(apiMock.post).toHaveBeenCalledWith('/tasks', newTask)
    expect(result).toEqual(mockTask)
  })

  it('updates a task', async () => {
    const updates = { status: 'Completed' as const }
    const updatedMongoTask = {
      ...mockMongoTask,
      status: 'Completed' as const,
    }

    apiMock.put.mockResolvedValue({
      data: {
        success: true,
        message: 'Task updated',
        data: updatedMongoTask,
      },
    })

    const result = await updateTask('task-123', updates)

    expect(apiMock.put).toHaveBeenCalledWith(
      '/tasks/task-123',
      updates,
    )
    expect(result.status).toBe('Completed')
    expect(result.id).toBe('task-123')
  })

  it('deletes a task', async () => {
    apiMock.delete.mockResolvedValue({
      data: {
        success: true,
        message: 'Task deleted',
      },
    })

    await expect(deleteTask('task-123')).resolves.toBeUndefined()

    expect(apiMock.delete).toHaveBeenCalledWith('/tasks/task-123')
  })
})


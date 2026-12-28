import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Task } from '../types/task'
import type { TaskComment, TaskActivity } from '../types/taskComment'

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
  getTaskComments,
  createTaskComment,
  deleteTaskComment,
  getTaskActivity,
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

const mockMongoComment = {
  _id: 'comment-123',
  task: 'task-123',
  content: 'API integration is complete.',
  user: {
    _id: 'user-123',
    name: 'Lokesh',
  },
  createdAt: '2026-12-28T10:00:00.000Z',
  updatedAt: '2026-12-28T10:00:00.000Z',
}

const mockComment: TaskComment = {
  id: 'comment-123',
  task: 'task-123',
  content: 'API integration is complete.',
  user: {
    id: 'user-123',
    name: 'Lokesh',
  },
  createdAt: '2026-12-28T10:00:00.000Z',
  updatedAt: '2026-12-28T10:00:00.000Z',
}

const mockMongoActivity = {
  _id: 'activity-123',
  task: 'task-123',
  user: {
    _id: 'user-123',
    name: 'Lokesh',
  },
  comment: 'comment-123',
  action: 'commented' as const,
  description: 'Added a comment',
  createdAt: '2026-12-28T10:00:00.000Z',
  updatedAt: '2026-12-28T10:00:00.000Z',
}

const mockActivity: TaskActivity = {
  id: 'activity-123',
  task: 'task-123',
  user: {
    id: 'user-123',
    name: 'Lokesh',
  },
  comment: 'comment-123',
  action: 'commented',
  description: 'Added a comment',
  createdAt: '2026-12-28T10:00:00.000Z',
  updatedAt: '2026-12-28T10:00:00.000Z',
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

    expect(apiMock.put).toHaveBeenCalledWith('/tasks/task-123', updates)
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

  it('fetches comments and maps comment and user IDs', async () => {
    apiMock.get.mockResolvedValue({
      data: {
        success: true,
        message: 'Comments fetched',
        data: [mockMongoComment],
      },
    })

    const result = await getTaskComments('task-123')

    expect(apiMock.get).toHaveBeenCalledWith('/tasks/task-123/comments')
    expect(result).toEqual([mockComment])
  })

  it('creates a comment and maps the returned IDs', async () => {
    apiMock.post.mockResolvedValue({
      data: {
        success: true,
        message: 'Comment created',
        data: mockMongoComment,
      },
    })

    const result = await createTaskComment(
      'task-123',
      'API integration is complete.',
    )

    expect(apiMock.post).toHaveBeenCalledWith(
      '/tasks/task-123/comments',
      { content: 'API integration is complete.' },
    )
    expect(result).toEqual(mockComment)
  })

  it('deletes a comment', async () => {
    apiMock.delete.mockResolvedValue({
      data: {
        success: true,
        message: 'Comment deleted',
      },
    })

    await expect(
      deleteTaskComment('task-123', 'comment-123'),
    ).resolves.toBeUndefined()

    expect(apiMock.delete).toHaveBeenCalledWith(
      '/tasks/task-123/comments/comment-123',
    )
  })

  it('fetches activity history and maps activity and user IDs', async () => {
    apiMock.get.mockResolvedValue({
      data: {
        success: true,
        message: 'Activity fetched',
        data: [mockMongoActivity],
      },
    })

    const result = await getTaskActivity('task-123')

    expect(apiMock.get).toHaveBeenCalledWith('/tasks/task-123/activity')
    expect(result).toEqual([mockActivity])
  })
})

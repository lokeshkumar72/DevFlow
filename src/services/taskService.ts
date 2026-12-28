import api from './api'
import type { Task } from '../types/task'
import type { TaskComment, TaskActivity } from '../types/taskComment'
import type { ApiResponse } from '../types/api'
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from '../types/taskForm'

type MongoTask = Omit<Task, 'id'> & {
  _id: string
}

type MongoUser = {
  _id: string
  name: string
}

type MongoTaskComment = Omit<TaskComment, 'id' | 'user'> & {
  _id: string
  user: MongoUser
}

type MongoTaskActivity = Omit<TaskActivity, 'id' | 'user'> & {
  _id: string
  user: MongoUser
}

const mapTask = (task: MongoTask): Task => {
  const { _id, ...taskData } = task

  return {
    ...taskData,
    id: _id,
  }
}

const mapComment = (comment: MongoTaskComment): TaskComment => {
  const { _id, user, ...commentData } = comment

  return {
    ...commentData,
    id: _id,
    user: {
      id: user._id,
      name: user.name,
    },
  }
}

const mapActivity = (activity: MongoTaskActivity): TaskActivity => {
  const { _id, user, ...activityData } = activity

  return {
    ...activityData,
    id: _id,
    user: {
      id: user._id,
      name: user.name,
    },
  }
}

export const getTasks = async (): Promise<Task[]> => {
  const response = await api.get<ApiResponse<MongoTask[]>>('/tasks')

  return response.data.data.map(mapTask)
}

export const getTaskById = async (id: string): Promise<Task> => {
  const response = await api.get<ApiResponse<MongoTask>>(`/tasks/${id}`)

  return mapTask(response.data.data)
}

export const createTask = async (
  task: CreateTaskInput,
): Promise<Task> => {
  const response = await api.post<ApiResponse<MongoTask>>('/tasks', task)

  return mapTask(response.data.data)
}

export const updateTask = async (
  id: string,
  updates: UpdateTaskInput,
): Promise<Task> => {
  const response = await api.put<ApiResponse<MongoTask>>(
    `/tasks/${id}`,
    updates,
  )

  return mapTask(response.data.data)
}

export const deleteTask = async (id: string): Promise<void> => {
  await api.delete(`/tasks/${id}`)
}

export const getTaskComments = async (
  taskId: string,
): Promise<TaskComment[]> => {
  const response = await api.get<ApiResponse<MongoTaskComment[]>>(
    `/tasks/${taskId}/comments`,
  )

  return response.data.data.map(mapComment)
}

export const createTaskComment = async (
  taskId: string,
  content: string,
): Promise<TaskComment> => {
  const response = await api.post<ApiResponse<MongoTaskComment>>(
    `/tasks/${taskId}/comments`,
    { content },
  )

  return mapComment(response.data.data)
}

export const deleteTaskComment = async (
  taskId: string,
  commentId: string,
): Promise<void> => {
  await api.delete(`/tasks/${taskId}/comments/${commentId}`)
}

export const getTaskActivity = async (
  taskId: string,
): Promise<TaskActivity[]> => {
  const response = await api.get<ApiResponse<MongoTaskActivity[]>>(
    `/tasks/${taskId}/activity`,
  )

  return response.data.data.map(mapActivity)
}

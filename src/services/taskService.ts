import api from './api'
import type { Task } from '../types/task'
import type { ApiResponse } from '../types/api'
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from '../types/taskForm'

type MongoTask = Omit<Task, 'id'> & {
  _id: string
}

const mapTask = (task: MongoTask): Task => {
  const { _id, ...taskData } = task

  return {
    ...taskData,
    id: _id,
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

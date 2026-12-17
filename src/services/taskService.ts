import api from './api'
import type { Task } from '../types/task'

export const getTasks = async (): Promise<Task[]> => {
  const response = await api.get('/tasks')

  return response.data.data.map((task: any) => ({
    ...task,
    id: task._id,
  }))
}

export const createTask = async (
  task: Omit<Task, 'id'>
): Promise<Task> => {
  const response = await api.post('/tasks', task)

  return {
    ...response.data.data,
    id: response.data.data._id,
  }
}

export const updateTask = async (
  id: string,
  updates: Partial<Task>
): Promise<Task> => {
  const response = await api.put(`/tasks/${id}`, updates)

  return {
    ...response.data.data,
    id: response.data.data._id,
  }
}

export const deleteTask = async (id: string): Promise<void> => {
  await api.delete(`/tasks/${id}`)
}

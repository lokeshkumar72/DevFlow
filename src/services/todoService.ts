import api from './api'
import type { Todo } from '../types/todo'

export const getTodos = async (): Promise<Todo[]> => {
  const response = await api.get<Todo[]>('/todos')
  return response.data
}
export const createTodo = async (
  todo: Omit<Todo, 'id'>,
): Promise<Todo> => {
  const response = await api.post<Todo>('/todos', todo)
  return response.data
}

export const updateTodo = async (
  id: number,
  updates: Partial<Omit<Todo, 'id'>>,
): Promise<Todo> => {
  const response = await api.put<Todo>(`/todos/${id}`, updates)
  return response.data
}

export const deleteTodo = async (id: number): Promise<void> => {
  await api.delete(`/todos/${id}`)
}

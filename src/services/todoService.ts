import axios from 'axios'
import type { Todo } from '../types/todo'

const todoApi = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const getTodos = async (): Promise<Todo[]> => {
  const response = await todoApi.get<Todo[]>('/todos')
  return response.data
}

export const createTodo = async (
  todo: Omit<Todo, 'id'>,
): Promise<Todo> => {
  const response = await todoApi.post<Todo>('/todos', todo)
  return response.data
}

export const updateTodo = async (
  id: number,
  updates: Partial<Omit<Todo, 'id'>>,
): Promise<Todo> => {
  const response = await todoApi.put<Todo>(`/todos/${id}`, updates)
  return response.data
}

export const deleteTodo = async (id: number): Promise<void> => {
  await todoApi.delete(`/todos/${id}`)
}

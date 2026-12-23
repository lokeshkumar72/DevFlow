import { useCallback, useEffect, useState } from 'react'
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../services/taskService'
import type { Task } from '../types/task'
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from '../types/taskForm'

function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchTasks = useCallback(async () => {
    try {
      setError('')
      setIsLoading(true)

      const data = await getTasks()
      setTasks(data)
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
      setError('Unable to load tasks. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const addTask = async (taskData: CreateTaskInput) => {
    try {
      const newTask = await createTask(taskData)
      setTasks((previousTasks) => [newTask, ...previousTasks])
      return newTask
    } catch (error) {
      console.error('Failed to create task:', error)
      throw error
    }
  }

  const editTask = async (
    taskId: string,
    updates: UpdateTaskInput,
  ) => {
    try {
      const updatedTask = await updateTask(taskId, updates)

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task.id === taskId ? updatedTask : task,
        ),
      )

      return updatedTask
    } catch (error) {
      console.error('Failed to update task:', error)
      throw error
    }
  }

  const removeTask = async (taskId: string) => {
    try {
      await deleteTask(taskId)

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task.id !== taskId),
      )
    } catch (error) {
      console.error('Failed to delete task:', error)
      throw error
    }
  }

  return {
    tasks,
    isLoading,
    error,
    fetchTasks,
    addTask,
    editTask,
    removeTask,
  }
}

export default useTasks

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed'

export type TaskPriority = 'Low' | 'Medium' | 'High'

export interface Task {
  id: string
  title: string
  category: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string
  createdAt?: string
  updatedAt?: string
  completedAt?: string | null
}

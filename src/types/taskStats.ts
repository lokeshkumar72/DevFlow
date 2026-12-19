import type { TaskStatus } from './task'

export type TaskStatusCounts = Record<TaskStatus, number>

export const initialTaskStatusCounts: TaskStatusCounts = {
  Pending: 0,
  'In Progress': 0,
  Completed: 0,
}

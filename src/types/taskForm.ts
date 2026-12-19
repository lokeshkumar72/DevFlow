import type { Task } from './task'

export type CreateTaskInput = Omit<Task, 'id'>

export type UpdateTaskInput = Partial<CreateTaskInput>

export type TaskSummary = Pick<Task, 'id' | 'title' | 'status'>

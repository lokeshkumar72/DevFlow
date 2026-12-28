export interface TaskComment {
  id: string
  task: string
  content: string
  user: {
    id: string
    name: string
  }
  createdAt: string
  updatedAt: string
}

export type TaskActivityAction =
  | 'created'
  | 'updated'
  | 'commented'
  | 'deleted'

export interface TaskActivity {
  id: string
  task: string
  user: {
    id: string
    name: string
  }
  comment?: string | null
  action: TaskActivityAction
  description: string
  createdAt: string
  updatedAt: string
}

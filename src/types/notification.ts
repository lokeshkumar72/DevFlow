export interface AppNotification {
  id: string
  title: string
  message: string
  createdAt: string
  read: boolean
  type?: 'task-reminder'
  reminderKey?: string
  taskId?: string
}

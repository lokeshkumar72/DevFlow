import { useCallback } from 'react'
import useLocalStorage from './useLocalStorage'
import type { AppNotification } from '../types/notification'

function useNotifications() {
  const [notifications, setNotifications] = useLocalStorage<AppNotification[]>(
    'devflow-notification-items',
    [],
  )

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length

  const addNotification = (title: string, message: string) => {
    const notification: AppNotification = {
      id: crypto.randomUUID(),
      title,
      message,
      createdAt: new Date().toISOString(),
      read: false,
    }

    setNotifications((previous) => [notification, ...previous])
  }

  const addTaskReminder = useCallback((
    taskId: string,
    reminderKey: string,
    title: string,
    message: string,
  ) => {
    setNotifications((previous) => {
      if (previous.some((item) => item.reminderKey === reminderKey)) {
        return previous
      }

      const notification: AppNotification = {
        id: crypto.randomUUID(),
        title,
        message,
        createdAt: new Date().toISOString(),
        read: false,
        type: 'task-reminder',
        reminderKey,
        taskId,
      }

      return [notification, ...previous]
    })
  }, [setNotifications])

  const markAsRead = (id: string) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification,
      ),
    )
  }

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({ ...notification, read: true })),
    )
  }
  const deleteNotification = (id: string) => {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id),
    )
  }

  const clearAllNotifications = () => {
    setNotifications([])
  }

  return {
    notifications,
    unreadCount,
    addNotification,
    addTaskReminder,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
  }
}

export default useNotifications


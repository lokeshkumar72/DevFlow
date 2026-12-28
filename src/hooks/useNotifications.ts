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

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
  }
}

export default useNotifications

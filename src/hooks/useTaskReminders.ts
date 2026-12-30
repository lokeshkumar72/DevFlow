import { useEffect } from 'react'
import type { Task } from '../types/task'
import useNotifications from './useNotifications'
import useLocalStorage from './useLocalStorage'

function useTaskReminders(tasks: Task[], isLoading: boolean) {
  const [notificationsEnabled] = useLocalStorage<boolean>(
    'devflow-notifications',
    true,
  )

  const [remindDueToday] = useLocalStorage<boolean>(
    'devflow-remind-due-today',
    true,
  )
  const [remindDueTomorrow] = useLocalStorage<boolean>(
    'devflow-remind-due-tomorrow',
    true,
  )

  const { addTaskReminder } = useNotifications()

  useEffect(() => {
    if (isLoading || !notificationsEnabled) return

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayKey = today.toLocaleDateString('en-CA')
    const tomorrowKey = tomorrow.toLocaleDateString('en-CA')

    tasks.forEach((task) => {
      if (
        task.status === 'Completed' ||
        !task.dueDate ||
        task.dueDate === 'No due date'
      ) {
        return
      }

      if (task.dueDate !== todayKey && task.dueDate !== tomorrowKey) {
        return
      }

      const isDueToday = task.dueDate === todayKey
      if (
        (isDueToday && !remindDueToday) ||
        (!isDueToday && !remindDueTomorrow)
      ) {
        return
      }

      const reminderKey = `${task.id}-${task.dueDate}`

      addTaskReminder(
        task.id,
        reminderKey,
        isDueToday ? 'Task due today' : 'Upcoming task reminder',
        `"${task.title}" is due ${isDueToday ? 'today' : 'tomorrow'}.`,
      )
    })
  }, [tasks, isLoading, notificationsEnabled, remindDueToday, remindDueTomorrow, addTaskReminder])
}

export default useTaskReminders


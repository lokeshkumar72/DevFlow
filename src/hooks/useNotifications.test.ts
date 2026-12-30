import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import useNotifications from './useNotifications'

describe('useNotifications', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('starts with an empty notification list', () => {
    const { result } = renderHook(() => useNotifications())

    expect(result.current.notifications).toEqual([])
    expect(result.current.unreadCount).toBe(0)
  })

  it('adds a notification and increases the unread count', () => {
    const { result } = renderHook(() => useNotifications())

    act(() => {
      result.current.addNotification('Task reminder', 'Complete your task.')
    })

    expect(result.current.notifications).toHaveLength(1)
    expect(result.current.notifications[0].title).toBe('Task reminder')
    expect(result.current.notifications[0].read).toBe(false)
    expect(result.current.unreadCount).toBe(1)
  })

  it('marks an individual notification as read', () => {
    const { result } = renderHook(() => useNotifications())

    act(() => {
      result.current.addNotification('Task reminder', 'Complete your task.')
    })

    const notificationId = result.current.notifications[0].id

    act(() => {
      result.current.markAsRead(notificationId)
    })

    expect(result.current.notifications[0].read).toBe(true)
    expect(result.current.unreadCount).toBe(0)
  })

  it('marks all notifications as read', () => {
    const { result } = renderHook(() => useNotifications())

    act(() => {
      result.current.addNotification('First task', 'Complete the first task.')
      result.current.addNotification('Second task', 'Complete the second task.')
    })

    expect(result.current.unreadCount).toBe(2)

    act(() => {
      result.current.markAllAsRead()
    })

    expect(result.current.unreadCount).toBe(0)
    expect(result.current.notifications.every((item) => item.read)).toBe(true)
  })

  it('deletes an individual notification', () => {
    const { result } = renderHook(() => useNotifications())

    act(() => {
      result.current.addNotification('First task', 'First message.')
      result.current.addNotification('Second task', 'Second message.')
    })

    const notificationId = result.current.notifications[0].id

    act(() => {
      result.current.deleteNotification(notificationId)
    })

    expect(result.current.notifications).toHaveLength(1)
    expect(result.current.notifications[0].title).toBe('First task')
  })

  it('clears all notifications', () => {
    const { result } = renderHook(() => useNotifications())

    act(() => {
      result.current.addNotification('First task', 'First message.')
      result.current.addNotification('Second task', 'Second message.')
    })

    act(() => {
      result.current.clearAllNotifications()
    })

    expect(result.current.notifications).toEqual([])
    expect(result.current.unreadCount).toBe(0)
  })
  it('persists notifications in localStorage', async () => {
    const { result } = renderHook(() => useNotifications())

    act(() => {
      result.current.addNotification('Saved task', 'This notification is saved.')
    })

    await waitFor(() => {
      const saved = JSON.parse(
        localStorage.getItem('devflow-notification-items') || '[]',
      )

      expect(saved).toHaveLength(1)
      expect(saved[0].title).toBe('Saved task')
    })
  })
})


import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import useTaskReminders from './useTaskReminders'
import type { Task } from '../types/task'

const createTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'task-1',
  title: 'Complete project',
  category: 'Work',
  status: 'Pending',
  priority: 'High',
  dueDate: '',
  ...overrides,
})

describe('useTaskReminders', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useRealTimers()
  })

  it('creates a reminder for a task due today', async () => {
    const today = new Date().toLocaleDateString('en-CA')
    const task = createTask({ dueDate: today })

    const { result } = renderHook(() =>
      useTaskReminders([task], false),
    )

    await waitFor(() => {
      expect(
        JSON.parse(localStorage.getItem('devflow-notification-items') || '[]'),
      ).toHaveLength(1)
    })

    expect(
      JSON.parse(localStorage.getItem('devflow-notification-items') || '[]')[0]
        .title,
    ).toBe('Task due today')

    expect(result.current).toBeUndefined()
  })

  it('creates a reminder for a task due tomorrow', async () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const dueDate = tomorrow.toLocaleDateString('en-CA')

    renderHook(() =>
      useTaskReminders([createTask({ dueDate })], false),
    )

    await waitFor(() => {
      const saved = JSON.parse(
        localStorage.getItem('devflow-notification-items') || '[]',
      )

      expect(saved).toHaveLength(1)
      expect(saved[0].title).toBe('Upcoming task reminder')
    })
  })

  it('does not create reminders for completed tasks', async () => {
    const today = new Date().toLocaleDateString('en-CA')

    renderHook(() =>
      useTaskReminders([
        createTask({ status: 'Completed', dueDate: today }),
      ], false),
    )

    await waitFor(() => {
      expect(localStorage.getItem('devflow-notification-items')).toBe('[]')
    })
  })

  it('does not create reminders when notifications are disabled', async () => {
    const today = new Date().toLocaleDateString('en-CA')
    localStorage.setItem('devflow-notifications', 'false')

    renderHook(() =>
      useTaskReminders([createTask({ dueDate: today })], false),
    )

    await waitFor(() => {
      expect(localStorage.getItem('devflow-notification-items')).toBe('[]')
    })
  })

  it('does not create reminders for tasks due today when that preference is disabled', async () => {
    const today = new Date().toLocaleDateString('en-CA')
    localStorage.setItem('devflow-remind-due-today', 'false')

    renderHook(() =>
      useTaskReminders([createTask({ dueDate: today })], false),
    )

    await waitFor(() => {
      expect(localStorage.getItem('devflow-notification-items')).toBe('[]')
    })
  })

  it('does not create reminders for tasks due tomorrow when that preference is disabled', async () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const dueDate = tomorrow.toLocaleDateString('en-CA')
    localStorage.setItem('devflow-remind-due-tomorrow', 'false')

    renderHook(() =>
      useTaskReminders([createTask({ dueDate })], false),
    )

    await waitFor(() => {
      expect(localStorage.getItem('devflow-notification-items')).toBe('[]')
    })
  })

  it('still creates tomorrow reminders when only today reminders are disabled', async () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const dueDate = tomorrow.toLocaleDateString('en-CA')
    localStorage.setItem('devflow-remind-due-today', 'false')

    renderHook(() =>
      useTaskReminders([createTask({ dueDate })], false),
    )

    await waitFor(() => {
      const saved = JSON.parse(
        localStorage.getItem('devflow-notification-items') || '[]',
      )
      expect(saved).toHaveLength(1)
      expect(saved[0].title).toBe('Upcoming task reminder')
    })
  })
  it('does not create duplicate reminders for the same task and date', async () => {
    const today = new Date().toLocaleDateString('en-CA')
    const task = createTask({ dueDate: today })

    const { rerender } = renderHook(
      ({ tasks }) => useTaskReminders(tasks, false),
      { initialProps: { tasks: [task] } },
    )

    await waitFor(() => {
      expect(
        JSON.parse(localStorage.getItem('devflow-notification-items') || '[]'),
      ).toHaveLength(1)
    })

    rerender({ tasks: [{ ...task, title: 'Updated project title' }] })

    await waitFor(() => {
      const saved = JSON.parse(
        localStorage.getItem('devflow-notification-items') || '[]',
      )

      expect(saved).toHaveLength(1)
    })
  })

  it('does not create reminders while tasks are loading', async () => {
    const today = new Date().toLocaleDateString('en-CA')

    renderHook(() =>
      useTaskReminders([createTask({ dueDate: today })], true),
    )

    expect(localStorage.getItem('devflow-notification-items')).toBe('[]')
  })
})



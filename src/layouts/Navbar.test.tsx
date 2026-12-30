import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Navbar from './Navbar'

const { mockLogout } = vi.hoisted(() => ({
  mockLogout: vi.fn(),
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: { name: 'Lokesh Kumar Singh' },
    logout: mockLogout,
  }),
}))

describe('Navbar', () => {
  beforeEach(() => {
    localStorage.clear()
    mockLogout.mockReset()
  })

  it('renders the user greeting and initials', () => {
    render(
      <MemoryRouter>
        <Navbar onMenuClick={vi.fn()} />
      </MemoryRouter>,
    )

    expect(screen.getByText(/welcome back, lokesh kumar singh/i)).toBeInTheDocument()
    expect(screen.getByText('LK')).toBeInTheDocument()
  })

  it('opens the notification dropdown', () => {
    render(
      <MemoryRouter>
        <Navbar onMenuClick={vi.fn()} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(screen.getByText("You're all caught up!")).toBeInTheDocument()
  })

  it('displays saved notifications and unread count', () => {
    localStorage.setItem(
      'devflow-notification-items',
      JSON.stringify([
        {
          id: 'notification-1',
          title: 'Task reminder',
          message: 'Complete your task.',
          createdAt: '2026-12-28T10:00:00.000Z',
          read: false,
        },
      ]),
    )

    render(
      <MemoryRouter>
        <Navbar onMenuClick={vi.fn()} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(screen.getByText('Task reminder')).toBeInTheDocument()
    expect(screen.getByText('1 unread notification')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mark Task reminder as read' })).toBeInTheDocument()
  })

  it('marks an individual notification as read', () => {
    localStorage.setItem(
      'devflow-notification-items',
      JSON.stringify([
        {
          id: 'notification-1',
          title: 'Task reminder',
          message: 'Complete your task.',
          createdAt: '2026-12-28T10:00:00.000Z',
          read: false,
        },
      ]),
    )

    render(
      <MemoryRouter>
        <Navbar onMenuClick={vi.fn()} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Mark Task reminder as read' }),
    )

    expect(screen.getByText('0 unread notifications')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Mark Task reminder as read' }),
    ).not.toBeInTheDocument()
  })

  it('marks all notifications as read', () => {
    localStorage.setItem(
      'devflow-notification-items',
      JSON.stringify([
        {
          id: 'notification-1',
          title: 'First task',
          message: 'First message.',
          createdAt: '2026-12-28T10:00:00.000Z',
          read: false,
        },
        {
          id: 'notification-2',
          title: 'Second task',
          message: 'Second message.',
          createdAt: '2026-12-28T11:00:00.000Z',
          read: false,
        },
      ]),
    )

    render(
      <MemoryRouter>
        <Navbar onMenuClick={vi.fn()} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))
    fireEvent.click(screen.getByRole('button', { name: /mark all read/i }))

    expect(screen.getByText('0 unread notifications')).toBeInTheDocument()
  })

  it('deletes an individual notification', () => {
    localStorage.setItem(
      'devflow-notification-items',
      JSON.stringify([
        {
          id: 'notification-1',
          title: 'Task reminder',
          message: 'Complete your task.',
          createdAt: '2026-12-28T10:00:00.000Z',
          read: false,
        },
      ]),
    )

    render(
      <MemoryRouter>
        <Navbar onMenuClick={vi.fn()} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete Task reminder' }))

    expect(screen.queryByText('Task reminder')).not.toBeInTheDocument()
    expect(screen.getByText("You're all caught up!")).toBeInTheDocument()
  })

  it('clears all notifications', () => {
    localStorage.setItem(
      'devflow-notification-items',
      JSON.stringify([
        {
          id: 'notification-1',
          title: 'First task',
          message: 'First message.',
          createdAt: '2026-12-28T10:00:00.000Z',
          read: false,
        },
        {
          id: 'notification-2',
          title: 'Second task',
          message: 'Second message.',
          createdAt: '2026-12-28T11:00:00.000Z',
          read: true,
        },
      ]),
    )

    render(
      <MemoryRouter>
        <Navbar onMenuClick={vi.fn()} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))

    expect(screen.queryByText('First task')).not.toBeInTheDocument()
    expect(screen.queryByText('Second task')).not.toBeInTheDocument()
    expect(screen.getByText("You're all caught up!")).toBeInTheDocument()
  })
  it('respects the notification setting', () => {
    localStorage.setItem('devflow-notifications', JSON.stringify(false))

    render(
      <MemoryRouter>
        <Navbar onMenuClick={vi.fn()} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(screen.getByText('Notifications are turned off')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open Settings' })).toBeInTheDocument()
  })

  it('filters notifications between all and unread', () => {
    localStorage.setItem(
      'devflow-notification-items',
      JSON.stringify([
        {
          id: 'notification-1',
          title: 'Unread task',
          message: 'This is unread.',
          createdAt: '2026-12-28T10:00:00.000Z',
          read: false,
        },
        {
          id: 'notification-2',
          title: 'Read task',
          message: 'This is read.',
          createdAt: '2026-12-28T11:00:00.000Z',
          read: true,
        },
      ]),
    )

    render(
      <MemoryRouter>
        <Navbar onMenuClick={vi.fn()} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(screen.getByText('Unread task')).toBeInTheDocument()
    expect(screen.getByText('Read task')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Unread (1)' }))

    expect(screen.getByText('Unread task')).toBeInTheDocument()
    expect(screen.queryByText('Read task')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'All (2)' }))

    expect(screen.getByText('Unread task')).toBeInTheDocument()
    expect(screen.getByText('Read task')).toBeInTheDocument()
  })
  it('navigates to task details when a task reminder is clicked', () => {
    localStorage.setItem(
      'devflow-notification-items',
      JSON.stringify([
        {
          id: 'reminder-1',
          title: 'Task due today',
          message: 'Complete your project.',
          createdAt: '2026-12-28T10:00:00.000Z',
          read: false,
          type: 'task-reminder',
          taskId: 'task-123',
        },
      ]),
    )

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Navbar onMenuClick={vi.fn()} />
        <Routes>
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
          <Route path="/tasks/:id" element={<div>Task Details Page</div>} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))
    fireEvent.click(screen.getByRole('button', { name: 'Task due today' }))

    expect(screen.getByText('Task Details Page')).toBeInTheDocument()
    expect(screen.queryByText('Task due today')).not.toBeInTheDocument()
  })
  it('navigates to the profile page when the avatar is clicked', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Navbar onMenuClick={vi.fn()} />
        <Routes>
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
          <Route path="/account" element={<div>My Profile Page</div>} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Open profile' }))
    expect(screen.getByText('My Profile Page')).toBeInTheDocument()
  })
})





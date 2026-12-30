import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Settings from './Settings'

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 'user-123',
      name: 'Lokesh Kumar Singh',
      email: 'lokesh@example.com',
    },
  }),
}))

describe('Settings', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders profile information', () => {
    render(<MemoryRouter><Settings /></MemoryRouter>)

    expect(screen.getAllByText('Lokesh Kumar Singh')).toHaveLength(2)
    expect(screen.getByText('lokesh@example.com')).toBeInTheDocument()
  })

  it('renders notification and appearance preferences', () => {
    render(<MemoryRouter><Settings /></MemoryRouter>)

    expect(screen.getByText('Notifications')).toBeInTheDocument()
    expect(screen.getByText('Dark Mode')).toBeInTheDocument()
  })

  it('persists the global notification preference', () => {
    render(<MemoryRouter><Settings /></MemoryRouter>)

    const toggle = screen.getByRole('checkbox', { name: /notifications/i })
    expect(toggle).toBeChecked()

    fireEvent.click(toggle)

    expect(localStorage.getItem('devflow-notifications')).toBe('false')
  })

  it('persists the due-today reminder preference', () => {
    render(<MemoryRouter><Settings /></MemoryRouter>)

    const toggle = screen.getByRole('checkbox', { name: /remind me about tasks due today/i })
    fireEvent.click(toggle)

    expect(localStorage.getItem('devflow-remind-due-today')).toBe('false')
  })

  it('persists the due-tomorrow reminder preference', () => {
    render(<MemoryRouter><Settings /></MemoryRouter>)

    const toggle = screen.getByRole('checkbox', { name: /remind me about tasks due tomorrow/i })
    fireEvent.click(toggle)

    expect(localStorage.getItem('devflow-remind-due-tomorrow')).toBe('false')
  })

  it('persists the dark mode preference', () => {
    render(<MemoryRouter><Settings /></MemoryRouter>)

    const toggle = screen.getByRole('checkbox', { name: /dark mode/i })
    fireEvent.click(toggle)

    expect(localStorage.getItem('devflow-dark-mode')).toBe('false')
  })

  it('renders account and security navigation links', () => {
    render(<MemoryRouter><Settings /></MemoryRouter>)

    expect(screen.getByRole('link', { name: /account settings/i })).toHaveAttribute('href', '/account')
    expect(screen.getByRole('link', { name: /account security/i })).toHaveAttribute('href', '/security')
  })
})


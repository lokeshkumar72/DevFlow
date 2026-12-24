import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import AccountSettings from './AccountSettings'

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 'user-123',
      name: 'Lokesh Kumar Singh',
      email: 'lokesh@example.com',
      createdAt: '2025-01-15T10:00:00.000Z',
    },
  }),
}))

describe('AccountSettings', () => {
  it('renders personal account information', () => {
    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Lokesh Kumar Singh' })).toBeInTheDocument()
    expect(screen.getByText('Personal account')).toBeInTheDocument()
  })

  it('displays the registered email address', () => {
    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    expect(screen.getByText('lokesh@example.com')).toBeInTheDocument()
  })

  it('displays the account ID', () => {
    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    expect(screen.getByText('user-123')).toBeInTheDocument()
  })

  it('displays the formatted account creation date', () => {
    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    expect(screen.getByText('15 January 2025')).toBeInTheDocument()
  })

  it('provides a link back to Settings', () => {
    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: /back to settings/i }))
      .toHaveAttribute('href', '/settings')
  })
})


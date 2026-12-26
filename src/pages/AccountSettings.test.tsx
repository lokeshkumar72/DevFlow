import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import AccountSettings from './AccountSettings'

const { mockUpdateUser, mockUpdateProfile } = vi.hoisted(() => ({
  mockUpdateUser: vi.fn(),
  mockUpdateProfile: vi.fn(),
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 'user-123',
      name: 'Lokesh Kumar Singh',
      email: 'lokesh@example.com',
      createdAt: '2025-01-15T10:00:00.000Z',
    },
    updateUser: mockUpdateUser,
  }),
}))

vi.mock('../services/authService', () => ({
  default: {
    updateProfile: mockUpdateProfile,
  },
}))

describe('AccountSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders personal account information', () => {
    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Lokesh Kumar Singh' }),
    ).toBeInTheDocument()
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

    expect(
      screen.getByRole('link', { name: /back to settings/i }),
    ).toHaveAttribute('href', '/settings')
  })

  it('opens the profile editing form', () => {
    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /edit profile/i }))

    expect(screen.getByLabelText('Full Name')).toHaveValue(
      'Lokesh Kumar Singh',
    )
    expect(
      screen.getByRole('button', { name: /save changes/i }),
    ).toBeInTheDocument()
  })

  it('updates the profile successfully', async () => {
    const updatedUser = {
      id: 'user-123',
      name: 'Lokesh Singh',
      email: 'lokesh@example.com',
      createdAt: '2025-01-15T10:00:00.000Z',
    }

    mockUpdateProfile.mockResolvedValue(updatedUser)

    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /edit profile/i }))

    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Lokesh Singh' },
    })

    fireEvent.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalledWith('Lokesh Singh')
      expect(mockUpdateUser).toHaveBeenCalledWith(updatedUser)
    })

    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent('Your profile has been updated successfully.')
  })

  it('validates an empty name', () => {
    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /edit profile/i }))

    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: '   ' },
    })

    fireEvent.click(screen.getByRole('button', { name: /save changes/i }))

    expect(screen.getByText('Full name is required.')).toBeInTheDocument()
    expect(mockUpdateProfile).not.toHaveBeenCalled()
  })

  it('displays an error when the profile update fails', async () => {
    mockUpdateProfile.mockRejectedValue(new Error('Update failed'))

    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /edit profile/i }))

    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'New Name' },
    })

    fireEvent.click(screen.getByRole('button', { name: /save changes/i }))

    expect(await screen.findByText('Update failed')).toBeInTheDocument()
    expect(mockUpdateUser).not.toHaveBeenCalled()
  })

  it('cancels editing and restores the original name', () => {
    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /edit profile/i }))

    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Temporary Name' },
    })

    fireEvent.click(screen.getByRole('button', { name: /cancel/i }))

    expect(screen.queryByLabelText('Full Name')).not.toBeInTheDocument()
    expect(screen.getAllByText('Lokesh Kumar Singh')).toHaveLength(2)
  })
})


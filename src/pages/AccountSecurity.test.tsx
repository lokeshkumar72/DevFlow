import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AccountSecurity from './AccountSecurity'

const {
  mockGetSessions,
  mockRevokeSession,
  mockLogoutOtherSessions,
  mockChangePassword,
  mockNavigate,
} = vi.hoisted(() => ({
  mockGetSessions: vi.fn(),
  mockRevokeSession: vi.fn(),
  mockLogoutOtherSessions: vi.fn(),
  mockChangePassword: vi.fn(),
  mockNavigate: vi.fn(),
}))

vi.mock('../services/authService', () => ({
  default: {
    getSessions: mockGetSessions,
    revokeSession: mockRevokeSession,
    logoutOtherSessions: mockLogoutOtherSessions,
    changePassword: mockChangePassword,
  },
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

const sessions = [
  {
    id: 'session-current',
    userAgent: 'Chrome Desktop',
    ipAddress: '127.0.0.1',
    createdAt: '2026-12-24T10:00:00.000Z',
    lastUsedAt: '2026-12-24T12:00:00.000Z',
    expiresAt: '2026-12-31T10:00:00.000Z',
    current: true,
  },
  {
    id: 'session-other',
    userAgent: 'Firefox Desktop',
    ipAddress: '192.168.1.10',
    createdAt: '2026-12-23T10:00:00.000Z',
    lastUsedAt: '2026-12-23T12:00:00.000Z',
    expiresAt: '2026-12-30T10:00:00.000Z',
    current: false,
  },
]

function renderAccountSecurity() {
  return render(
    <MemoryRouter>
      <AccountSecurity />
    </MemoryRouter>,
  )
}

describe('AccountSecurity', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetSessions.mockResolvedValue(sessions)
    mockRevokeSession.mockResolvedValue({})
    mockLogoutOtherSessions.mockResolvedValue({ revokedSessions: 1 })
    mockChangePassword.mockResolvedValue({
      success: true,
      message: 'Password changed successfully.',
    })
  })

  it('renders password fields and active sessions', async () => {
    renderAccountSecurity()

    expect(screen.getByLabelText('Current Password')).toBeInTheDocument()
    expect(screen.getByLabelText('New Password')).toBeInTheDocument()
    expect(screen.getByLabelText('Confirm New Password')).toBeInTheDocument()

    expect(await screen.findByText('Chrome Desktop')).toBeInTheDocument()
    expect(screen.getByText('Firefox Desktop')).toBeInTheDocument()
  })

  it('does not show a revoke button for the current session', async () => {
    renderAccountSecurity()

    await screen.findByText('Chrome Desktop')

    expect(screen.getAllByRole('button', { name: 'Revoke' })).toHaveLength(1)
  })

  it('revokes another session', async () => {
    renderAccountSecurity()

    await screen.findByText('Firefox Desktop')

    fireEvent.click(screen.getByRole('button', { name: 'Revoke' }))

    await waitFor(() => {
      expect(mockRevokeSession).toHaveBeenCalledWith('session-other')
    })

    expect(screen.queryByText('Firefox Desktop')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Session revoked successfully.',
    )
  })

  it('logs out from other devices', async () => {
    renderAccountSecurity()

    await screen.findByText('Firefox Desktop')

    fireEvent.click(
      screen.getByRole('button', { name: 'Log Out Other Devices' }),
    )

    await waitFor(() => {
      expect(mockLogoutOtherSessions).toHaveBeenCalled()
    })

    expect(screen.getByText('Chrome Desktop')).toBeInTheDocument()
    expect(screen.queryByText('Firefox Desktop')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Successfully logged out from 1 other session(s).',
    )
  })

  it('shows an error when new passwords do not match', async () => {
    renderAccountSecurity()

    fireEvent.change(screen.getByLabelText('Current Password'), {
      target: { value: 'currentPass' },
    })
    fireEvent.change(screen.getByLabelText('New Password'), {
      target: { value: 'newPassword123' },
    })
    fireEvent.change(screen.getByLabelText('Confirm New Password'), {
      target: { value: 'differentPassword' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }))

    expect(
      await screen.findByText('New passwords do not match.'),
    ).toBeInTheDocument()
    expect(mockChangePassword).not.toHaveBeenCalled()
  })

  it('changes the password and redirects to login', async () => {
    renderAccountSecurity()

    fireEvent.change(screen.getByLabelText('Current Password'), {
      target: { value: 'currentPass' },
    })
    fireEvent.change(screen.getByLabelText('New Password'), {
      target: { value: 'newPassword123' },
    })
    fireEvent.change(screen.getByLabelText('Confirm New Password'), {
      target: { value: 'newPassword123' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }))

    await waitFor(() => {
      expect(mockChangePassword).toHaveBeenCalledWith(
        'currentPass',
        'newPassword123',
      )
    })

    expect(mockNavigate).toHaveBeenCalledWith('/login', {
      replace: true,
      state: {
        message: 'Your password was changed. Please log in again.',
      },
    })
  })
})

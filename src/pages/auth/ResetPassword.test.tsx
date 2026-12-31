import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ResetPassword from './ResetPassword'
import authService from '../../services/authService'

vi.mock('../../services/authService', () => ({
  default: {
    resetPassword: vi.fn(),
  },
}))

vi.mock('axios', () => ({
  default: {
    isAxiosError: (error: unknown) =>
      Boolean(error && typeof error === 'object' && 'isAxiosError' in error),
  },
}))

const renderResetPassword = (token?: string) => {
  const initialEntry = token
    ? `/reset-password/${token}`
    : '/reset-password/'

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/reset-password/" element={<ResetPassword />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ResetPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the reset password form', () => {
    renderResetPassword('valid-token')

    expect(screen.getByText('Reset your password')).toBeInTheDocument()
    expect(screen.getByLabelText('New Password')).toBeInTheDocument()
    expect(screen.getByLabelText('Confirm New Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset Password' })).toBeInTheDocument()
  })

  it('rejects passwords shorter than 8 characters', async () => {
    renderResetPassword('valid-token')

    fireEvent.change(screen.getByLabelText('New Password'), {
      target: { value: 'short' },
    })
    fireEvent.change(screen.getByLabelText('Confirm New Password'), {
      target: { value: 'short' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Password must contain at least 8 characters.',
    )
    expect(authService.resetPassword).not.toHaveBeenCalled()
  })

  it('rejects passwords that exceed 72 UTF-8 bytes', async () => {
    renderResetPassword('valid-token')
    const longPassword = 'é'.repeat(37)

    fireEvent.change(screen.getByLabelText('New Password'), {
      target: { value: longPassword },
    })
    fireEvent.change(screen.getByLabelText('Confirm New Password'), {
      target: { value: longPassword },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Password must not exceed 72 bytes.',
    )
    expect(authService.resetPassword).not.toHaveBeenCalled()
  })

  it('rejects passwords that do not match', async () => {
    renderResetPassword('valid-token')

    fireEvent.change(screen.getByLabelText('New Password'), {
      target: { value: 'password123' },
    })
    fireEvent.change(screen.getByLabelText('Confirm New Password'), {
      target: { value: 'different123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Passwords do not match.',
    )
    expect(authService.resetPassword).not.toHaveBeenCalled()
  })

  it('submits the new password and displays success', async () => {
    vi.mocked(authService.resetPassword).mockResolvedValue({
      success: true,
      message: 'Password reset successfully. Please log in again.',
      data: null,
    })

    renderResetPassword('valid-token')

    fireEvent.change(screen.getByLabelText('New Password'), {
      target: { value: 'newPassword123' },
    })
    fireEvent.change(screen.getByLabelText('Confirm New Password'), {
      target: { value: 'newPassword123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    await waitFor(() => {
      expect(authService.resetPassword).toHaveBeenCalledWith(
        'valid-token',
        'newPassword123',
      )
    })

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Password reset successfully. Please log in again.',
    )
    expect(screen.getByRole('link', { name: 'Continue to login' })).toHaveAttribute(
      'href',
      '/login',
    )
  })

  it('displays an API error message', async () => {
    vi.mocked(authService.resetPassword).mockRejectedValue({
      isAxiosError: true,
      response: {
        data: {
          message: 'Invalid or expired reset link.',
        },
      },
    })

    renderResetPassword('valid-token')

    fireEvent.change(screen.getByLabelText('New Password'), {
      target: { value: 'newPassword123' },
    })
    fireEvent.change(screen.getByLabelText('Confirm New Password'), {
      target: { value: 'newPassword123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid or expired reset link.',
    )
  })

  it('displays a fallback error for unexpected failures', async () => {
    vi.mocked(authService.resetPassword).mockRejectedValue(new Error('Unexpected error'))

    renderResetPassword('valid-token')

    fireEvent.change(screen.getByLabelText('New Password'), {
      target: { value: 'newPassword123' },
    })
    fireEvent.change(screen.getByLabelText('Confirm New Password'), {
      target: { value: 'newPassword123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Please try again.',
    )
  })

  it('rejects a missing reset token', async () => {
    renderResetPassword()

    fireEvent.change(screen.getByLabelText('New Password'), {
      target: { value: 'newPassword123' },
    })
    fireEvent.change(screen.getByLabelText('Confirm New Password'), {
      target: { value: 'newPassword123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid password reset link.',
    )
    expect(authService.resetPassword).not.toHaveBeenCalled()
  })
})

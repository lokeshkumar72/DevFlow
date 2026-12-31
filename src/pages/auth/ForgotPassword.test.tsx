import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import ForgotPassword from './ForgotPassword'
import authService from '../../services/authService'

vi.mock('../../services/authService', () => ({
  default: {
    forgotPassword: vi.fn(),
  },
}))

vi.mock('axios', () => ({
  default: {
    isAxiosError: (error: unknown) =>
      Boolean(error && typeof error === 'object' && 'isAxiosError' in error),
  },
}))

describe('ForgotPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the forgot password form', () => {
    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>,
    )

    expect(screen.getByText('Forgot password?')).toBeInTheDocument()
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send Reset Link' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to login' })).toHaveAttribute('href', '/login')
  })

  it('submits the email and displays the success message', async () => {
    vi.mocked(authService.forgotPassword).mockResolvedValue({
      success: true,
      message: 'If an account with that email exists, a password reset link will be sent.',
      data: null,
    })

    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: ' lokesh@example.com ' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Send Reset Link' }))

    await waitFor(() => {
      expect(authService.forgotPassword).toHaveBeenCalledWith('lokesh@example.com')
    })

    expect(await screen.findByRole('status')).toHaveTextContent(
      'If an account with that email exists, a password reset link will be sent.',
    )
  })

  it('displays an API error message', async () => {
    vi.mocked(authService.forgotPassword).mockRejectedValue({
      isAxiosError: true,
      response: {
        data: {
          message: 'Please try again later.',
        },
      },
    })

    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'lokesh@example.com' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Send Reset Link' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please try again later.',
    )
  })

  it('displays a fallback error for unexpected failures', async () => {
    vi.mocked(authService.forgotPassword).mockRejectedValue(new Error('Unexpected error'))

    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'lokesh@example.com' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Send Reset Link' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Please try again.',
    )
  })
})

import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import AuthLayout from './AuthLayout'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import authService from '../../services/authService'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsSubmitting(true)

    try {
      const response = await authService.forgotPassword(email.trim())
      setSuccess(response.message || 'If an account with that email exists, a password reset link will be sent.')
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
          'Unable to process your request. Please try again.',
        )
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your registered email address and we'll send you a password reset link."
    >
      {success ? (
        <div
          className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4"
          role="status"
        >
          <p className="text-sm text-emerald-400">{success}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Email Address"
            id="forgot-password-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
          />

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Send Reset Link'}
          </Button>
        </form>
      )}

      <p className="mt-7 text-center text-sm text-slate-400">
        Remember your password?{' '}
        <Link
          to="/login"
          className="font-semibold text-blue-400 hover:text-blue-300"
        >
          Back to login
        </Link>
      </p>
    </AuthLayout>
  )
}

export default ForgotPassword


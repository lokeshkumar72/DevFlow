import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  Monitor,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import authService, { type AuthSession } from '../services/authService'

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || 'Something went wrong.'
  }

  return error instanceof Error ? error.message : 'Something went wrong.'
}

function AccountSecurity() {
  const navigate = useNavigate()

  const [sessions, setSessions] = useState<AuthSession[]>([])
  const [isLoadingSessions, setIsLoadingSessions] = useState(true)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isLoggingOutOthers, setIsLoggingOutOthers] = useState(false)
  const [revokingSessionId, setRevokingSessionId] = useState<string | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [sessionError, setSessionError] = useState('')
  const [sessionSuccess, setSessionSuccess] = useState('')

  useEffect(() => {
    const loadSessions = async () => {
      try {
        setSessionError('')
        const data = await authService.getSessions()
        setSessions(data)
      } catch (error) {
        setSessionError(getErrorMessage(error))
      } finally {
        setIsLoadingSessions(false)
      }
    }

    void loadSessions()
  }, [])

  const handlePasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    if (newPassword.length < 8) {
      setPasswordError('New password must contain at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.')
      return
    }

    if (currentPassword === newPassword) {
      setPasswordError('New password must be different from current password.')
      return
    }

    try {
      setIsChangingPassword(true)
      const response = await authService.changePassword(
        currentPassword,
        newPassword,
      )

      setPasswordSuccess(
        response.message || 'Password changed successfully.',
      )

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')

      window.dispatchEvent(new Event('auth:session-expired'))

      navigate('/login', {
        replace: true,
        state: {
          message: 'Your password was changed. Please log in again.',
        },
      })
    } catch (error) {
      setPasswordError(getErrorMessage(error))
    } finally {
      setIsChangingPassword(false)
    }
  }

  const handleRevokeSession = async (sessionId: string) => {
    try {
      setRevokingSessionId(sessionId)
      setSessionError('')
      setSessionSuccess('')

      await authService.revokeSession(sessionId)

      setSessions((previous) =>
        previous.filter((session) => session.id !== sessionId),
      )

      setSessionSuccess('Session revoked successfully.')
    } catch (error) {
      setSessionError(getErrorMessage(error))
    } finally {
      setRevokingSessionId(null)
    }
  }

  const handleLogoutOthers = async () => {
    try {
      setIsLoggingOutOthers(true)
      setSessionError('')
      setSessionSuccess('')

      const response = await authService.logoutOtherSessions()

      setSessions((previous) =>
        previous.filter((session) => session.current),
      )

      setSessionSuccess(
        `Successfully logged out from ${response.revokedSessions ?? 0} other session(s).`,
      )
    } catch (error) {
      setSessionError(getErrorMessage(error))
    } finally {
      setIsLoggingOutOthers(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/settings"
          className="mb-4 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Settings
        </Link>

        <h1 className="text-2xl font-bold text-white">Account Security</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your password and active devices.
        </p>
      </div>

      <Card
        title="Change Password"
        description="Use a strong password that you do not use elsewhere."
      >
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <Input
            label="Current Password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />

          <Input
            label="New Password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            helperText="Minimum 8 characters."
            required
          />

          <Input
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />

          {passwordError && (
            <p role="alert" className="text-sm text-red-400">
              {passwordError}
            </p>
          )}

          {passwordSuccess && (
            <p role="status" className="text-sm text-emerald-400">
              {passwordSuccess}
            </p>
          )}

          <div className="pt-2">
            <Button type="submit" disabled={isChangingPassword}>
              {isChangingPassword ? 'Changing Password...' : 'Update Password'}
            </Button>
          </div>

          <p className="text-xs text-slate-500">
            Changing your password will sign you out of all devices.
          </p>
        </form>
      </Card>

      <Card
        title="Active Sessions"
        description="Review devices currently signed in to your account."
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <ShieldCheck size={18} className="text-emerald-400" />
            {sessions.length} active session(s)
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogoutOthers}
            disabled={
              isLoggingOutOthers ||
              sessions.filter((session) => !session.current).length === 0
            }
          >
            {isLoggingOutOthers ? 'Signing Out...' : 'Log Out Other Devices'}
          </Button>
        </div>

        {sessionError && (
          <p role="alert" className="mb-4 text-sm text-red-400">
            {sessionError}
          </p>
        )}

        {sessionSuccess && (
          <p role="status" className="mb-4 text-sm text-emerald-400">
            {sessionSuccess}
          </p>
        )}

        {isLoadingSessions ? (
          <p className="py-6 text-center text-sm text-slate-400">
            Loading active sessions...
          </p>
        ) : sessions.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">
            No active sessions found.
          </p>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="rounded-lg bg-slate-800 p-3 text-blue-400">
                    {session.userAgent.toLowerCase().includes('mobile') ? (
                      <Smartphone size={21} />
                    ) : (
                      <Monitor size={21} />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-white">
                        {session.userAgent}
                      </p>

                      {session.current && (
                        <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs text-emerald-400">
                          Current Device
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      IP: {session.ipAddress}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Last active:{' '}
                      {new Date(session.lastUsedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {!session.current && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={revokingSessionId === session.id}
                    onClick={() => void handleRevokeSession(session.id)}
                  >
                    <Trash2 size={14} className="mr-2" />
                    {revokingSessionId === session.id
                      ? 'Revoking...'
                      : 'Revoke'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

export default AccountSecurity



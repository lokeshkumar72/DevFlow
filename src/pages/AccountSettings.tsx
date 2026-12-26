import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import {
  ArrowLeft,
  CalendarDays,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { useAuth } from '../hooks/useAuth'
import authService from '../services/authService'

function AccountSettings() {
  const { user, updateUser } = useAuth()

  const [name, setName] = useState(user?.name || '')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    setName(user?.name || '')
  }, [user?.name])

  const createdAtDate = user?.createdAt
    ? new Date(user.createdAt)
    : null

  const accountCreated =
    createdAtDate && !Number.isNaN(createdAtDate.getTime())
      ? createdAtDate.toLocaleDateString(undefined, {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : 'Not available'

  const handleCancel = () => {
    setName(user?.name || '')
    setIsEditing(false)
    setError('')
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Full name is required.')
      return
    }

    if (trimmedName.length > 100) {
      setError('Name cannot exceed 100 characters.')
      return
    }

    if (trimmedName === user?.name) {
      setIsEditing(false)
      setError('')
      return
    }

    try {
      setIsSaving(true)
      setError('')
      setSuccess('')

      const updatedUser = await authService.updateProfile(trimmedName)

      updateUser(updatedUser)
      setName(updatedUser.name)
      setIsEditing(false)
      setSuccess('Your profile has been updated successfully.')
    } catch (err: unknown) {
      const errorMessage =
        axios.isAxiosError<{ message?: string }>(err)
          ? err.response?.data?.message
          : err instanceof Error
            ? err.message
            : undefined

      setError(
        errorMessage || 'Failed to update your profile. Please try again.',
      )
    } finally {
      setIsSaving(false)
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

        <h1 className="text-2xl font-bold text-white">Account Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage and review your personal account information.
        </p>
      </div>

      <Card
        title="Personal Account"
        description="Manage your personal account information."
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
              <UserRound size={28} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                {user?.name || 'User'}
              </h2>
              <p className="text-sm text-slate-400">Personal account</p>
            </div>
          </div>

          {!isEditing && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsEditing(true)
                setSuccess('')
                setError('')
              }}
            >
              Edit Profile
            </Button>
          )}
        </div>

        {success && (
          <div
            role="status"
            className="mt-5 rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400"
          >
            {success}
          </div>
        )}

        {isEditing && (
          <form onSubmit={handleSave} className="mt-6 space-y-4">
            <Input
              label="Full Name"
              name="name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setError('')
              }}
              placeholder="Enter your full name"
              maxLength={100}
              error={error}
              disabled={isSaving}
            />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={isSaving}>
                <Save size={16} className="mr-2" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={handleCancel}
                disabled={isSaving}
              >
                <X size={16} className="mr-2" />
                Cancel
              </Button>
            </div>
          </form>
        )}

        <div className="mt-6 space-y-5 border-t border-slate-800 pt-6">
          <div className="flex items-start gap-3">
            <UserRound className="mt-0.5 text-slate-400" size={19} />
            <div>
              <p className="text-xs text-slate-500">Full Name</p>
              <p className="mt-1 text-sm font-medium text-white">
                {user?.name || 'Not available'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 text-slate-400" size={19} />
            <div>
              <p className="text-xs text-slate-500">Email Address</p>
              <p className="mt-1 text-sm font-medium text-white">
                {user?.email || 'Not available'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 text-slate-400" size={19} />
            <div>
              <p className="text-xs text-slate-500">Account Created</p>
              <p className="mt-1 text-sm font-medium text-white">
                {accountCreated}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 text-slate-400" size={19} />
            <div>
              <p className="text-xs text-slate-500">Account ID</p>
              <p className="mt-1 break-all font-mono text-sm text-white">
                {user?.id || 'Not available'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      <p className="text-xs text-slate-500">
        Your email address and account ID are currently read-only.
      </p>
    </div>
  )
}

export default AccountSettings



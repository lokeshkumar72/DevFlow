import { ArrowLeft, CalendarDays, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import { useAuth } from '../hooks/useAuth'

function AccountSettings() {
  const { user } = useAuth()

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
        description="Your registered account information."
      >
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
        Your account information is currently read-only.
      </p>
    </div>
  )
}

export default AccountSettings




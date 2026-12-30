import { useEffect } from 'react'
import { User, Bell, Shield, Palette, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import useLocalStorage from '../hooks/useLocalStorage'
import { useAuth } from '../hooks/useAuth'

function Settings() {
  const { user } = useAuth()

  const [notifications, setNotifications] = useLocalStorage<boolean>(
    'devflow-notifications',
    true,
  )

  const [remindDueToday, setRemindDueToday] = useLocalStorage<boolean>(
    'devflow-remind-due-today',
    true,
  )

  const [remindDueTomorrow, setRemindDueTomorrow] = useLocalStorage<boolean>(
    'devflow-remind-due-tomorrow',
    true,
  )

  const [darkMode, setDarkMode] = useLocalStorage<boolean>(
    'devflow-dark-mode',
    true,
  )

  useEffect(() => {
    document.documentElement.classList.toggle('light-mode', !darkMode)
  }, [darkMode])

  const initials = (user?.name ?? 'User')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">Settings</h2>
        <p className="mt-1 text-sm text-slate-400">
          Manage your account and application preferences.
        </p>
      </div>

      <Card
        title="Profile Information"
        description="Your registered account details."
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
            {initials || 'U'}
          </div>

          <div>
            <p className="font-semibold text-white">
              {user?.name || 'User'}
            </p>
            <p className="text-sm text-slate-400">DevFlow Member</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-slate-300">
              Full Name
            </p>
            <p className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-300">
              {user?.name || 'Not available'}
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-300">
              Email Address
            </p>
            <p className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-300">
              {user?.email || 'Not available'}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Profile editing will be available after backend profile updates are implemented.
        </p>
      </Card>

      <Card
        title="Preferences"
        description="Customize your DevFlow experience."
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Bell className="text-blue-400" size={20} />
              <div>
                <p className="text-sm font-medium text-white">Notifications</p>
                <p className="text-xs text-slate-500">
                  Receive task reminders and updates.
                </p>
              </div>
            </div>

            <input
              type="checkbox"
              aria-label="Notifications"
              checked={notifications}
              onChange={(event) => setNotifications(event.target.checked)}
              className="h-5 w-5 accent-blue-600"
            />
          </div>

          <div className="ml-8 space-y-4 border-l border-slate-700 pl-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">
                  Remind me about tasks due today
                </p>
                <p className="text-xs text-slate-500">
                  Receive reminders for tasks due today.
                </p>
              </div>
              <input
                type="checkbox"
                aria-label="Remind me about tasks due today"
                checked={remindDueToday}
                onChange={(event) => setRemindDueToday(event.target.checked)}
                className="h-5 w-5 accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">
                  Remind me about tasks due tomorrow
                </p>
                <p className="text-xs text-slate-500">
                  Receive advance reminders one day before a task is due.
                </p>
              </div>
              <input
                type="checkbox"
                aria-label="Remind me about tasks due tomorrow"
                checked={remindDueTomorrow}
                onChange={(event) => setRemindDueTomorrow(event.target.checked)}
                className="h-5 w-5 accent-blue-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Palette className="text-blue-400" size={20} />
              <div>
                <p className="text-sm font-medium text-white">Dark Mode</p>
                <p className="text-xs text-slate-500">
                  Use the dark appearance.
                </p>
              </div>
            </div>

            <input
              type="checkbox"
              aria-label="Dark Mode"
              checked={darkMode}
              onChange={(event) => setDarkMode(event.target.checked)}
              className="h-5 w-5 accent-blue-600"
            />
          </div>
        </div>
      </Card>

      <Card
        title="Account & Security"
        description="Review your account settings."
      >
        <div className="space-y-4">
          <Link
            to="/account"
            className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-900/50 p-4 transition hover:border-blue-500"
          >
            <div className="flex items-center gap-3">
              <User className="text-blue-400" size={20} />
              <div>
                <p className="text-sm font-medium text-white">
                  Account Settings
                </p>
                <p className="text-xs text-slate-500">
                  View your personal account information.
                </p>
              </div>
            </div>
            <ArrowRight size={18} className="text-slate-400" />
          </Link>

          <Link
            to="/security"
            className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-900/50 p-4 transition hover:border-emerald-500"
          >
            <div className="flex items-center gap-3">
              <Shield className="text-emerald-400" size={20} />
              <div>
                <p className="text-sm font-medium text-white">
                  Account Security
                </p>
                <p className="text-xs text-slate-500">
                  Manage your password and active sessions.
                </p>
              </div>
            </div>
            <ArrowRight size={18} className="text-slate-400" />
          </Link>
        </div>
      </Card>
    </div>
  )
}

export default Settings







import { useEffect, useState } from 'react'
import { User, Bell, Shield, Palette } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import useLocalStorage from '../hooks/useLocalStorage'
import Input from '../components/ui/Input'
import { useAuth } from '../hooks/useAuth'

function Settings() {
  const { user, login } = useAuth()

  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [success, setSuccess] = useState('')

  const [notifications, setNotifications] = useLocalStorage<boolean>('devflow-notifications', true)
  const [darkMode, setDarkMode] = useLocalStorage<boolean>('devflow-dark-mode', true)

  useEffect(() => {
    document.documentElement.classList.toggle('light-mode', !darkMode)
  }, [darkMode])

  useEffect(() => {
    setName(user?.name ?? '')
    setEmail(user?.email ?? '')
  }, [user])

  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleSave = () => {
    if (!name.trim() || !email.trim()) {
      setSuccess('')
      return
    }

    login({
      name: name.trim(),
      email: email.trim(),
    })

    setSuccess('Profile settings saved successfully!')
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">Settings</h2>
        <p className="mt-1 text-sm text-slate-400">
          Manage your account and application preferences.
        </p>
      </div>

      <Card title="Profile Information" description="Update your personal details.">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
            {initials || 'U'}
          </div>
          <div>
            <p className="font-semibold text-white">{name || 'User'}</p>
            <p className="text-sm text-slate-400">DevFlow Member</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Full Name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setSuccess('')
            }}
            placeholder="Enter your name"
          />
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setSuccess('')
            }}
            placeholder="Enter your email"
          />
        </div>

        <div className="mt-5">
          <Button onClick={handleSave}>
            Save Changes
          </Button>

          {success && (
            <p className="mt-3 text-sm text-emerald-400" role="status">
              {success}
            </p>
          )}
        </div>
      </Card>

      <Card title="Preferences" description="Customize your DevFlow experience.">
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
              checked={notifications}
              onChange={(event) => setNotifications(event.target.checked)}
              className="h-5 w-5 accent-blue-600"
            />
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
              checked={darkMode}
              onChange={(event) => setDarkMode(event.target.checked)}
              className="h-5 w-5 accent-blue-600"
            />
          </div>
        </div>
      </Card>

      <Card title="Account & Security" description="Review your account settings.">
        <div className="flex items-center gap-3">
          <Shield className="text-emerald-400" size={22} />
          <div>
            <p className="text-sm font-medium text-white">Account Security</p>
            <p className="text-xs text-slate-500">
              Your account settings are protected.
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-800 pt-5">
          <div className="flex items-center gap-3">
            <User className="text-blue-400" size={20} />
            <p className="text-sm text-slate-300">Personal account</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Settings



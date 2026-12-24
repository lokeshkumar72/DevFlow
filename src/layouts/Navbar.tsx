import { useState } from 'react'
import { Bell, Menu, Search, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

interface NavbarProps {
  onMenuClick: () => void
}

function Navbar({ onMenuClick }: NavbarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'LK'

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-800 bg-slate-900 px-6 text-slate-100">
      <div className="flex items-center gap-4">
        <button
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
          aria-label="Open menu"
          onClick={onMenuClick}
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <p className="hidden text-sm text-slate-400 sm:block">
            Welcome back, {user?.name || 'User'}! Here's your productivity overview.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 md:flex">
          <Search size={18} className="text-slate-400" />
          <input
            type="search"
            placeholder="Search tasks..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && search.trim()) {
                navigate(`/tasks?search=${encodeURIComponent(search.trim())}`)
              }
            }}
            className="w-44 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
          <kbd className="rounded bg-slate-700 px-2 py-1 text-xs text-slate-400">
            /
          </kbd>
        </div>

        <button
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-500" />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-semibold text-white">
          {initials}
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-red-500 hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={17} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}

export default Navbar





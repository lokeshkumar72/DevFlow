import { useState } from 'react'
import {
  Bell,
  Menu,
  Search,
  LogOut,
  CheckCheck,
  Check,
  Trash2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import useNotifications from '../hooks/useNotifications'
import useLocalStorage from '../hooks/useLocalStorage'

interface NavbarProps {
  onMenuClick: () => void
}

function Navbar({ onMenuClick }: NavbarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [notificationFilter, setNotificationFilter] = useState<'all' | 'unread'>('all')

  const [notificationsEnabled] = useLocalStorage<boolean>(
    'devflow-notifications',
    true,
  )

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
  } = useNotifications()

  const filteredNotifications = notifications.filter((notification) => notificationFilter === 'all' || !notification.read)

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
    <header className="relative z-20 flex h-20 items-center justify-between border-b border-slate-800 bg-slate-900 px-6 text-slate-100">
      <div className="flex items-center gap-2 sm:gap-4">
        <button
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
          aria-label="Open menu"
          onClick={onMenuClick}
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-lg font-semibold sm:text-xl">Dashboard</h1>
          <p className="hidden text-sm text-slate-400 sm:block">
            Welcome back, {user?.name || 'User'}! Here's your productivity overview.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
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

        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={isNotificationsOpen}
            onClick={() => setIsNotificationsOpen((previous) => !previous)}
            className="relative rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <Bell size={21} />
            {notificationsEnabled && unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="fixed right-4 top-20 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl md:absolute md:right-0 md:top-12">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                <div>
                  <h2 className="font-semibold text-white">Notifications</h2>
                  <p className="text-xs text-slate-400">
                    {notificationsEnabled
                      ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`
                      : 'Notifications are disabled'}
                  </p>
                </div>

                {notificationsEnabled && (
                  <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                      >
                        <CheckCheck size={15} />
                        Mark all read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={clearAllNotifications}
                        className="flex items-center gap-1 text-xs font-medium text-red-400 hover:text-red-300"
                      >
                        <Trash2 size={14} />
                        Clear all
                      </button>
                    )}
                  </div>
                )}
              </div>

              {!notificationsEnabled ? (
                <div className="px-5 py-8 text-center">
                  <Bell className="mx-auto mb-2 text-slate-500" size={28} />
                  <p className="text-sm font-medium text-slate-300">
                    Notifications are turned off
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Enable notifications in Settings to receive updates.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNotificationsOpen(false)
                      navigate('/settings')
                    }}
                    className="mt-3 text-sm font-medium text-blue-400 hover:text-blue-300"
                  >
                    Open Settings
                  </button>
                </div>
              ) : notifications.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <Bell className="mx-auto mb-2 text-slate-500" size={28} />
                  <p className="text-sm font-medium text-slate-300">
                    You're all caught up!
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    New notifications will appear here.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex gap-2 border-b border-slate-800 px-4 py-2">
                    <button type="button" onClick={() => setNotificationFilter('all')} className={`rounded-md px-3 py-1.5 text-xs font-medium ${notificationFilter === 'all' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
                      All ({notifications.length})
                    </button>
                    <button type="button" onClick={() => setNotificationFilter('unread')} className={`rounded-md px-3 py-1.5 text-xs font-medium ${notificationFilter === 'unread' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
                      Unread ({unreadCount})
                    </button>
                  </div>
                  {filteredNotifications.length === 0 ? (
                    <p className="px-5 py-8 text-center text-sm text-slate-400">
                      {notificationFilter === 'unread' ? 'No unread notifications' : "You're all caught up!"}
                    </p>
                  ) : (
                    <div className="max-h-80 overflow-y-auto">
                      {filteredNotifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`border-b border-slate-800 px-4 py-3 last:border-b-0 ${notification.read ? 'bg-slate-900' : 'bg-blue-500/5'}`}
                        >
                          <div className="flex items-start gap-3">
                            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notification.read ? 'bg-slate-600' : 'bg-blue-500'}`} />
                            <div className="min-w-0 flex-1">
                              {notification.type === 'task-reminder' && notification.taskId ? (
                                <button
                                  type="button"
                                  className="text-left text-sm font-medium text-blue-400 hover:text-blue-300"
                                  onClick={() => {
                                    markAsRead(notification.id)
                                    setIsNotificationsOpen(false)
                                    navigate(`/tasks/${notification.taskId}`)
                                  }}
                                >
                                  {notification.title}
                                </button>
                              ) : (
                                <p className="text-sm font-medium text-white">{notification.title}</p>
                              )}
                              <p className="mt-1 text-xs leading-relaxed text-slate-400">{notification.message}</p>
                              <p className="mt-2 text-[11px] text-slate-500">{new Date(notification.createdAt).toLocaleString()}</p>
                            </div>
                            <div className="flex items-center gap-1">
                              {!notification.read && (
                                <button type="button" aria-label={`Mark ${notification.title} as read`} onClick={() => markAsRead(notification.id)} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-700 hover:text-blue-400">
                                  <Check size={16} />
                                </button>
                              )}
                              <button type="button" aria-label={`Delete ${notification.title}`} onClick={() => deleteNotification(notification.id)} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-700 hover:text-red-400">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="Open profile"
          title="My Profile"
          onClick={() => navigate('/account')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-semibold text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-slate-900"
        >
          {initials}
        </button>

        <button
          onClick={handleLogout}
          className="hidden items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-red-500 hover:bg-red-500/10 hover:text-red-400 sm:flex"
        >
          <LogOut size={17} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}

export default Navbar







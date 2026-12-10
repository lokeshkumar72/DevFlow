import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Settings,
  Workflow,
  CircleHelp,
  LogOut,
  PanelsTopLeft,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'My Tasks', path: '/tasks', icon: CheckSquare },
  { name: 'Calendar', path: '/calendar', icon: CalendarDays },
  { name: 'UI Components', path: '/components-demo', icon: PanelsTopLeft },
  { name: 'Settings', path: '/settings', icon: Settings },
]

function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-slate-800 bg-slate-900 px-5 py-6 text-slate-100">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="rounded-lg bg-blue-600 p-2">
          <Workflow size={24} />
        </div>
        <span className="text-xl font-bold">DevFlow</span>
      </div>

      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Workspace
      </p>

      <nav className="flex-1 space-y-2">
        {navigation.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon size={19} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-slate-800 pt-5">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
          <CircleHelp size={19} />
          Help & Support
        </button>

        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
          <LogOut size={19} />
          Log out
        </button>

        <div className="mt-4 flex items-center gap-3 rounded-lg bg-slate-800 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-semibold">
            LK
          </div>
          <div>
            <p className="text-sm font-semibold">Lokesh Kumar</p>
            <p className="text-xs text-slate-400">Free Plan</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar

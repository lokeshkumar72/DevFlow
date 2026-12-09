import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, LayoutDashboard } from 'lucide-react'

function Welcome() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-slate-100">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 p-10 shadow-2xl">
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3">
            <LayoutDashboard size={26} />
          </div>
          <span className="text-2xl font-bold tracking-tight">DevFlow</span>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm text-blue-400">
          <CheckCircle2 size={16} />
          Your productivity workspace
        </span>

        <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl">
          Manage your work.
          <span className="block text-blue-500">Stay in your flow.</span>
        </h1>

        <p className="mt-5 max-w-xl text-lg leading-8 text-slate-400">
          Organize tasks, track progress, and manage your projects from one
          simple and powerful dashboard.
        </p>

        <Link
          to="/dashboard"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
        >
          Explore DevFlow
          <ArrowRight size={18} />
        </Link>

        <div className="mt-12 border-t border-slate-800 pt-6 text-sm text-slate-500">
          Built with React, TypeScript, Tailwind CSS and Vite.
        </div>
      </div>
    </main>
  )
}

export default Welcome

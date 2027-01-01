import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  LogIn,
  UserPlus,
} from 'lucide-react'
import Footer from '../components/common/Footer'

function Welcome() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <main className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl sm:p-10">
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

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-6 py-3 font-semibold text-white transition hover:border-blue-500 hover:bg-slate-800"
            >
              <LogIn size={18} />
              Login
            </Link>

            <Link
              to="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
            >
              <UserPlus size={18} />
              Sign Up
              <ArrowRight size={18} />
            </Link>
          </div>

          <Link
            to="/login"
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            Explore DevFlow
            <ArrowRight size={16} />
          </Link>

          <div className="mt-12 border-t border-slate-800 pt-6 text-sm text-slate-500">
            <span className="-mx-8 flex flex-nowrap items-center gap-1 whitespace-nowrap text-[11px] sm:mx-0 sm:gap-1.5 sm:text-sm">
              <span className="whitespace-nowrap">Designed &amp; Developed by</span>
              <a
                href="https://www.instagram.com/gitpush_with.lokesh/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit gitpush_with.lokesh on Instagram"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-slate-300 transition hover:text-pink-400 sm:gap-1.5"
              >
                <span>gitpush_with.lokesh</span>
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" />
                </svg>
              </a>
            </span>
          </div>
        </div>
      </main>
      <Footer landingPage />
    </div>
  )
}

export default Welcome


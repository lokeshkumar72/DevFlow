import { Workflow, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import Footer from '../../components/common/Footer'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">
      <div className="flex flex-1">
        <div className="hidden w-1/2 flex-col justify-between bg-linear-to-br from-blue-700 via-blue-900 to-slate-950 p-12 lg:flex">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/10 p-3">
              <Workflow size={28} />
            </div>
            <span className="text-2xl font-bold">DevFlow</span>
          </div>

          <div className="max-w-lg">
            <div className="mb-6 inline-flex rounded-xl bg-white/10 p-4">
              <ShieldCheck size={36} />
            </div>
            <h1 className="text-4xl font-bold leading-tight">
              Stay focused.
              <br />
              Get things done.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-blue-100">
              Organize your tasks, manage your workflow, and make every day
              productive with DevFlow.
            </p>
          </div>

          <p className="text-sm text-blue-200/70">
            © 2026 DevFlow. All rights reserved.
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="rounded-lg bg-blue-600 p-2">
                <Workflow size={23} />
              </div>
              <span className="text-xl font-bold">DevFlow</span>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-bold">{title}</h2>
              <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
            </div>

            {children}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default AuthLayout

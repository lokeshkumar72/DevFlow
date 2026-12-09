import type { LucideIcon } from 'lucide-react'
import { TrendingUp } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  change: string
  icon: LucideIcon
  iconColor: string
  iconBackground: string
}

function StatCard({
  title,
  value,
  change,
  icon: Icon,
  iconColor,
  iconBackground,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">{title}</p>

        <div className={`rounded-lg p-3 ${iconBackground} ${iconColor}`}>
          <Icon size={22} />
        </div>
      </div>

      <h3 className="mt-5 text-3xl font-bold text-white">{value}</h3>

      <div className="mt-3 flex items-center gap-2 text-sm">
        <TrendingUp size={16} className="text-emerald-400" />
        <span className="font-medium text-emerald-400">{change}</span>
        <span className="text-slate-500">from last month</span>
      </div>
    </div>
  )
}

export default StatCard

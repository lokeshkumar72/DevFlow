import type { LucideIcon } from 'lucide-react'

export interface StatCardProps {
  title: string
  value: number
  icon: LucideIcon
  iconColor: string
  iconBackground: string
}

function StatCard({
  title,
  value,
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

      <p className="mt-3 text-sm text-slate-500">
        Based on your current tasks
      </p>
    </div>
  )
}

export default StatCard


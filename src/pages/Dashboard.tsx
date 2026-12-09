import {
  CheckSquare,
  Clock,
  ListTodo,
  Activity,
} from 'lucide-react'
import StatCard from '../components/common/StatCard'
import RecentTasks from '../components/common/RecentTasks'

const stats = [
  {
    title: 'Total Tasks',
    value: '24',
    change: '+12%',
    icon: ListTodo,
    iconColor: 'text-blue-400',
    iconBackground: 'bg-blue-500/10',
  },
  {
    title: 'Completed',
    value: '12',
    change: '+8%',
    icon: CheckSquare,
    iconColor: 'text-emerald-400',
    iconBackground: 'bg-emerald-500/10',
  },
  {
    title: 'In Progress',
    value: '8',
    change: '+5%',
    icon: Activity,
    iconColor: 'text-amber-400',
    iconBackground: 'bg-amber-500/10',
  },
  {
    title: 'Pending',
    value: '4',
    change: '-2%',
    icon: Clock,
    iconColor: 'text-purple-400',
    iconBackground: 'bg-purple-500/10',
  },
]

function Dashboard() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-white">Overview</h2>
        <p className="mt-1 text-sm text-slate-400">
          Track your productivity and stay on top of your work.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      <RecentTasks />
    </div>
  )
}

export default Dashboard

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

interface CompletionDay {
  day: string
  date: string
  count: number
}

interface TaskCompletionChartProps {
  data: CompletionDay[]
}

function TaskCompletionChart({ data }: TaskCompletionChartProps) {
  const totalCompleted = data.reduce((total, day) => total + day.count, 0)

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-white">
            Task Completion Trend
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Completed tasks over the last seven days
          </p>
        </div>

        <div className="text-right">
          <p className="text-2xl font-bold text-emerald-400">
            {totalCompleted}
          </p>
          <p className="text-xs text-slate-400">Completed</p>
        </div>
      </div>

      <div
        className="h-64 w-full"
        role="img"
        aria-label={`Task completion trend: ${totalCompleted} tasks completed over the last seven days`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 12, left: -20, bottom: 4 }}
          >
            <CartesianGrid
              stroke="#334155"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              allowDataOverflow={false}
              domain={[0, 'auto']}
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#f8fafc',
              }}
              labelStyle={{ color: '#cbd5e1' }}
              formatter={(value) => [value, 'Completed']}
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.date ?? ''
              }
            />
            <Line
              type="monotone"
              dataKey="count"
              name="Completed"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default TaskCompletionChart

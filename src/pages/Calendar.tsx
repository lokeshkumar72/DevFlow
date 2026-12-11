import { useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import Card from '../components/ui/Card'

const scheduledTasks = [
  { date: '2026-12-11', title: 'Review React TypeScript concepts', category: 'Learning' },
  { date: '2026-12-12', title: 'Complete project dashboard UI', category: 'Development' },
  { date: '2026-12-14', title: 'Design authentication screens', category: 'Design' },
  { date: '2026-12-16', title: 'Prepare project documentation', category: 'Documentation' },
]

function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 11, 1))
  const [selectedDate, setSelectedDate] = useState('2026-12-11')

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const calendarDays = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  const formatDate = (day: number) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

  const selectedTasks = scheduledTasks.filter(
    (task) => task.date === selectedDate,
  )

  const changeMonth = (direction: number) => {
    setCurrentDate(new Date(year, month + direction, 1))
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">Calendar</h2>
        <p className="mt-1 text-sm text-slate-400">
          View your schedule and keep track of upcoming tasks.
        </p>
      </div>

      <Card>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">
              {currentDate.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Select a date to view scheduled tasks.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
            >
              <ChevronLeft size={19} />
            </button>
            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="py-2 text-xs font-semibold text-slate-500">
              {day}
            </div>
          ))}

          {calendarDays.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} />
            }

            const date = formatDate(day)
            const hasTasks = scheduledTasks.some((task) => task.date === date)
            const isSelected = selectedDate === date

            return (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className={`relative flex min-h-12 flex-col items-center justify-center rounded-lg text-sm transition ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {day}
                {hasTasks && (
                  <span className={`mt-1 h-1.5 w-1.5 rounded-full ${
                    isSelected ? 'bg-white' : 'bg-blue-400'
                  }`} />
                )}
              </button>
            )
          })}
        </div>
      </Card>

      <Card
        title="Scheduled Tasks"
        description={
          selectedDate
            ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                'en-US',
                { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
              )
            : 'Select a date'
        }
      >
        {selectedTasks.length > 0 ? (
          <div className="space-y-3">
            {selectedTasks.map((task) => (
              <div
                key={task.title}
                className="flex items-center gap-3 rounded-lg border border-slate-800 p-4"
              >
                <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-white">
                    {task.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {task.category}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-slate-500">
            No tasks scheduled for this date.
          </p>
        )}
      </Card>
    </div>
  )
}

export default Calendar

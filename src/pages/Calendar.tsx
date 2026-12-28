import { useEffect, useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react'
import Card from '../components/ui/Card'
import { getTasks } from '../services/taskService'
import type { Task } from '../types/task'

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const formatDateKey = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')

const formatDisplayDate = (date: string) => {
  const parsedDate = new Date(`${date}T00:00:00`)

  return parsedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function Calendar() {
  const today = new Date()
  const todayKey = formatDateKey(today)

  const [currentDate, setCurrentDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  )
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadTasks = async () => {
      try {
        setError('')
        const data = await getTasks()
        setTasks(data)
      } catch (loadError) {
        console.error('Failed to load calendar tasks:', loadError)
        setError('Unable to load calendar tasks. Please try again.')
      } finally {
        setIsLoading(false)
      }
    }

    loadTasks()
  }, [])

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    return [
      ...Array.from({ length: firstDay }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ]
  }, [year, month])

  const tasksByDate = useMemo(() => {
    return tasks.reduce<Record<string, Task[]>>((groupedTasks, task) => {
      const dueDate = task.dueDate

      if (
        !dueDate ||
        dueDate === 'No due date' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)
      ) {
        return groupedTasks
      }

      groupedTasks[dueDate] ??= []
      groupedTasks[dueDate].push(task)

      return groupedTasks
    }, {})
  }, [tasks])

  const selectedTasks = tasksByDate[selectedDate] ?? []

  const changeMonth = (direction: number) => {
    setCurrentDate(new Date(year, month + direction, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1))
    setSelectedDate(todayKey)
  }

  const getStatusStyle = (status: Task['status']) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-500/10 text-emerald-400'
      case 'In Progress':
        return 'bg-amber-500/10 text-amber-400'
      default:
        return 'bg-purple-500/10 text-purple-400'
    }
  }

  const getPriorityStyle = (priority: Task['priority']) => {
    switch (priority) {
      case 'High':
        return 'text-red-400'
      case 'Medium':
        return 'text-amber-400'
      default:
        return 'text-blue-400'
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-white">Calendar</h2>
        <p className="mt-1 text-sm text-slate-400">
          View your tasks by due date and stay organized.
        </p>
      </section>

      {error && (
        <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <Card>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white">
              {currentDate.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Select a date to view its scheduled tasks.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={goToToday}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <RotateCcw size={15} />
              Today
            </button>
            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800"
            >
              <ChevronLeft size={19} />
            </button>
            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center sm:gap-2">
          {weekdays.map((day) => (
            <div
              key={day}
              className="py-2 text-xs font-semibold text-slate-500 sm:text-sm"
            >
              {day}
            </div>
          ))}

          {calendarDays.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} />
            }

            const date = formatDateKey(new Date(year, month, day))
            const dayTasks = tasksByDate[date] ?? []
            const isSelected = selectedDate === date
            const isToday = todayKey === date
            const completedCount = dayTasks.filter(
              (task) => task.status === 'Completed',
            ).length

            return (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                aria-label={`${formatDisplayDate(date)}${dayTasks.length ? `, ${dayTasks.length} tasks` : ''}`}
                aria-pressed={isSelected}
                className={`relative flex min-h-14 flex-col items-center justify-center rounded-lg p-1 text-sm transition sm:min-h-16 ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : isToday
                      ? 'border border-blue-500/60 bg-blue-500/10 text-blue-300'
                      : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="font-medium">{day}</span>
                {dayTasks.length > 0 && (
                  <span
                    className={`mt-1 rounded-full px-1.5 text-[10px] font-semibold ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-blue-500/15 text-blue-300'
                    }`}
                  >
                    {completedCount}/{dayTasks.length}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-800 pt-4 text-xs text-slate-400">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm border border-blue-500" />
            Today
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
            Selected date
          </span>
          <span>Completed / total tasks</span>
        </div>
      </Card>

      <Card
        title="Scheduled Tasks"
        description={formatDisplayDate(selectedDate)}
      >
        {isLoading ? (
          <p className="py-6 text-center text-sm text-blue-400">
            Loading calendar tasks...
          </p>
        ) : selectedTasks.length > 0 ? (
          <div className="space-y-3">
            {selectedTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col gap-3 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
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
                    <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                      <Clock size={13} />
                      Due {task.dueDate}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(task.status)}`}
                  >
                    {task.status}
                  </span>
                  <span
                    className={`flex items-center gap-1 text-xs font-medium ${getPriorityStyle(task.priority)}`}
                  >
                    {task.priority === 'High' ? (
                      <AlertCircle size={13} />
                    ) : (
                      <CheckCircle2 size={13} />
                    )}
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-slate-500">
            {error
              ? 'Tasks could not be loaded.'
              : 'No tasks scheduled for this date.'}
          </p>
        )}
      </Card>
    </div>
  )
}

export default Calendar

import { useMemo } from 'react'

const WEEK_HEADERS = ['一', '二', '三', '四', '五', '六', '日']

function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfWeek(year, month) {
  const day = new Date(year, month, 1).getDay()
  return day === 0 ? 6 : day - 1
}

export default function CalendarGrid({ year, month, checkedDates, onDateClick, selectedDate }) {
  const today = new Date()
  const todayKey = toDateKey(today)

  const weeks = useMemo(() => {
    const daysInMonth = getDaysInMonth(year, month)
    const firstDay = getFirstDayOfWeek(year, month)
    const days = []

    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }

    for (let d = 1; d <= daysInMonth; d++) {
      days.push(d)
    }

    const result = []
    for (let i = 0; i < days.length; i += 7) {
      result.push(days.slice(i, i + 7))
    }

    return result
  }, [year, month])

  const handleDayClick = (day) => {
    if (!day) return
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    if (onDateClick) onDateClick(dateKey)
  }

  const isSelected = (day) => {
    if (!day || !selectedDate) return false
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return dateKey === selectedDate
  }

  const isChecked = (day) => {
    if (!day) return false
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return checkedDates.has(dateKey)
  }

  const isToday = (day) => {
    if (!day) return false
    return year === today.getFullYear() && month === today.getMonth() && day === today.getDate()
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEK_HEADERS.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-gray-400 dark:text-gray-500 py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weeks.map((week, wi) =>
          week.map((day, di) => {
            if (day === null) {
              return <div key={`empty-${wi}-${di}`} className="aspect-square" />
            }

            const checked = isChecked(day)
            const today = isToday(day)
            const selected = isSelected(day)

            return (
              <button
                key={day}
                onClick={() => handleDayClick(day)}
                className={`
                  aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-medium
                  transition-all duration-200 relative
                  ${selected
                    ? 'bg-primary-500 text-white shadow-md shadow-primary-200'
                    : checked
                      ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-900/50'
                      : today
                        ? 'bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 ring-2 ring-primary-300 dark:ring-primary-600 hover:bg-gray-100 dark:hover:bg-gray-600'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }
                `}
              >
                {day}
                {checked && !selected && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-primary-400" />
                )}
                {checked && selected && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-white/80" />
                )}
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

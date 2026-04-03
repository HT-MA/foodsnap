import { useState, useMemo } from 'react'
import CalendarGrid from '../components/CalendarGrid'
import FoodCard from '../components/FoodCard'

function toDateKey(dateStr) {
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function calcStreak(checkedDates) {
  const sorted = [...checkedDates].sort().reverse()
  if (sorted.length === 0) return 0

  const today = new Date()
  let current = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const todayKey = toDateKey(current.toISOString())

  if (!checkedDates.has(todayKey)) {
    current.setDate(current.getDate() - 1)
  }

  let streak = 0
  while (true) {
    const key = toDateKey(current.toISOString())
    if (checkedDates.has(key)) {
      streak++
      current.setDate(current.getDate() - 1)
    } else {
      break
    }
  }

  return streak
}

export default function CalendarPage({ records, onEditRecord, onDeleteRequest }) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selectedDate, setSelectedDate] = useState(null)

  const checkedDates = useMemo(() => {
    const set = new Set()
    records.forEach((r) => {
      set.add(toDateKey(r.createdAt))
    })
    return set
  }, [records])

  const monthCheckDays = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`
    let count = 0
    checkedDates.forEach((key) => {
      if (key.startsWith(prefix)) count++
    })
    return count
  }, [year, month, checkedDates])

  const streak = useMemo(() => calcStreak(checkedDates), [checkedDates])

  const selectedRecords = useMemo(() => {
    if (!selectedDate) return []
    return records.filter((r) => toDateKey(r.createdAt) === selectedDate)
  }, [records, selectedDate])

  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

  const handlePrevMonth = () => {
    if (month === 0) {
      setYear(year - 1)
      setMonth(11)
    } else {
      setMonth(month - 1)
    }
    setSelectedDate(null)
  }

  const handleNextMonth = () => {
    if (month === 11) {
      setYear(year + 1)
      setMonth(0)
    } else {
      setMonth(month + 1)
    }
    setSelectedDate(null)
  }

  const handleDateClick = (dateKey) => {
    setSelectedDate((prev) => prev === dateKey ? null : dateKey)
  }

  const selectedDateDisplay = selectedDate
    ? `${selectedDate.split('-')[1]}月${selectedDate.split('-')[2]}日`
    : ''

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">✅</span>
            <span className="text-xs text-gray-400 font-medium">本月打卡</span>
          </div>
          <p className="text-3xl font-bold text-primary-500">{monthCheckDays}<span className="text-sm font-normal text-gray-400 ml-1">天</span></p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🔥</span>
            <span className="text-xs text-gray-400 font-medium">连续打卡</span>
          </div>
          <p className="text-3xl font-bold text-orange-500">{streak}<span className="text-sm font-normal text-gray-400 ml-1">天</span></p>
        </div>
      </div>

      <div className="flex items-center justify-between px-1">
        <button onClick={handlePrevMonth} className="w-9 h-9 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center transition-colors shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-500 dark:text-gray-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </button>
        <h3 className="text-base font-bold text-gray-700 dark:text-gray-200">{year}年 {monthNames[month]}</h3>
        <button onClick={handleNextMonth} className="w-9 h-9 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center transition-colors shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-500 dark:text-gray-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      <CalendarGrid
        year={year}
        month={month}
        checkedDates={checkedDates}
        onDateClick={handleDateClick}
        selectedDate={selectedDate}
      />

      {selectedDate && (
        <div className="animate-fade-in">
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200">
              📋 {selectedDateDisplay} 饮食记录
            </h3>
            <button
              onClick={() => setSelectedDate(null)}
              className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              收起
            </button>
          </div>

          {selectedRecords.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 text-center shadow-sm border border-gray-100 dark:border-gray-700">
              <p className="text-gray-400 dark:text-gray-500 text-sm">当天没有饮食记录</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedRecords.map((record) => (
                <FoodCard key={record.id} record={record} onDelete={onDeleteRequest} onEdit={onEditRecord} />
              ))}
            </div>
          )}
        </div>
      )}

      {!selectedDate && (
        <div className="text-center py-4">
          <p className="text-xs text-gray-300 dark:text-gray-500">点击日历上的日期查看当天记录</p>
        </div>
      )}
    </div>
  )
}

import { useMemo } from 'react'

function toDateKey(dateStr) {
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getWeekRange() {
  const now = new Date()
  const dayOfWeek = now.getDay()
  const start = new Date(now)
  start.setDate(now.getDate() - dayOfWeek)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  return { start, end }
}

function getMonthRange() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  return { start, end }
}

function filterByRange(records, start, end) {
  return records.filter((r) => {
    const date = new Date(r.createdAt)
    return date >= start && date <= end
  })
}

function getMealTypeStats(records) {
  const stats = { breakfast: 0, lunch: 0, dinner: 0, snack: 0 }
  records.forEach((r) => {
    const type = r.mealType || 'snack'
    if (stats[type] !== undefined) {
      stats[type]++
    }
  })
  return stats
}

export default function StatsPage({ records }) {
  const weekRange = getWeekRange()
  const monthRange = getMonthRange()

  const weekRecords = useMemo(
    () => filterByRange(records, weekRange.start, weekRange.end),
    [records, weekRange]
  )

  const monthRecords = useMemo(
    () => filterByRange(records, monthRange.start, monthRange.end),
    [records, monthRange]
  )

  const weekStats = useMemo(() => {
    if (weekRecords.length === 0) return null
    const meatCount = weekRecords.filter((r) => r.type === 'meat').length
    const vegCount = weekRecords.filter((r) => r.type === 'vegetarian').length
    const avgScore = Math.round(
      weekRecords.reduce((sum, r) => sum + r.score, 0) / weekRecords.length
    )
    const mealStats = getMealTypeStats(weekRecords)
    const total = meatCount + vegCount
    return { meatCount, vegCount, avgScore, total, mealStats }
  }, [weekRecords])

  const monthStats = useMemo(() => {
    if (monthRecords.length === 0) return null
    const meatCount = monthRecords.filter((r) => r.type === 'meat').length
    const vegCount = monthRecords.filter((r) => r.type === 'vegetarian').length
    const avgScore = Math.round(
      monthRecords.reduce((sum, r) => sum + r.score, 0) / monthRecords.length
    )
    const mealStats = getMealTypeStats(monthRecords)
    const total = meatCount + vegCount
    return { meatCount, vegCount, avgScore, total, mealStats }
  }, [monthRecords])

  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

  const formatDate = (date) => {
    return `${date.getMonth() + 1}月${date.getDate()}日`
  }

  const renderBar = (value, max, color, label) => {
    const percentage = max > 0 ? (value / max) * 100 : 0
    return (
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-500 dark:text-gray-400">{label}</span>
          <span className="text-gray-700 dark:text-gray-300 font-medium">{value}</span>
        </div>
        <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${color}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    )
  }

  const mealLabels = {
    breakfast: '🌅 早餐',
    lunch: '☀️ 午餐',
    dinner: '🌙 晚餐',
    snack: '🍪 零食',
  }

  const StatCard = ({ title, subtitle, stats }) => {
    if (!stats) {
      return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-4">{title}</h3>
          <p className="text-center text-gray-300 text-sm py-8">暂无数据</p>
        </div>
      )
    }

    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-1">{title}</h3>
        <p className="text-xs text-gray-400 mb-4">{subtitle}</p>
        
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <p className="text-xl font-bold text-primary-500">{stats.total}</p>
            <p className="text-[10px] text-gray-400">记录数</p>
          </div>
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <p className="text-xl font-bold text-amber-500">{stats.avgScore}</p>
            <p className="text-[10px] text-gray-400">平均分</p>
          </div>
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <p className="text-xl font-bold">
              <span className="text-orange-400">{stats.meatCount}</span>
              <span className="text-gray-300 mx-1">:</span>
              <span className="text-green-500">{stats.vegCount}</span>
            </p>
            <p className="text-[10px] text-gray-400">荤 : 素</p>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-xs text-gray-400 mb-2">荤素比例</p>
          <div className="h-3 flex rounded-full overflow-hidden">
            <div
              className="bg-orange-400"
              style={{ width: `${(stats.meatCount / stats.total) * 100}%` }}
            />
            <div
              className="bg-green-500"
              style={{ width: `${(stats.vegCount / stats.total) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-gray-400 mt-1">
            <span>肉类 {Math.round((stats.meatCount / stats.total) * 100)}%</span>
            <span>素类 {Math.round((stats.vegCount / stats.total) * 100)}%</span>
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-400 mb-2">餐次分布</p>
          {Object.entries(stats.mealStats).map(([key, value]) =>
            renderBar(value, stats.total, 'bg-primary-400', mealLabels[key])
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold text-gray-700 dark:text-gray-200 px-1">📊 数据统计</h2>
      
      <StatCard
        title="本周数据"
        subtitle={`${formatDate(weekRange.start)} - ${formatDate(weekRange.end)}`}
        stats={weekStats}
      />

      <StatCard
        title={`${new Date().getFullYear()}年${monthNames[new Date().getMonth()]}月`}
        subtitle={`共 ${monthRecords.length} 条记录`}
        stats={monthStats}
      />

      {records.length > 0 && (
        <div className="bg-gradient-to-r from-primary-50 to-emerald-50 dark:from-gray-800 dark:to-gray-800 rounded-2xl p-5 border border-primary-100 dark:border-gray-700">
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-3">💡 小贴士</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            {monthStats && monthStats.avgScore >= 80
              ? '本月饮食评分很高，继续保持健康饮食习惯！'
              : monthStats && monthStats.meatCount > monthStats.vegCount * 2
              ? '本月肉类摄入较多，建议适当增加蔬菜比例，保持营养均衡。'
              : '养成记录饮食的好习惯，有助于了解自己的饮食习惯哦。'}
          </p>
        </div>
      )}
    </div>
  )
}

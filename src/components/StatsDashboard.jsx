import { useMemo } from 'react'
import { getStatsWithTrend, calculateBasicStats, filterByDateRange, getWeekRange, getLastWeekRange, getMonthRange, getLastMonthRange } from '../modules/statsEngine'
import { MealTypeLabels } from '../types'

function formatDate(date) {
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

function formatDateShort(date) {
  return `${date.getMonth() + 1}/${date.getDate()}`
}

function TrendIndicator({ direction, change }) {
  if (!change || change === 0) {
    return <span className="text-gray-400">-</span>
  }

  const isUp = direction === 'up'
  const colorClass = isUp ? 'text-green-500' : 'text-red-500'
  const arrow = isUp ? '↑' : '↓'

  return (
    <span className={`text-xs font-medium ${colorClass}`}>
      {arrow} {Math.abs(change)}
    </span>
  )
}

function StatCard({ title, stats, trend, subtitle }) {
  if (!stats || stats.total === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-1">{title}</h3>
        {subtitle && <p className="text-xs text-gray-400 mb-4">{subtitle}</p>}
        <p className="text-center text-gray-300 text-sm py-8">暂无数据</p>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200">{title}</h3>
        {trend && (
          <TrendIndicator direction={trend.direction} change={trend.change} />
        )}
      </div>

      {subtitle && <p className="text-xs text-gray-400 mb-4">{subtitle}</p>}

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
            style={{ width: `${stats.total > 0 ? (stats.meatCount / stats.total) * 100 : 0}%` }}
          />
          <div
            className="bg-green-500"
            style={{ width: `${stats.total > 0 ? (stats.vegCount / stats.total) * 100 : 0}%` }}
          />
          <div
            className="bg-gray-300 dark:bg-gray-600"
            style={{ width: `${stats.total > 0 ? (stats.mixedCount / stats.total) * 100 : 0}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-gray-400 mt-1">
          <span>肉类 {stats.total > 0 ? Math.round((stats.meatCount / stats.total) * 100) : 0}%</span>
          <span>素类 {stats.total > 0 ? Math.round((stats.vegCount / stats.total) * 100) : 0}%</span>
        </div>
      </div>

      <div>
        <p className="text-xs text-gray-400 mb-2">餐次分布</p>
        <div className="space-y-2">
          {Object.entries(stats.mealTypeStats || {}).map(([key, value]) => {
            const percentage = stats.total > 0 ? (value / stats.total) * 100 : 0
            return (
              <div key={key} className="flex items-center gap-2">
                <span className="text-xs text-gray-500 dark:text-gray-400 w-14">{MealTypeLabels[key]?.split(' ')[0] || '🍪'}</span>
                <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-400 rounded-full"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-xs text-gray-400 w-8 text-right">{value}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function ExtremeRecordCard({ record, type }) {
  if (!record) return null

  const isHighest = type === 'highest'
  const bgClass = isHighest
    ? 'bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800'
    : 'bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border-red-200 dark:border-red-800'

  return (
    <div className={`p-3 rounded-xl border ${bgClass}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm">{isHighest ? '🏆' : '⚠️'}</span>
        <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
          {isHighest ? '最高分记录' : '最低分记录'}
        </span>
      </div>
      <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{record.description}</p>
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs text-gray-400">{MealTypeLabels[record.mealType] || '🍪 零食'}</span>
        <span className={`text-sm font-bold ${isHighest ? 'text-green-500' : 'text-red-500'}`}>
          {record.score}分
        </span>
      </div>
    </div>
  )
}

export default function StatsDashboard({ records }) {
  const statsData = useMemo(() => {
    return getStatsWithTrend(records)
  }, [records])

  const weekRange = getWeekRange()
  const lastWeekRange = getLastWeekRange()
  const monthRange = getMonthRange()
  const lastMonthRange = getLastMonthRange()

  const weekRecords = filterByDateRange(records, weekRange.start, weekRange.end)
  const lastWeekRecords = filterByDateRange(records, lastWeekRange.start, lastWeekRange.end)
  const monthRecords = filterByDateRange(records, monthRange.start, monthRange.end)
  const lastMonthRecords = filterByDateRange(records, lastMonthRange.start, lastMonthRange.end)

  const currentWeekStats = calculateBasicStats(weekRecords)
  const lastWeekStats = calculateBasicStats(lastWeekRecords)
  const currentMonthStats = calculateBasicStats(monthRecords)
  const lastMonthStats = calculateBasicStats(lastMonthRecords)

  const weekTrend = {
    total: {
      current: currentWeekStats.total,
      previous: lastWeekStats.total,
      change: currentWeekStats.total - lastWeekStats.total,
      direction: currentWeekStats.total > lastWeekStats.total ? 'up' : currentWeekStats.total < lastWeekStats.total ? 'down' : 'stable',
    },
    avgScore: {
      current: currentWeekStats.avgScore,
      previous: lastWeekStats.avgScore,
      change: currentWeekStats.avgScore - lastWeekStats.avgScore,
      direction: currentWeekStats.avgScore > lastWeekStats.avgScore ? 'up' : currentWeekStats.avgScore < lastWeekStats.avgScore ? 'down' : 'stable',
    },
  }

  const monthTrend = {
    total: {
      current: currentMonthStats.total,
      previous: lastMonthStats.total,
      change: currentMonthStats.total - lastMonthStats.total,
      direction: currentMonthStats.total > lastMonthStats.total ? 'up' : currentMonthStats.total < lastMonthStats.total ? 'down' : 'stable',
    },
    avgScore: {
      current: currentMonthStats.avgScore,
      previous: lastMonthStats.avgScore,
      change: currentMonthStats.avgScore - lastMonthStats.avgScore,
      direction: currentMonthStats.avgScore > lastMonthStats.avgScore ? 'up' : currentMonthStats.avgScore < lastMonthStats.avgScore ? 'down' : 'stable',
    },
  }

  const mealDistribution = statsData.mealDistribution
  const missedMeals = statsData.missedMeals

  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold text-gray-700 dark:text-gray-200 px-1">📊 数据统计</h2>

      {missedMeals.hasMissed && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-amber-500">⚠️</span>
            <span className="text-sm font-medium text-amber-700 dark:text-amber-400">提醒</span>
          </div>
          <p className="text-sm text-amber-600 dark:text-amber-300">
            您已连续 {missedMeals.daysWithoutMainMeal} 天未记录正餐，建议开始记录您的第一餐！
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-primary-50 to-emerald-50 dark:from-primary-900/30 dark:to-emerald-900/30 rounded-2xl p-4 border border-primary-100 dark:border-primary-800">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🔥</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">连续打卡</span>
          </div>
          <p className="text-3xl font-bold text-primary-500">{statsData.streak.currentStreak}<span className="text-sm font-normal text-gray-400 ml-1">天</span></p>
          <p className="text-xs text-gray-400 mt-1">最长: {statsData.streak.longestStreak} 天</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🍽️</span>
            <span className="text-xs text-gray-400">正餐/零食比例</span>
          </div>
          <div className="flex items-end gap-1">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{mealDistribution.mainMealRatio}<span className="text-sm font-normal text-gray-400">%</span></p>
            <span className="text-gray-300 mb-1">:</span>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{mealDistribution.snackRatio}<span className="text-sm font-normal text-gray-400">%</span></p>
          </div>
          <p className="text-xs text-gray-400 mt-1">正餐 {mealDistribution.mainMeals} : 零食 {mealDistribution.snacks}</p>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm">📅 本周 vs 上周</span>
          {weekTrend.total.direction !== 'stable' && (
            <span className={`text-xs px-1.5 py-0.5 rounded ${weekTrend.total.direction === 'up' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
              {weekTrend.total.direction === 'up' ? '+' : '-'}{Math.abs(weekTrend.total.change)}条
            </span>
          )}
        </div>
        <StatCard
          title="本周数据"
          subtitle={`${formatDate(weekRange.start)} - ${formatDate(weekRange.end)}`}
          stats={currentWeekStats}
          trend={weekTrend.total}
        />
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm">📅 {new Date().getFullYear()}年{monthNames[new Date().getMonth()]}月 vs 上月</span>
          {monthTrend.total.direction !== 'stable' && (
            <span className={`text-xs px-1.5 py-0.5 rounded ${monthTrend.total.direction === 'up' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
              {monthTrend.total.direction === 'up' ? '+' : '-'}{Math.abs(monthTrend.total.change)}条
            </span>
          )}
        </div>
        <StatCard
          title={`${new Date().getFullYear()}年${monthNames[new Date().getMonth()]}月`}
          subtitle={`共 ${monthRecords.length} 条记录`}
          stats={currentMonthStats}
          trend={monthTrend.total}
        />
      </div>

      {statsData.extremeRecords && (statsData.extremeRecords.highest || statsData.extremeRecords.lowest) && (
        <div className="grid grid-cols-2 gap-3">
          <ExtremeRecordCard record={statsData.extremeRecords.highest} type="highest" />
          <ExtremeRecordCard record={statsData.extremeRecords.lowest} type="lowest" />
        </div>
      )}

      {records.length > 0 && currentMonthStats.avgScore > 0 && (
        <div className="bg-gradient-to-r from-primary-50 to-emerald-50 dark:from-gray-800 dark:to-gray-800 rounded-2xl p-5 border border-primary-100 dark:border-gray-700">
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-3">💡 小贴士</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            {currentMonthStats.avgScore >= 80
              ? '本月饮食评分很高，继续保持健康饮食习惯！'
              : currentMonthStats.meatCount > currentMonthStats.vegCount * 2
              ? '本月肉类摄入较多，建议适当增加蔬菜比例，保持营养均衡。'
              : currentMonthStats.avgScore >= 70
              ? '整体饮食结构不错，继续保持规律记录哦！'
              : '养成记录饮食的好习惯，有助于了解自己的饮食习惯哦。'}
          </p>
        </div>
      )}
    </div>
  )
}

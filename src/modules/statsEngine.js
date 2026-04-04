import { MealType, FoodType } from '../types'

function toDateKey(date) {
  const d = date instanceof Date ? date : new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function parseDateKey(dateKey) {
  const [y, m, day] = dateKey.split('-').map(Number)
  return new Date(y, m - 1, day)
}

export function getWeekRange(date = new Date()) {
  const now = date instanceof Date ? new Date(date) : new Date(date)
  const dayOfWeek = now.getDay()
  const start = new Date(now)
  start.setDate(now.getDate() - dayOfWeek)
  start.setHours(0, 0, 0, 0)

  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  end.setHours(23, 59, 59, 999)

  return { start, end }
}

export function getLastWeekRange(date = new Date()) {
  const { start, end } = getWeekRange(date)
  const lastWeekStart = new Date(start)
  lastWeekStart.setDate(start.getDate() - 7)

  const lastWeekEnd = new Date(end)
  lastWeekEnd.setDate(end.getDate() - 7)

  return { start: lastWeekStart, end: lastWeekEnd }
}

export function getMonthRange(date = new Date()) {
  const now = date instanceof Date ? new Date(date) : new Date(date)
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  start.setHours(0, 0, 0, 0)

  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  end.setHours(23, 59, 59, 999)

  return { start, end }
}

export function getLastMonthRange(date = new Date()) {
  const now = date instanceof Date ? new Date(date) : new Date(date)
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  start.setHours(0, 0, 0, 0)

  const end = new Date(now.getFullYear(), now.getMonth(), 0)
  end.setHours(23, 59, 59, 999)

  return { start, end }
}

export function filterByDateRange(records, start, end) {
  return records.filter(record => {
    const recordDate = new Date(record.createdAt)
    return recordDate >= start && recordDate <= end
  })
}

export function groupByDate(records) {
  const grouped = {}

  for (const record of records) {
    const dateKey = toDateKey(record.createdAt)
    if (!grouped[dateKey]) {
      grouped[dateKey] = []
    }
    grouped[dateKey].push(record)
  }

  return grouped
}

export function groupByMealType(records) {
  const grouped = {}

  for (const record of records) {
    const mealType = record.mealType || 'snack'
    if (!grouped[mealType]) {
      grouped[mealType] = []
    }
    grouped[mealType].push(record)
  }

  return grouped
}

export function calculateBasicStats(records) {
  if (!records || records.length === 0) {
    return {
      total: 0,
      avgScore: 0,
      meatCount: 0,
      vegCount: 0,
      mixedCount: 0,
      mealTypeStats: {},
      dateStats: {},
    }
  }

  const total = records.length
  const totalScore = records.reduce((sum, r) => sum + (r.score || 0), 0)
  const avgScore = Math.round(totalScore / total)

  const meatCount = records.filter(r => r.type === FoodType.MEAT).length
  const vegCount = records.filter(r => r.type === FoodType.VEGETARIAN).length
  const mixedCount = records.filter(r => r.type === FoodType.MIXED).length

  const mealTypeStats = {}
  const mealTypes = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER, MealType.SNACK, MealType.NIGHT_SNACK]

  for (const mealType of mealTypes) {
    mealTypeStats[mealType] = records.filter(r => (r.mealTypeOverride || r.mealType) === mealType).length
  }

  const dateStats = groupByDate(records)

  return {
    total,
    avgScore,
    meatCount,
    vegCount,
    mixedCount,
    mealTypeStats,
    dateStats,
  }
}

export function calculateTrend(currentStats, previousStats) {
  const trends = {}

  trends.total = {
    current: currentStats.total,
    previous: previousStats.total,
    change: currentStats.total - previousStats.total,
    direction: currentStats.total > previousStats.total ? 'up' : currentStats.total < previousStats.total ? 'down' : 'stable',
    percentChange: previousStats.total > 0
      ? Math.round(((currentStats.total - previousStats.total) / previousStats.total) * 100)
      : 0,
  }

  trends.avgScore = {
    current: currentStats.avgScore,
    previous: previousStats.avgScore,
    change: currentStats.avgScore - previousStats.avgScore,
    direction: currentStats.avgScore > previousStats.avgScore ? 'up' : currentStats.avgScore < previousStats.avgScore ? 'down' : 'stable',
  }

  const currentMeatRatio = currentStats.total > 0
    ? currentStats.meatCount / currentStats.total
    : 0
  const previousMeatRatio = previousStats.total > 0
    ? previousStats.meatCount / previousStats.total
    : 0

  trends.meatRatio = {
    current: Math.round(currentMeatRatio * 100),
    previous: Math.round(previousMeatRatio * 100),
    change: Math.round((currentMeatRatio - previousMeatRatio) * 100),
    direction: currentMeatRatio > previousMeatRatio ? 'up' : currentMeatRatio < previousMeatRatio ? 'down' : 'stable',
  }

  return trends
}

export function findExtremeRecords(records) {
  if (!records || records.length === 0) {
    return { highest: null, lowest: null }
  }

  const sorted = [...records].sort((a, b) => (b.score || 0) - (a.score || 0))

  return {
    highest: sorted[0],
    lowest: sorted[sorted.length - 1],
  }
}

export function calculateStreak(records) {
  const dates = Object.keys(groupByDate(records)).sort().reverse()

  if (dates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 }
  }

  const today = toDateKey(new Date())
  const yesterday = toDateKey(new Date(Date.now() - 86400000))

  let currentStreak = 0
  let longestStreak = 0
  let tempStreak = 0

  for (let i = 0; i < dates.length; i++) {
    if (i === 0) {
      if (dates[i] === today || dates[i] === yesterday) {
        tempStreak = 1
      } else {
        continue
      }
    } else {
      const prevDate = parseDateKey(dates[i - 1])
      const currDate = parseDateKey(dates[i])
      const diffDays = Math.round((prevDate - currDate) / 86400000)

      if (diffDays === 1) {
        tempStreak++
      } else {
        if (dates[i - 1] === today || dates[i - 1] === yesterday) {
          currentStreak = tempStreak
        }
        longestStreak = Math.max(longestStreak, tempStreak)
        tempStreak = 1
      }
    }
  }

  if (dates[0] === today || dates[0] === yesterday) {
    currentStreak = tempStreak
  }
  longestStreak = Math.max(longestStreak, tempStreak)

  return { currentStreak, longestStreak }
}

export function calculateMealDistribution(records) {
  const distribution = {
    mainMeals: 0,
    snacks: 0,
  }

  const mainMealTypes = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER]
  const snackTypes = [MealType.SNACK, MealType.NIGHT_SNACK]

  for (const record of records) {
    const mealType = record.mealTypeOverride || record.mealType

    if (mainMealTypes.includes(mealType)) {
      distribution.mainMeals++
    } else if (snackTypes.includes(mealType)) {
      distribution.snacks++
    }
  }

  const total = distribution.mainMeals + distribution.snacks
  distribution.mainMealRatio = total > 0 ? Math.round((distribution.mainMeals / total) * 100) : 0
  distribution.snackRatio = total > 0 ? Math.round((distribution.snacks / total) * 100) : 0

  return distribution
}

export function checkMissedMeals(records, days = 2) {
  const now = new Date()
  const checkDate = new Date(now)
  checkDate.setDate(now.getDate() - days)

  const mainMealTypes = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER]
  const recentRecords = filterByDateRange(records, checkDate, now)

  const hasMainMeal = recentRecords.some(r => {
    const mealType = r.mealTypeOverride || r.mealType
    return mainMealTypes.includes(mealType)
  })

  return {
    hasMissed: !hasMainMeal,
    daysWithoutMainMeal: hasMainMeal ? 0 : days,
  }
}

export function getDailyStats(records, date) {
  const dateKey = toDateKey(date)
  const dayRecords = records.filter(r => toDateKey(r.createdAt) === dateKey)

  return calculateBasicStats(dayRecords)
}

export function getWeeklyStats(records, date = new Date()) {
  const { start, end } = getWeekRange(date)
  const weekRecords = filterByDateRange(records, start, end)

  return calculateBasicStats(weekRecords)
}

export function getMonthlyStats(records, date = new Date()) {
  const { start, end } = getMonthRange(date)
  const monthRecords = filterByDateRange(records, start, end)

  return calculateBasicStats(monthRecords)
}

export function getStatsWithTrend(records, date = new Date()) {
  const currentWeekStats = getWeeklyStats(records, date)
  const lastWeekStats = getWeeklyStats(records, new Date(date.getTime() - 7 * 24 * 60 * 60 * 1000))

  const weeklyTrend = calculateTrend(currentWeekStats, lastWeekStats)

  const currentMonthStats = getMonthlyStats(records, date)
  const lastMonthStats = getMonthlyStats(records, new Date(date.getTime() - 30 * 24 * 60 * 60 * 1000))

  const monthlyTrend = calculateTrend(currentMonthStats, lastMonthStats)

  const extremeRecords = findExtremeRecords(filterByDateRange(records, getWeekRange(date).start, getWeekRange(date).end))

  const streak = calculateStreak(records)

  const mealDistribution = calculateMealDistribution(filterByDateRange(records, getWeekRange(date).start, getWeekRange(date).end))

  const missedMeals = checkMissedMeals(records)

  return {
    weekly: {
      stats: currentWeekStats,
      trend: weeklyTrend,
    },
    monthly: {
      stats: currentMonthStats,
      trend: monthlyTrend,
    },
    extremeRecords,
    streak,
    mealDistribution,
    missedMeals,
  }
}

import { GoalType, GoalTypeLabels, GoalTypeUnits, createGoal } from '../types'
import { filterByDateRange, getWeekRange, calculateBasicStats, groupByDate } from './statsEngine'
import { MealType } from '../types'

const GOAL_STORAGE_KEY = 'foodsnap_goals'

export function getGoals() {
  try {
    const data = localStorage.getItem(GOAL_STORAGE_KEY)
    return data ? JSON.parse(data) : createGoal()
  } catch {
    return createGoal()
  }
}

export function saveGoals(goals) {
  localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(goals))
}

export function updateGoal(key, value) {
  const goals = getGoals()
  goals[key] = value
  saveGoals(goals)
  return goals
}

export function resetGoals() {
  const defaultGoals = createGoal()
  saveGoals(defaultGoals)
  return defaultGoals
}

export function validateGoal(key, value) {
  switch (key) {
    case GoalType.DAILY_RECORDS:
      return value >= 1 && value <= 10
    case GoalType.WEEKLY_AVG_SCORE:
      return value >= 0 && value <= 100
    case GoalType.WEEKLY_VEGETABLES:
      return value >= 1 && value <= 7
    case GoalType.WEEKLY_SNACK_LIMIT:
      return value >= 0 && value <= 14
    default:
      return false
  }
}

function calculateDailyProgress(records, goal) {
  const today = new Date()
  today.setHours(23, 59, 59, 999)

  const todayStart = new Date(today)
  todayStart.setHours(0, 0, 0, 0)

  const todayRecords = filterByDateRange(records, todayStart, today)

  const target = goal.dailyRecords || 3
  const current = todayRecords.length

  return {
    current,
    target,
    progress: Math.min(100, Math.round((current / target) * 100)),
    remaining: Math.max(0, target - current),
    isCompleted: current >= target,
  }
}

function calculateWeeklyAvgScoreProgress(records, goal) {
  const now = new Date()
  const { start, end } = getWeekRange(now)
  const weekRecords = filterByDateRange(records, start, end)

  const stats = calculateBasicStats(weekRecords)
  const target = goal.weeklyAvgScore || 75
  const current = stats.avgScore

  const daysInWeek = 7
  const currentDay = now.getDay() || 7
  const weekProgress = Math.round((currentDay / daysInWeek) * 100)

  return {
    current,
    target,
    progress: Math.min(100, Math.round((current / target) * 100)),
    weekProgress,
    isCompleted: current >= target,
  }
}

function calculateWeeklyVegetablesProgress(records, goal) {
  const now = new Date()
  const { start, end } = getWeekRange(now)
  const weekRecords = filterByDateRange(records, start, end)

  const dateStats = groupByDate(weekRecords)

  let daysWithVegetables = 0

  for (const dateKey in dateStats) {
    const dayRecords = dateStats[dateKey]
    const hasVeg = dayRecords.some(r => r.type === 'vegetarian' || r.type === 'mixed')
    if (hasVeg) {
      daysWithVegetables++
    }
  }

  const target = goal.weeklyVegetables || 5
  const current = daysWithVegetables

  const daysInWeek = 7
  const currentDay = now.getDay() || 7
  const weekProgress = Math.round((currentDay / daysInWeek) * 100)

  return {
    current,
    target,
    progress: Math.min(100, Math.round((current / target) * 100)),
    weekProgress,
    isCompleted: current >= target,
  }
}

function calculateWeeklySnackLimitProgress(records, goal) {
  const now = new Date()
  const { start, end } = getWeekRange(now)
  const weekRecords = filterByDateRange(records, start, end)

  const snackTypes = [MealType.SNACK, MealType.NIGHT_SNACK]
  let snackCount = 0

  for (const record of weekRecords) {
    const mealType = record.mealTypeOverride || record.mealType
    if (snackTypes.includes(mealType)) {
      snackCount++
    }
  }

  const target = goal.weeklySnackLimit || 3
  const current = snackCount
  const remaining = Math.max(0, target - current)

  const daysInWeek = 7
  const currentDay = now.getDay() || 7
  const weekProgress = Math.round((currentDay / daysInWeek) * 100)

  return {
    current,
    target,
    remaining,
    progress: target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 100,
    weekProgress,
    isCompleted: current <= target,
    isExceeded: current > target,
  }
}

export function calculateAllProgress(records, goals = null) {
  const userGoals = goals || getGoals()

  return {
    dailyRecords: calculateDailyProgress(records, userGoals),
    weeklyAvgScore: calculateWeeklyAvgScoreProgress(records, userGoals),
    weeklyVegetables: calculateWeeklyVegetablesProgress(records, userGoals),
    weeklySnackLimit: calculateWeeklySnackLimitProgress(records, userGoals),
  }
}

export function getGoalStatus(goalType, progress) {
  switch (goalType) {
    case GoalType.DAILY_RECORDS:
      if (progress.isCompleted) return 'completed'
      if (progress.progress >= 66) return 'onTrack'
      return 'needsAttention'

    case GoalType.WEEKLY_AVG_SCORE:
      if (progress.isCompleted) return 'completed'
      if (progress.current >= progress.target * 0.8) return 'onTrack'
      return 'needsAttention'

    case GoalType.WEEKLY_VEGETABLES:
      if (progress.isCompleted) return 'completed'
      if (progress.current >= progress.target * 0.6) return 'onTrack'
      return 'needsAttention'

    case GoalType.WEEKLY_SNACK_LIMIT:
      if (progress.isCompleted) return 'completed'
      if (!progress.isExceeded && progress.remaining <= 1) return 'onTrack'
      return 'needsAttention'

    default:
      return 'unknown'
  }
}

export function checkGoalConflicts(goals) {
  const conflicts = []

  if (goals.weeklyVegetables && goals.weeklySnackLimit) {
    if (goals.weeklyVegetables + goals.weeklySnackLimit > 10) {
      conflicts.push({
        type: 'balance',
        message: '蔬菜目标和零食限制可能存在冲突，建议适当调整。',
      })
    }
  }

  return conflicts
}

export function getDaysRemainingInWeek() {
  const now = new Date()
  const dayOfWeek = now.getDay()
  const daysRemaining = 7 - dayOfWeek
  return daysRemaining || 7
}

export function getGoalSummary(records, goals = null) {
  const progress = calculateAllProgress(records, goals)
  const daysRemaining = getDaysRemainingInWeek()

  const summary = []

  for (const [goalType, goalProgress] of Object.entries(progress)) {
    const status = getGoalStatus(goalType, goalProgress)

    summary.push({
      type: goalType,
      label: GoalTypeLabels[goalType],
      unit: GoalTypeUnits[goalType],
      current: goalProgress.current,
      target: goalProgress.target,
      progress: goalProgress.progress,
      status,
      daysRemaining,
    })
  }

  return summary
}

export function getOverallGoalProgress(records, goals = null) {
  const progress = calculateAllProgress(records, goals)

  let totalProgress = 0
  let count = 0

  for (const goalProgress of Object.values(progress)) {
    if (goalProgress.progress !== undefined) {
      totalProgress += goalProgress.progress
      count++
    }
  }

  return count > 0 ? Math.round(totalProgress / count) : 0
}

export function getMotivationalMessage(records, goals = null) {
  const progress = calculateAllProgress(records, goals)
  const daysRemaining = getDaysRemainingInWeek()

  const completedGoals = Object.values(progress).filter(p => p.isCompleted).length
  const totalGoals = Object.keys(progress).length

  if (completedGoals === totalGoals) {
    return {
      type: 'success',
      message: '太棒了！本周所有目标都已达成！🎉',
    }
  }

  if (completedGoals >= totalGoals * 0.5) {
    return {
      type: 'encourage',
      message: `还有 ${daysRemaining} 天，继续保持！`,
    }
  }

  const atRisk = []

  if (progress.weeklyVegetables.progress < 60 && progress.weeklyVegetables.current < progress.weeklyVegetables.target * 0.6) {
    atRisk.push('蔬菜摄入')
  }

  if (progress.weeklySnackLimit.isExceeded) {
    atRisk.push('零食控制')
  }

  if (atRisk.length > 0) {
    return {
      type: 'warning',
      message: `注意：${atRisk.join('、')}需要加油！还有 ${daysRemaining} 天。`,
    }
  }

  return {
    type: 'general',
    message: `本周已过半，继续保持记录习惯！还有 ${daysRemaining} 天。`,
  }
}

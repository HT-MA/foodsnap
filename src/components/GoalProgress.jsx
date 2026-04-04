import { useMemo } from 'react'
import { getGoalSummary, calculateAllProgress, getMotivationalMessage, getDaysRemainingInWeek } from '../modules/goalEngine'
import { GoalTypeLabels, GoalTypeUnits } from '../types'

const STATUS_COLORS = {
  completed: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400', border: 'border-green-200 dark:border-green-700' },
  onTrack: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-700' },
  needsAttention: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-700' },
}

const STATUS_LABELS = {
  completed: '已完成',
  onTrack: '进行中',
  needsAttention: '需注意',
}

export default function GoalProgress({ records }) {
  const goalSummary = useMemo(() => {
    return getGoalSummary(records)
  }, [records])

  const message = useMemo(() => {
    return getMotivationalMessage(records)
  }, [records])

  const daysRemaining = getDaysRemainingInWeek()

  const getStatusStyle = (status) => {
    return STATUS_COLORS[status] || STATUS_COLORS.needsAttention
  }

  const renderProgressBar = (progress, status) => {
    const statusStyle = getStatusStyle(status)
    const colorClass = status === 'completed'
      ? 'bg-green-500'
      : status === 'onTrack'
        ? 'bg-blue-500'
        : 'bg-amber-500'

    return (
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
        <span className={`text-xs font-medium ${statusStyle.text} w-10 text-right`}>
          {progress}%
        </span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200">本周目标</h3>
        <span className="text-xs text-gray-400">剩余 {daysRemaining} 天</span>
      </div>

      <div className={`p-3 rounded-xl border ${
        message.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700' :
        message.type === 'warning' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700' :
        message.type === 'encourage' ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700' :
        'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'
      }`}>
        <p className={`text-sm ${
          message.type === 'success' ? 'text-green-700 dark:text-green-300' :
          message.type === 'warning' ? 'text-amber-700 dark:text-amber-300' :
          message.type === 'encourage' ? 'text-blue-700 dark:text-blue-300' :
          'text-gray-600 dark:text-gray-300'
        }`}>
          {message.message}
        </p>
      </div>

      <div className="space-y-3">
        {goalSummary.map((goal) => {
          const statusStyle = getStatusStyle(goal.status)

          return (
            <div
              key={goal.type}
              className={`p-3 rounded-xl border ${statusStyle.bg} ${statusStyle.border}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
                    {goal.label}
                  </span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${statusStyle.bg} ${statusStyle.text}`}>
                    {STATUS_LABELS[goal.status]}
                  </span>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {goal.current} / {goal.target} {goal.unit}
                </span>
              </div>

              {renderProgressBar(goal.progress, goal.status)}

              {goal.status === 'needsAttention' && goal.remaining !== undefined && (
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                  还需 {goal.remaining} {goal.unit}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

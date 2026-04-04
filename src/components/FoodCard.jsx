import { useState } from 'react'
import ScoreBreakdown from './ScoreBreakdown'
import { MealTypeLabels } from '../types'

export default function FoodCard({ record, onDelete, onEdit }) {
  const [showScoreBreakdown, setShowScoreBreakdown] = useState(false)

  const time = new Date(record.createdAt)
  const timeStr = `${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}`
  const dateStr = `${time.getMonth() + 1}月${time.getDate()}日`

  const title = record.description || '美味一餐'

  const scoreColor = record.score >= 80
    ? 'text-green-500'
    : record.score >= 60
      ? 'text-yellow-500'
      : 'text-red-500'

  const scoreRing = record.score >= 80
    ? 'stroke-green-400'
    : record.score >= 60
      ? 'stroke-yellow-400'
      : 'stroke-red-400'

  const scoreBg = record.score >= 80
    ? 'bg-green-50 dark:bg-green-900/30'
    : record.score >= 60
      ? 'bg-yellow-50 dark:bg-yellow-900/30'
      : 'bg-red-50 dark:bg-red-900/30'

  const circumference = 2 * Math.PI * 18
  const strokeDashoffset = circumference - (record.score / 100) * circumference

  const getMealTypeLabel = () => {
    const mealType = record.mealTypeOverride || record.mealType
    return MealTypeLabels[mealType] || '🍪 零食'
  }

  const getFoodTypeLabel = () => {
    switch (record.type) {
      case 'meat':
        return '🥩 肉食'
      case 'vegetarian':
        return '🥬 素食'
      case 'mixed':
        return '🥗 荤素搭配'
      default:
        return '🍪 其他'
    }
  }

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group relative">
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={() => onEdit && onEdit(record)}
            className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm hover:bg-primary-500/80 flex items-center justify-center transition-colors"
            title="编辑记录"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete && onDelete(record.id)}
            className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm hover:bg-red-500/80 flex items-center justify-center transition-colors"
            title="删除记录"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="h-44 overflow-hidden bg-gray-100 dark:bg-gray-700">
          {record.image ? (
            <img
              src={record.image}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary-100 via-primary-50 to-emerald-100 dark:from-gray-700 dark:via-gray-700 dark:to-gray-700 flex items-center justify-center">
              <span className="text-5xl opacity-60">🍽️</span>
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-gray-800 dark:text-gray-100 text-base truncate">
                {title}
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-gray-300" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <span className="text-xs text-gray-400">{dateStr} {timeStr}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowScoreBreakdown(true)}
                className={`flex-shrink-0 w-14 h-14 rounded-2xl ${scoreBg} flex items-center justify-center relative hover:scale-105 transition-transform`}
                title="查看评分详情"
              >
                <svg className="w-14 h-14 -rotate-90" viewBox="0 0 44 44">
                  <circle cx="22" cy="22" r="18" fill="none" stroke="currentColor" strokeWidth="3" className="text-gray-100 dark:text-gray-700" />
                  <circle cx="22" cy="22" r="18" fill="none" strokeWidth="3" strokeLinecap="round" className={scoreRing} strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-sm font-bold leading-none ${scoreColor}`}>{record.score}</span>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center">
                  <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${
                record.type === 'meat'
                  ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                  : record.type === 'vegetarian'
                    ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                    : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
              }`}
            >
              {getFoodTypeLabel()}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-medium">
              {getMealTypeLabel()}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-medium">
              🤖 {record.comment}
            </span>
          </div>
        </div>
      </div>

      <ScoreBreakdown
        record={record}
        isOpen={showScoreBreakdown}
        onClose={() => setShowScoreBreakdown(false)}
      />
    </>
  )
}

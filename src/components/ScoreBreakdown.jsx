import { useMemo } from 'react'
import { calculateScore, generateSuggestions, getScoreGrade, shouldShowSuggestions } from '../modules/scoreEngine'
import { MealTypeLabels } from '../types'

export default function ScoreBreakdown({ record, isOpen, onClose }) {
  const scoreData = useMemo(() => {
    if (!record) return null

    const { score, breakdown } = calculateScore(record)
    const suggestions = generateSuggestions(score, breakdown)
    const gradeInfo = getScoreGrade(score)
    const showSuggestions = shouldShowSuggestions(score)

    return {
      score,
      breakdown,
      suggestions,
      gradeInfo,
      showSuggestions,
    }
  }, [record])

  if (!isOpen || !record || !scoreData) return null

  const { score, breakdown, suggestions, gradeInfo, showSuggestions } = scoreData

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleOverlayClick}
    >
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />

      <div className="relative bg-white dark:bg-gray-800 w-full max-w-md rounded-2xl shadow-2xl z-10 max-h-[80vh] overflow-hidden animate-slide-up">
        <div className="sticky top-0 bg-white dark:bg-gray-800 px-6 pt-5 pb-3 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">评分详情</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors"
            >
              <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-primary-100 to-emerald-100 dark:from-primary-900/50 dark:to-emerald-900/50 mb-3">
              <div className="text-center">
                <span className={`text-3xl font-bold ${gradeInfo.color}`}>{score}</span>
                <span className="text-sm text-gray-400">分</span>
              </div>
            </div>
            <p className={`text-sm font-medium ${gradeInfo.color}`}>
              等级: {gradeInfo.grade} ({gradeInfo.label})
            </p>
          </div>

          {record.description && (
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">食物描述</p>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{record.description}</p>
            </div>
          )}

          <div>
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-3">评分明细</h3>
            <div className="space-y-2">
              {breakdown.length > 0 ? (
                breakdown.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-50 dark:bg-gray-700"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${item.isPositive ? 'text-green-500' : 'text-red-500'}`}>
                        {item.isPositive ? '+' : ''}{item.points}
                      </span>
                      <span className="text-sm text-gray-700 dark:text-gray-200">{item.name}</span>
                    </div>
                    <span className="text-xs text-gray-400">{item.description}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">暂无评分规则匹配</p>
              )}
            </div>
          </div>

          {showSuggestions && suggestions.length > 0 && (
            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-700">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-amber-500">💡</span>
                <h3 className="text-sm font-bold text-amber-700 dark:text-amber-400">改进建议</h3>
              </div>
              <div className="space-y-2">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-2 text-sm text-amber-700 dark:text-amber-300"
                  >
                    <span className="text-amber-400">•</span>
                    <span>{suggestion.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-xs text-gray-400 mb-1">餐次</p>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  {MealTypeLabels[record.mealTypeOverride || record.mealType] || '🍪 零食'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">食物类型</p>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  {record.type === 'meat' ? '🥩 肉食' : record.type === 'vegetarian' ? '🥬 素食' : '🥗 荤素搭配'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 pb-5">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl font-semibold text-white text-sm bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 transition-all"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}

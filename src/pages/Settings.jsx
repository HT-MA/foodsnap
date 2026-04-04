import { useState } from 'react'
import { getGoal, setGoal as saveGoal, getRecords } from '../utils/storage'
import { useTheme } from '../ThemeContext'
import { exportToCSV, exportToJSON, getExportStats } from '../utils/exportUtils'
import { getGoals, updateGoal, resetGoals } from '../modules/goalEngine'
import { GoalType, GoalTypeLabels, GoalTypeUnits } from '../types'

export default function SettingsPage({ records: propRecords }) {
  const { theme, toggleTheme } = useTheme()
  const [records, setRecords] = useState(getRecords())
  const [goals, setGoals] = useState(getGoals())
  const [saved, setSaved] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)

  const stats = getExportStats(records)

  const handleSave = () => {
    Object.entries(goals).forEach(([key, value]) => {
      updateGoal(key, value)
    })
    saveGoal(goals)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleResetGoals = () => {
    if (window.confirm('确定要重置所有目标为默认值吗？')) {
      const defaultGoals = resetGoals()
      setGoals(defaultGoals)
    }
  }

  const handleExport = (type) => {
    if (type === 'csv') {
      exportToCSV(records)
    } else if (type === 'json') {
      exportToJSON(records)
    }
    setShowExportMenu(false)
  }

  const updateGoalValue = (key, value) => {
    setGoals(prev => ({ ...prev, [key]: value }))
  }

  const mealTypes = [
    { key: 'breakfast', label: '🌅 早餐', time: '5:00 - 10:00' },
    { key: 'lunch', label: '☀️ 午餐', time: '10:00 - 14:00' },
    { key: 'dinner', label: '🌙 晚餐', time: '14:00 - 22:00' },
    { key: 'nightSnack', label: '🌃 夜宵', time: '22:00 - 05:00' },
    { key: 'snack', label: '🍪 零食', time: '其他时间' },
  ]

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="text-base font-bold text-gray-700 dark:text-gray-200 mb-4">外观设置</h2>
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-3">
            <span className="text-lg">{theme === 'dark' ? '🌙' : '☀️'}</span>
            <span className="text-sm text-gray-600 dark:text-gray-300">深色模式</span>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative w-14 h-8 rounded-full transition-colors duration-300 ${
              theme === 'dark' ? 'bg-primary-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-transform duration-300 ${
                theme === 'dark' ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-700 dark:text-gray-200">饮食目标</h2>
          <button
            onClick={handleResetGoals}
            className="text-xs text-gray-400 hover:text-red-500 transition-colors"
          >
            重置
          </button>
        </div>

        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">{GoalTypeLabels[GoalType.DAILY_RECORDS]}</span>
            <span className="text-sm font-semibold text-primary-500">{goals.dailyRecords} {GoalTypeUnits[GoalType.DAILY_RECORDS]}</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={goals.dailyRecords}
            onChange={(e) => updateGoalValue('dailyRecords', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>1</span>
            <span>10</span>
          </div>
        </div>

        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">{GoalTypeLabels[GoalType.WEEKLY_AVG_SCORE]}</span>
            <span className="text-sm font-semibold text-primary-500">{goals.weeklyAvgScore} {GoalTypeUnits[GoalType.WEEKLY_AVG_SCORE]}</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={goals.weeklyAvgScore}
            onChange={(e) => updateGoalValue('weeklyAvgScore', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>0</span>
            <span>100</span>
          </div>
        </div>

        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">{GoalTypeLabels[GoalType.WEEKLY_VEGETABLES]}</span>
            <span className="text-sm font-semibold text-primary-500">{goals.weeklyVegetables} {GoalTypeUnits[GoalType.WEEKLY_VEGETABLES]}</span>
          </div>
          <input
            type="range"
            min="1"
            max="7"
            value={goals.weeklyVegetables}
            onChange={(e) => updateGoalValue('weeklyVegetables', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>1天</span>
            <span>7天</span>
          </div>
        </div>

        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">{GoalTypeLabels[GoalType.WEEKLY_SNACK_LIMIT]}</span>
            <span className="text-sm font-semibold text-primary-500">{goals.weeklySnackLimit} {GoalTypeUnits[GoalType.WEEKLY_SNACK_LIMIT]}</span>
          </div>
          <input
            type="range"
            min="0"
            max="14"
            value={goals.weeklySnackLimit}
            onChange={(e) => updateGoalValue('weeklySnackLimit', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>0</span>
            <span>14</span>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3 rounded-xl font-semibold text-white text-sm bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 transition-all duration-200"
        >
          {saved ? '✓ 已保存' : '保存目标'}
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="text-base font-bold text-gray-700 dark:text-gray-200 mb-4">数据导出</h2>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <p className="text-lg font-bold text-primary-500">{stats.total}</p>
            <p className="text-xs text-gray-400">总记录</p>
          </div>
          <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <p className="text-lg font-bold text-primary-500">{stats.thisMonth}</p>
            <p className="text-xs text-gray-400">本月</p>
          </div>
          <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <p className="text-lg font-bold text-primary-500">{stats.avgScore}</p>
            <p className="text-xs text-gray-400">平均分</p>
          </div>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="w-full py-3 rounded-xl font-semibold text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            导出数据
          </button>

          {showExportMenu && (
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-700 rounded-xl shadow-lg border border-gray-100 dark:border-gray-600 overflow-hidden">
              <button
                onClick={() => handleExport('csv')}
                className="w-full px-4 py-3 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 flex items-center gap-2"
              >
                <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                导出为 CSV
              </button>
              <button
                onClick={() => handleExport('json')}
                className="w-full px-4 py-3 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 flex items-center gap-2"
              >
                <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                导出为 JSON
              </button>
            </div>
          )}
        </div>

        <p className="text-xs text-gray-400 mt-2">
          导出包含：时间、餐次、评分、食物类型等字段
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="text-base font-bold text-gray-700 dark:text-gray-200 mb-4">餐次说明</h2>
        <div className="space-y-3">
          {mealTypes.map((meal) => (
            <div key={meal.key} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
              <span className="text-sm text-gray-600 dark:text-gray-300">{meal.label}</span>
              <span className="text-xs text-gray-400">{meal.time}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center py-4">
        <p className="text-xs text-gray-300">FoodSnap v1.2.0</p>
      </div>
    </div>
  )
}

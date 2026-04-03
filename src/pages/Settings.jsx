import { useState } from 'react'
import { getGoal, setGoal as saveGoal } from '../utils/storage'
import { useTheme } from '../ThemeContext'

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const [goal, setGoal] = useState(getGoal())
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    saveGoal(goal)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const mealTypes = [
    { key: 'breakfast', label: '🌅 早餐', time: '5:00 - 10:00' },
    { key: 'lunch', label: '☀️ 午餐', time: '10:00 - 14:00' },
    { key: 'dinner', label: '🌙 晚餐', time: '17:00 - 21:00' },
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
        <h2 className="text-base font-bold text-gray-700 dark:text-gray-200 mb-4">饮食目标</h2>
        
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">每日记录次数</span>
            <span className="text-sm font-semibold text-primary-500">{goal.dailyRecords} 次</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={goal.dailyRecords}
            onChange={(e) => setGoal({ ...goal, dailyRecords: parseInt(e.target.value) })}
            className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>1</span>
            <span>10</span>
          </div>
        </div>

        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">荤食目标比例</span>
            <span className="text-sm font-semibold text-primary-500">{Math.round(goal.meatRatio * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={goal.meatRatio * 100}
            onChange={(e) => setGoal({ ...goal, meatRatio: parseInt(e.target.value) / 100 })}
            className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>全素</span>
            <span>均衡</span>
            <span>全荤</span>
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
        <p className="text-xs text-gray-300">FoodSnap v1.1.0</p>
      </div>
    </div>
  )
}

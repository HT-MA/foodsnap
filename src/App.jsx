import { useState, useEffect } from 'react'
import FoodCard from './components/FoodCard'
import UploadModal from './components/UploadModal'
import CalendarPage from './pages/Calendar'
import { getRecords, deleteRecord } from './utils/storage'
import { resetMockData } from './utils/mockData'

function getTodaySummary(stats) {
  if (stats.total === 0) return null

  const { meatCount, vegCount, avgScore } = stats
  const total = meatCount + vegCount
  const meatRatio = meatCount / total

  if (meatRatio >= 0.7) {
    return { text: '今天肉类摄入较多 🍖', sub: '建议适当增加蔬菜摄入', color: 'bg-orange-50 border-orange-200 text-orange-700' }
  }
  if (meatRatio <= 0.3) {
    return { text: '今天饮食偏清淡 🌱', sub: '素食为主，非常健康', color: 'bg-green-50 border-green-200 text-green-700' }
  }
  if (avgScore >= 85) {
    return { text: '整体饮食质量很高 👍', sub: '继续保持这个好习惯', color: 'bg-green-50 border-green-200 text-green-700' }
  }
  if (avgScore >= 75) {
    return { text: '饮食搭配比较均衡 ⚖️', sub: '荤素搭配，营养不错', color: 'bg-blue-50 border-blue-200 text-blue-700' }
  }
  return { text: '饮食结构有待改善 💡', sub: '试试多搭配蔬菜和水果', color: 'bg-amber-50 border-amber-200 text-amber-700' }
}

function DeleteConfirmModal({ isOpen, onConfirm, onCancel }) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel() }}
    >
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl z-10 animate-slide-up overflow-hidden">
        <div className="p-6 text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">确认删除</h3>
          <p className="text-sm text-gray-500">是否确认删除该条饮食记录？此操作不可撤销。</p>
        </div>
        <div className="flex border-t border-gray-100">
          <button
            onClick={onCancel}
            className="flex-1 py-3.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <div className="w-px bg-gray-100" />
          <button
            onClick={onConfirm}
            className="flex-1 py-3.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            确认删除
          </button>
        </div>
      </div>
    </div>
  )
}

function HomePage({ records, onResetData, onOpenModal, onEditRecord, onDeleteRequest }) {
  const todayRecords = records.filter((r) => {
    const today = new Date()
    const recordDate = new Date(r.createdAt)
    return (
      recordDate.getFullYear() === today.getFullYear() &&
      recordDate.getMonth() === today.getMonth() &&
      recordDate.getDate() === today.getDate()
    )
  })

  const todayStats = {
    total: todayRecords.length,
    avgScore: todayRecords.length
      ? Math.round(todayRecords.reduce((sum, r) => sum + r.score, 0) / todayRecords.length)
      : 0,
    meatCount: todayRecords.filter((r) => r.type === 'meat').length,
    vegCount: todayRecords.filter((r) => r.type === 'vegetarian').length,
  }

  const summary = getTodaySummary(todayStats)

  const now = new Date()
  const weekDays = ['日', '一', '二', '三', '四', '五', '六']
  const dateDisplay = `${now.getMonth() + 1}月${now.getDate()}日 星期${weekDays[now.getDay()]}`

  const historyRecords = records.filter(
    (r) => !todayRecords.some((t) => t.id === r.id)
  )

  return (
    <>
      <header className="pt-8 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
              🥗 <span className="bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent">FoodSnap</span>
            </h1>
            <p className="text-sm text-gray-400 mt-1">{dateDisplay}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (window.confirm('确定要重置所有数据并生成新的测试数据吗？')) {
                  const mockData = resetMockData()
                  onResetData(mockData)
                }
              }}
              className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-full border border-gray-200 transition-colors"
              title="重置测试数据"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              <span className="text-xs font-medium text-gray-500">重置</span>
            </button>
            <div className="flex items-center gap-1.5 bg-primary-50 px-3.5 py-2 rounded-full border border-primary-100">
              <div className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
              <span className="text-xs font-medium text-primary-600">记录中</span>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <p className="text-2xl font-bold text-primary-500">{todayStats.total}</p>
          <p className="text-[11px] text-gray-400 mt-1 font-medium">今日记录</p>
        </div>
        <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <p className="text-2xl font-bold text-amber-500">{todayStats.avgScore || '-'}</p>
          <p className="text-[11px] text-gray-400 mt-1 font-medium">平均评分</p>
        </div>
        <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <p className="text-2xl font-bold">
            <span className="text-orange-400">{todayStats.meatCount}</span>
            <span className="text-gray-200 mx-1">:</span>
            <span className="text-green-500">{todayStats.vegCount}</span>
          </p>
          <p className="text-[11px] text-gray-400 mt-1 font-medium">荤 : 素</p>
        </div>
      </div>

      {summary && (
        <div className={`rounded-2xl border px-4 py-3 mb-5 flex items-center gap-3 ${summary.color}`}>
          <div className="flex-1">
            <p className="text-sm font-semibold">{summary.text}</p>
            <p className="text-xs opacity-70 mt-0.5">{summary.sub}</p>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 opacity-40 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-gray-700">今日饮食</h2>
        {todayRecords.length > 0 && (
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{todayRecords.length} 条记录</span>
        )}
      </div>

      {todayRecords.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 mx-auto mb-5 rounded-full bg-gradient-to-br from-primary-50 to-emerald-50 flex items-center justify-center border border-primary-100">
            <span className="text-5xl">🍽️</span>
          </div>
          <p className="text-gray-500 text-base font-medium">今天还没记录饮食</p>
          <p className="text-gray-300 text-sm mt-2">点击右下角按钮，开始记录你的第一餐吧</p>
          <button
            onClick={onOpenModal}
            className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 border border-primary-200 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            开始记录
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {todayRecords.map((record) => (
            <FoodCard
              key={record.id}
              record={record}
              onDelete={onDeleteRequest}
              onEdit={onEditRecord}
            />
          ))}
        </div>
      )}

      {historyRecords.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-700">历史记录</h2>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{historyRecords.length} 条</span>
          </div>
          <div className="space-y-4">
            {historyRecords.map((record) => (
              <FoodCard
                key={record.id}
                record={record}
                onDelete={onDeleteRequest}
                onEdit={onEditRecord}
              />
            ))}
          </div>
        </div>
      )}
    </>
  )
}

export default function App() {
  const [records, setRecords] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editRecord, setEditRecord] = useState(null)
  const [deleteTargetId, setDeleteTargetId] = useState(null)
  const [activeTab, setActiveTab] = useState('home')

  useEffect(() => {
    const existing = getRecords()
    if (existing.length === 0) {
      const mockData = resetMockData()
      setRecords(mockData)
    } else {
      setRecords(existing)
    }
  }, [])

  const refreshRecords = () => {
    setRecords(getRecords())
  }

  const handleSaved = () => {
    refreshRecords()
  }

  const handleResetData = (newData) => {
    setRecords(newData || getRecords())
  }

  const handleEditRecord = (record) => {
    setEditRecord(record)
    setModalOpen(true)
  }

  const handleDeleteRequest = (id) => {
    setDeleteTargetId(id)
  }

  const handleDeleteConfirm = () => {
    if (deleteTargetId) {
      deleteRecord(deleteTargetId)
      refreshRecords()
      setDeleteTargetId(null)
    }
  }

  const handleDeleteCancel = () => {
    setDeleteTargetId(null)
  }

  const handleModalClose = () => {
    setModalOpen(false)
    setEditRecord(null)
  }

  const handleOpenModal = () => {
    setEditRecord(null)
    setModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100/80">
      <div className="max-w-lg mx-auto px-4 pb-28">
        <div className="animate-fade-in" key={activeTab}>
          {activeTab === 'home' ? (
            <HomePage
              records={records}
              onResetData={handleResetData}
              onOpenModal={handleOpenModal}
              onEditRecord={handleEditRecord}
              onDeleteRequest={handleDeleteRequest}
            />
          ) : (
            <CalendarPage
              records={records}
              onEditRecord={handleEditRecord}
              onDeleteRequest={handleDeleteRequest}
            />
          )}
        </div>
      </div>

      <button
        onClick={handleOpenModal}
        className="fixed bottom-20 right-8 w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-2xl shadow-lg shadow-primary-300/50 hover:shadow-xl hover:shadow-primary-400/50 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 z-40"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
        </svg>
      </button>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-200/60 z-50">
        <div className="max-w-lg mx-auto flex">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex-1 flex flex-col items-center py-3 transition-colors relative ${
              activeTab === 'home' ? 'text-primary-600' : 'text-gray-400 hover:text-gray-500'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
            <span className="text-[11px] font-medium mt-1">首页</span>
            {activeTab === 'home' && (
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary-500 rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex-1 flex flex-col items-center py-3 transition-colors relative ${
              activeTab === 'calendar' ? 'text-primary-600' : 'text-gray-400 hover:text-gray-500'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
            </svg>
            <span className="text-[11px] font-medium mt-1">日历</span>
            {activeTab === 'calendar' && (
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary-500 rounded-full" />
            )}
          </button>
        </div>
      </nav>

      <UploadModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        onSaved={handleSaved}
        editRecord={editRecord}
      />

      <DeleteConfirmModal
        isOpen={!!deleteTargetId}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  )
}

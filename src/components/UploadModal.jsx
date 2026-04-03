import { useState, useRef, useEffect } from 'react'
import { analyzeFood, analyzeMealType } from '../utils/analyzeFood'
import { saveRecord, updateRecord, generateId } from '../utils/storage'

export default function UploadModal({ isOpen, onClose, onSaved, editRecord }) {
  const [description, setDescription] = useState('')
  const [imagePreview, setImagePreview] = useState(null)
  const [imageBase64, setImageBase64] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [mealType, setMealType] = useState('snack')
  const fileInputRef = useRef(null)

  const isEdit = !!editRecord

  const mealTypes = [
    { key: 'breakfast', label: '🌅 早餐', time: '5:00-10:00' },
    { key: 'lunch', label: '☀️ 午餐', time: '10:00-14:00' },
    { key: 'dinner', label: '🌙 晚餐', time: '17:00-21:00' },
    { key: 'snack', label: '🍪 零食', time: '其他时间' },
  ]

  useEffect(() => {
    if (isOpen && editRecord) {
      setDescription(editRecord.description || '')
      setImagePreview(editRecord.image || null)
      setImageBase64(editRecord.image || null)
      setMealType(editRecord.mealType || 'snack')
      setResult(null)
      setSubmitting(false)
    } else if (isOpen) {
      setDescription('')
      setImagePreview(null)
      setImageBase64(null)
      setMealType(analyzeMealType(''))
      setResult(null)
      setSubmitting(false)
    }
  }, [isOpen, editRecord])

  if (!isOpen) return null

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      setImageBase64(event.target.result)
      setImagePreview(event.target.result)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = () => {
    if (!description.trim()) return

    setSubmitting(true)
    setResult(null)

    setTimeout(() => {
      const analysis = analyzeFood(description)
      const detectedMealType = analyzeMealType(description)

      if (isEdit) {
        updateRecord(editRecord.id, {
          image: imageBase64,
          description: description.trim(),
          type: analysis.type,
          score: analysis.score,
          comment: analysis.comment,
          mealType: mealType,
        })
      } else {
        const record = {
          id: generateId(),
          image: imageBase64,
          description: description.trim(),
          type: analysis.type,
          score: analysis.score,
          comment: analysis.comment,
          mealType: mealType,
          createdAt: new Date().toISOString(),
        }
        saveRecord(record)
      }

      onSaved()
      setResult(analysis)
      setSubmitting(false)
    }, 1200)
  }

  const handleDone = () => {
    setDescription('')
    setImagePreview(null)
    setImageBase64(null)
    setResult(null)
    setSubmitting(false)
    onClose()
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !submitting && !result) {
      handleDone()
    }
  }

  const handleClose = () => {
    if (submitting) return
    handleDone()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={handleOverlayClick}
    >
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />

      <div className="relative bg-white dark:bg-gray-800 w-full sm:max-w-md sm:rounded-2xl rounded-t-3xl shadow-2xl z-10 max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="sticky top-0 bg-white dark:bg-gray-800 rounded-t-3xl z-10 px-6 pt-5 pb-3 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">
              {result
                ? '分析完成'
                : isEdit
                  ? '编辑记录'
                  : '记录饮食'
              }
            </h2>
            {!submitting && (
              <button
                onClick={handleClose}
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-500 dark:text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {!result ? (
          <div className="p-6 space-y-5">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative cursor-pointer rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-600 hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all duration-200 overflow-hidden"
            >
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="预览"
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center">
                    <span className="text-white opacity-0 hover:opacity-100 transition-opacity text-sm font-medium">
                      点击更换图片
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-gray-400 dark:text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-sm">点击上传食物图片</span>
                  <span className="text-xs mt-1 text-gray-300 dark:text-gray-500">支持 JPG、PNG 格式</span>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                餐次
              </label>
              <div className="grid grid-cols-4 gap-2">
                {mealTypes.map((type) => (
                  <button
                    key={type.key}
                    onClick={() => setMealType(type.key)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-medium transition-all ${
                      mealType === type.key
                        ? 'bg-primary-500 text-white shadow-md'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                食物描述
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="例如：番茄炒蛋、红烧牛肉面..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none resize-none text-sm text-gray-700 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-500 transition-all duration-200"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={!description.trim() || submitting}
              className="w-full py-3.5 rounded-xl font-semibold text-white text-sm transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 hover:shadow-lg hover:shadow-primary-200 active:scale-[0.98]"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  AI 正在分析...
                </span>
              ) : (
                isEdit ? '保存修改' : '提交记录'
              )}
            </button>
          </div>
        ) : (
          <div className="p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-primary-100 dark:from-primary-900/50 to-emerald-100 dark:to-emerald-900/50 flex items-center justify-center animate-bounce-once">
                <span className="text-3xl">{isEdit ? '✏️' : '✅'}</span>
              </div>
              <p className="text-gray-800 dark:text-gray-100 font-semibold">
                {isEdit ? '修改成功！' : '记录成功！'}
              </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">食物类型</span>
                <span className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium ${
                  result.type === 'meat'
                    ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                    : 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                }`}>
                  {result.type === 'meat' ? '🥩 肉食' : '🥬 素食'}
                </span>
              </div>

              <div className="h-px bg-gray-200 dark:bg-gray-600" />

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">餐次</span>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  {mealTypes.find(m => m.key === mealType)?.label || '🍪 零食'}
                </span>
              </div>

              <div className="h-px bg-gray-200 dark:bg-gray-600" />

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">健康评分</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        result.score >= 80 ? 'bg-green-400' : result.score >= 60 ? 'bg-yellow-400' : 'bg-red-400'
                      }`}
                      style={{ width: `${result.score}%` }}
                    />
                  </div>
                  <span className={`text-sm font-bold ${
                    result.score >= 80 ? 'text-green-500' : result.score >= 60 ? 'text-yellow-500' : 'text-red-500'
                  }`}>
                    {result.score}分
                  </span>
                </div>
              </div>

              <div className="h-px bg-gray-200 dark:bg-gray-600" />

              <div>
                <span className="text-sm text-gray-500 dark:text-gray-400">AI 评价</span>
                <p className="text-sm text-gray-700 dark:text-gray-200 mt-1.5 bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-600">
                  🤖 {result.comment}
                </p>
              </div>
            </div>

            <button
              onClick={handleDone}
              className="w-full mt-5 py-3.5 rounded-xl font-semibold text-white text-sm bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 hover:shadow-lg hover:shadow-primary-200 active:scale-[0.98] transition-all duration-200"
            >
              完成
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

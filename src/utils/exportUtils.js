import { MealTypeLabels, FoodType } from '../types'

export function exportToCSV(records) {
  const headers = ['时间', '餐次', '食物描述', '食物类型', '评分', '评论', '图片路径']

  const rows = records.map(record => {
    const date = new Date(record.createdAt)
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    const mealType = MealTypeLabels[record.mealTypeOverride || record.mealType] || '零食'
    const description = (record.description || '').replace(/"/g, '""')
    const foodType = record.type === FoodType.MEAT ? '肉食' : record.type === FoodType.VEGETARIAN ? '素食' : '荤素搭配'
    const score = record.score || 0
    const comment = (record.comment || '').replace(/"/g, '""')
    const imagePath = record.image ? '有图片' : ''

    return [
      `"${dateStr}"`,
      `"${mealType}"`,
      `"${description}"`,
      `"${foodType}"`,
      score,
      `"${comment}"`,
      `"${imagePath}"`
    ].join(',')
  })

  const csvContent = [headers.join(','), ...rows].join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, `foodsnap-export-${getDateString()}.csv`)
}

export function exportToJSON(records) {
  const exportData = records.map(record => {
    const date = new Date(record.createdAt)
    return {
      id: record.id,
      createdAt: date.toISOString(),
      date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
      mealType: MealTypeLabels[record.mealTypeOverride || record.mealType] || '零食',
      mealTypeKey: record.mealTypeOverride || record.mealType,
      description: record.description,
      foodType: record.type,
      score: record.score,
      scoreBreakdown: record.scoreBreakdown || [],
      suggestions: record.suggestions || [],
      comment: record.comment,
      hasImage: !!record.image,
    }
  })

  const jsonContent = JSON.stringify(exportData, null, 2)
  const blob = new Blob([jsonContent], { type: 'application/json' })
  downloadBlob(blob, `foodsnap-export-${getDateString()}.json`)
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function getDateString() {
  const now = new Date()
  return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
}

export function getExportStats(records) {
  const now = new Date()
  const thisMonth = records.filter(r => {
    const d = new Date(r.createdAt)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  })

  const thisWeek = records.filter(r => {
    const d = new Date(r.createdAt)
    const weekAgo = new Date(now)
    weekAgo.setDate(now.getDate() - 7)
    return d >= weekAgo
  })

  const avgScore = records.length > 0
    ? Math.round(records.reduce((sum, r) => sum + (r.score || 0), 0) / records.length)
    : 0

  const withImage = records.filter(r => r.image).length

  return {
    total: records.length,
    thisMonth: thisMonth.length,
    thisWeek: thisWeek.length,
    avgScore,
    withImage,
    withImagePercent: records.length > 0 ? Math.round((withImage / records.length) * 100) : 0,
  }
}

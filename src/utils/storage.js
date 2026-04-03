const STORAGE_KEY = 'foodsnap_records'
const THEME_KEY = 'foodsnap_theme'
const GOAL_KEY = 'foodsnap_goal'

export function getRecords() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveRecord(record) {
  const records = getRecords()
  records.unshift(record)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  return records
}

export function deleteRecord(id) {
  const records = getRecords().filter(r => r.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  return records
}

export function updateRecord(id, updates) {
  const records = getRecords().map(r => r.id === id ? { ...r, ...updates } : r)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  return records
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

export function clearAllRecords() {
  localStorage.removeItem(STORAGE_KEY)
}

export function getTheme() {
  return localStorage.getItem(THEME_KEY) || 'light'
}

export function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme)
}

export function getGoal() {
  try {
    const data = localStorage.getItem(GOAL_KEY)
    return data ? JSON.parse(data) : { dailyRecords: 3, meatRatio: 0.5 }
  } catch {
    return { dailyRecords: 3, meatRatio: 0.5 }
  }
}

export function setGoal(goal) {
  localStorage.setItem(GOAL_KEY, JSON.stringify(goal))
}

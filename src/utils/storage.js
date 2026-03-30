const STORAGE_KEY = 'foodsnap_records'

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

export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Shopping', 'Other']

// Icon and chart color for each category (used by the list and the summary chart)
export const CATEGORY_META = {
  Food: { icon: '🍔', color: '#f59e0b' },
  Travel: { icon: '✈️', color: '#0ea5e9' },
  Bills: { icon: '🧾', color: '#ef4444' },
  Shopping: { icon: '🛍️', color: '#8b5cf6' },
  Other: { icon: '📌', color: '#64748b' },
}

export const getCategoryMeta = (category) => CATEGORY_META[category] || CATEGORY_META.Other

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0)

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

// "2026-12-10T00:00:00.000Z" -> "2026-12-10" (value format used by <input type="date">)
export const toInputDate = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : '')

export const todayInput = () => new Date().toISOString().slice(0, 10)

// Client-side validation mirrors the server rules for instant feedback.
// The server still validates everything; this is only for user experience.
export const validateExpense = ({ title, amount, date, note }) => {
  const errors = {}
  if (!title.trim()) errors.title = 'Title is required'
  else if (title.trim().length < 2) errors.title = 'Title must be at least 2 characters'
  else if (title.trim().length > 100) errors.title = 'Title cannot exceed 100 characters'

  if (amount === '' || amount === null) errors.amount = 'Amount is required'
  else if (Number.isNaN(Number(amount)) || Number(amount) <= 0)
    errors.amount = 'Amount must be a number greater than 0'

  if (!date) errors.date = 'Date is required'
  if (note.length > 300) errors.note = 'Note cannot exceed 300 characters'
  return errors
}

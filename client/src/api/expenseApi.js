import axios from 'axios'

// All HTTP calls live here, so components never deal with URLs or axios directly.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
})

// Turns any axios error into a readable message (and a list of field errors if present)
export const getErrorMessage = (err) => {
  if (err.response) {
    const { message, errors } = err.response.data || {}
    if (errors?.length) return errors.join('. ')
    return message || `Request failed (${err.response.status})`
  }
  if (err.code === 'ECONNABORTED') return 'The request timed out. Please try again.'
  return 'Cannot reach the server. Check that the backend is running.'
}

export const fetchExpenses = (params = {}) =>
  api.get('/expenses', { params }).then((res) => res.data.data)

export const fetchSummary = () => api.get('/expenses/summary').then((res) => res.data.data)

export const createExpense = (payload) =>
  api.post('/expenses', payload).then((res) => res.data.data)

export const updateExpense = (id, payload) =>
  api.put(`/expenses/${id}`, payload).then((res) => res.data.data)

export const deleteExpense = (id) => api.delete(`/expenses/${id}`).then((res) => res.data)

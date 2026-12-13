import { useCallback, useEffect, useState } from 'react'
import {
  createExpense,
  deleteExpense,
  fetchExpenses,
  fetchSummary,
  getErrorMessage,
  updateExpense,
} from './api/expenseApi'
import ExpenseForm from './components/ExpenseForm'
import ExpenseList from './components/ExpenseList'
import Filters from './components/Filters'
import StatCards from './components/StatCards'
import Summary from './components/Summary'
import { formatCurrency } from './utils/format'

// Light/dark theme: remembered in localStorage, defaults to the computer's setting
const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem('theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // localStorage can be blocked; fall through to the default
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function App() {
  const [expenses, setExpenses] = useState([])
  const [summary, setSummary] = useState(null)
  const [filters, setFilters] = useState({ category: '', month: '' })
  const [editing, setEditing] = useState(null)
  const [theme, setTheme] = useState(getInitialTheme)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [pageError, setPageError] = useState('')
  const [formError, setFormError] = useState('')

  // Applies the theme to the page (CSS reads the data-theme attribute)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // ignore: the theme just will not be remembered
    }
  }, [theme])

  // Loads the (filtered) list and the overall summary from the API
  const loadData = useCallback(async () => {
    setLoading(true)
    setPageError('')
    try {
      const params = {}
      if (filters.category) params.category = filters.category
      if (filters.month) params.month = filters.month
      const [list, sum] = await Promise.all([fetchExpenses(params), fetchSummary()])
      setExpenses(list)
      setSummary(sum)
    } catch (err) {
      setPageError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Returns true on success so the form knows whether to reset itself
  const handleSubmit = async (payload) => {
    setSubmitting(true)
    setFormError('')
    try {
      if (editing) {
        await updateExpense(editing._id, payload)
        setEditing(null)
      } else {
        await createExpense(payload)
      }
      await loadData()
      return true
    } catch (err) {
      setFormError(getErrorMessage(err))
      return false
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return
    setDeletingId(expense._id)
    setPageError('')
    try {
      await deleteExpense(expense._id)
      if (editing?._id === expense._id) setEditing(null)
      await loadData()
    } catch (err) {
      setPageError(getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  const handleEdit = (expense) => {
    setFormError('')
    setEditing(expense)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const shownTotal = formatCurrency(expenses.reduce((sum, e) => sum + e.amount, 0))

  return (
    <div className="container">
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            ₹
          </span>
          <div>
            <h1>Expense Tracker</h1>
            <p className="muted">Track where your money goes</p>
          </div>
        </div>
        <button
          className="theme-btn"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title="Toggle dark mode"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>

      {pageError && (
        <div className="alert" role="alert">
          {pageError}{' '}
          <button className="btn small-btn" onClick={loadData}>
            Retry
          </button>
        </div>
      )}

      <StatCards summary={summary} />

      <div className="layout">
        <aside>
          <ExpenseForm
            key={editing ? editing._id : 'new'}
            editing={editing}
            onSubmit={handleSubmit}
            onCancel={() => {
              setEditing(null)
              setFormError('')
            }}
            submitting={submitting}
            serverError={formError}
          />
        </aside>

        <div className="content">
          <Summary summary={summary} />

          <main className="card">
            <h2>Expenses</h2>
            <Filters filters={filters} onChange={setFilters} shownTotal={shownTotal} />
            <ExpenseList
              expenses={expenses}
              loading={loading}
              onEdit={handleEdit}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          </main>
        </div>
      </div>
    </div>
  )
}

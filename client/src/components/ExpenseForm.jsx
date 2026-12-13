import { useState } from 'react'
import { CATEGORIES, todayInput, toInputDate, validateExpense } from '../utils/format'

const emptyForm = () => ({
  title: '',
  amount: '',
  category: 'Food',
  date: todayInput(),
  note: '',
})

const formFromExpense = (expense) =>
  expense
    ? {
        title: expense.title,
        amount: String(expense.amount),
        category: expense.category,
        date: toInputDate(expense.date),
        note: expense.note || '',
      }
    : emptyForm()

// Used for both adding (editing = null) and editing an existing expense.
// The parent gives this component a `key` that changes when a different expense
// is being edited, so React remounts it and the initial state below is re-read.
export default function ExpenseForm({ editing, onSubmit, onCancel, submitting, serverError }) {
  const [form, setForm] = useState(() => formFromExpense(editing))
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateExpense(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    const ok = await onSubmit({
      title: form.title.trim(),
      amount: Number(form.amount),
      category: form.category,
      date: form.date,
      note: form.note.trim(),
    })
    if (ok && !editing) setForm(emptyForm())
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>

      <label>
        Title
        <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Lunch" />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>

      <div className="row">
        <label>
          Amount (₹)
          <input
            name="amount"
            type="number"
            step="0.01"
            min="0"
            value={form.amount}
            onChange={handleChange}
            placeholder="0.00"
          />
          {errors.amount && <span className="field-error">{errors.amount}</span>}
        </label>

        <label>
          Category
          <select name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Date
        <input name="date" type="date" value={form.date} onChange={handleChange} />
        {errors.date && <span className="field-error">{errors.date}</span>}
      </label>

      <label>
        Note (optional)
        <textarea name="note" rows="2" value={form.note} onChange={handleChange} />
        {errors.note && <span className="field-error">{errors.note}</span>}
      </label>

      {serverError && (
        <div className="alert" role="alert">
          {serverError}
        </div>
      )}

      <div className="actions">
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? 'Saving…' : editing ? 'Update expense' : 'Add expense'}
        </button>
        {editing && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

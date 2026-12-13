import { formatCurrency, formatDate, getCategoryMeta } from '../utils/format'

export default function ExpenseList({ expenses, loading, onEdit, onDelete, deletingId }) {
  if (loading) return <p className="muted center">Loading expenses…</p>

  if (expenses.length === 0) {
    return <p className="muted center">No expenses found. Add your first one!</p>
  }

  return (
    <ul className="list">
      {expenses.map((exp) => {
        const meta = getCategoryMeta(exp.category)
        return (
          <li key={exp._id} className="item">
            <div
              className="icon"
              style={{ background: `${meta.color}22` }}
              aria-hidden="true"
            >
              {meta.icon}
            </div>
            <div className="item-main">
              <div className="item-title">
                <strong>{exp.title}</strong>
                <span
                  className="badge"
                  style={{ background: `${meta.color}22`, color: meta.color }}
                >
                  {exp.category}
                </span>
              </div>
              <div className="muted small">
                {formatDate(exp.date)}
                {exp.note ? ` · ${exp.note}` : ''}
              </div>
            </div>
            <div className="item-side">
              <span className="amount">{formatCurrency(exp.amount)}</span>
              <div className="actions">
                <button className="btn small-btn" onClick={() => onEdit(exp)}>
                  Edit
                </button>
                <button
                  className="btn small-btn danger"
                  onClick={() => onDelete(exp)}
                  disabled={deletingId === exp._id}
                >
                  {deletingId === exp._id ? '…' : 'Delete'}
                </button>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

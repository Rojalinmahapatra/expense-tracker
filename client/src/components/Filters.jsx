import { CATEGORIES } from '../utils/format'

export default function Filters({ filters, onChange, shownTotal }) {
  const set = (name) => (e) => onChange({ ...filters, [name]: e.target.value })

  return (
    <div className="filters">
      <label>
        Category
        <select value={filters.category} onChange={set('category')}>
          <option value="">All</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Month
        <input type="month" value={filters.month} onChange={set('month')} />
      </label>
      {(filters.category || filters.month) && (
        <button className="btn small-btn" onClick={() => onChange({ category: '', month: '' })}>
          Clear
        </button>
      )}
      <span className="muted shown-total">Shown: {shownTotal}</span>
    </div>
  )
}

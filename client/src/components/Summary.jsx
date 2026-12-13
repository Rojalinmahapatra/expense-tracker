import { formatCurrency, getCategoryMeta } from '../utils/format'

// Donut chart built with a CSS conic-gradient (no chart library needed)
export default function Summary({ summary }) {
  if (!summary) return null

  const { total, byCategory } = summary

  // Each slice runs from the sum of the categories before it to that sum plus its own share
  const percentOf = (amount) => (total ? (amount / total) * 100 : 0)
  const stops = byCategory.map((c, i) => {
    const start = percentOf(byCategory.slice(0, i).reduce((sum, x) => sum + x.total, 0))
    const end = start + percentOf(c.total)
    return `${getCategoryMeta(c.category).color} ${start}% ${end}%`
  })

  return (
    <section className="card">
      <h2>Spending by category</h2>

      {byCategory.length === 0 ? (
        <p className="muted center">No data yet. Add an expense to see the chart.</p>
      ) : (
        <div className="summary">
          <div
            className="donut"
            style={{ background: `conic-gradient(${stops.join(', ')})` }}
            role="img"
            aria-label="Donut chart of spending by category"
          >
            <div className="donut-hole">
              <span className="donut-label">Total</span>
              <strong>{formatCurrency(total)}</strong>
            </div>
          </div>

          <ul className="legend">
            {byCategory.map((c) => {
              const meta = getCategoryMeta(c.category)
              const percent = total ? Math.round((c.total / total) * 100) : 0
              return (
                <li key={c.category}>
                  <span className="dot" style={{ background: meta.color }} />
                  <span className="legend-name">
                    {meta.icon} {c.category}
                  </span>
                  <span className="legend-percent">{percent}%</span>
                  <span className="legend-amount">{formatCurrency(c.total)}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}

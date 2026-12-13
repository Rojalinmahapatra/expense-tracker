import { formatCurrency, getCategoryMeta } from '../utils/format'

// Four headline numbers, all calculated from the /summary API response
export default function StatCards({ summary }) {
  if (!summary) return null

  const count = summary.byCategory.reduce((sum, c) => sum + c.count, 0)
  const average = count ? summary.total / count : 0
  const top = summary.byCategory[0] // API returns categories sorted by total (highest first)

  const cards = [
    { label: 'Total spent', value: formatCurrency(summary.total), icon: '💰', tone: 'indigo' },
    { label: 'Transactions', value: String(count), icon: '🧾', tone: 'sky' },
    { label: 'Average per expense', value: formatCurrency(average), icon: '📊', tone: 'amber' },
    {
      label: 'Top category',
      value: top ? top.category : '—',
      sub: top ? formatCurrency(top.total) : 'No data yet',
      icon: top ? getCategoryMeta(top.category).icon : '🏆',
      tone: 'violet',
    },
  ]

  return (
    <section className="stats" aria-label="Spending overview">
      {cards.map((card) => (
        <div key={card.label} className={`stat stat-${card.tone}`}>
          <div className={`stat-icon tone-${card.tone}`} aria-hidden="true">
            {card.icon}
          </div>
          <div>
            <p className="stat-label">{card.label}</p>
            <p className="stat-value">{card.value}</p>
            {card.sub && <p className="stat-sub">{card.sub}</p>}
          </div>
        </div>
      ))}
    </section>
  )
}

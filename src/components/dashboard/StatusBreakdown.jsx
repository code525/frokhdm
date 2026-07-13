import { Inbox } from 'lucide-react'

// Cycle of accent colors applied to each distinct status, in order of appearance.
// Kept generic since Product/Inquiry/Quotation status enums aren't all identical.
const PALETTE = [
  { dot: 'bg-violet-500',  bar: 'from-violet-500 to-violet-400' },
  { dot: 'bg-sky-500',     bar: 'from-sky-500 to-sky-400' },
  { dot: 'bg-emerald-500', bar: 'from-emerald-500 to-emerald-400' },
  { dot: 'bg-amber-500',   bar: 'from-amber-500 to-amber-400' },
  { dot: 'bg-rose-500',    bar: 'from-rose-500 to-rose-400' },
  { dot: 'bg-indigo-500',  bar: 'from-indigo-500 to-indigo-400' },
  { dot: 'bg-teal-500',    bar: 'from-teal-500 to-teal-400' },
  { dot: 'bg-slate-400',   bar: 'from-slate-400 to-slate-300' },
]

// Human-friendly labels for statuses we know about across entities.
// Anything not in this map falls back to the raw status string.
const LABELS = {
  DRAFT: 'Brouillon',
  SUBMITTED: 'Soumis',
  UNDER_ADMIN_REVIEW: 'En revue',
  APPROVED: 'Approuvé',
  REJECTED: 'Rejeté',
  PUBLISHED: 'Publié',
  AWARDED: 'Attribué',
  CANCELLED: 'Annulé',
  PENDING: 'En attente',
  ACCEPTED: 'Accepté',
  EXPIRED: 'Expiré',
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
  FORWARDED: 'Transféré',
  CLOSED: 'Clôturé',
}

export default function StatusBreakdown({ title, items = [] }) {
  const total = items.reduce((sum, i) => sum + (i.count || 0), 0)
  const max = Math.max(...items.map(i => i.count || 0), 1)

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">{title}</h2>
        <span className="text-xs font-medium text-slate-400">{total} au total</span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <Inbox size={20} className="text-slate-300" />
          <p className="text-sm text-slate-400">Aucune donnée pour le moment</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {items.map((item, index) => {
            const color = PALETTE[index % PALETTE.length]
            const pct = Math.round(((item.count || 0) / max) * 100)
            return (
              <div key={item.status} className="flex items-center gap-3">
                <div className="flex w-32 shrink-0 items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${color.dot}`} />
                  <span className="truncate text-xs font-medium text-slate-600">
                    {LABELS[item.status] || item.status}
                  </span>
                </div>
                <div className="h-2 flex-1 rounded-full bg-slate-100">
                  <div
                    className={`h-2 rounded-full bg-gradient-to-r ${color.bar} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 text-right font-mono text-xs font-semibold text-slate-700">
                  {item.count}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
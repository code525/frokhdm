import { ArrowUpRight } from 'lucide-react'

const TONE = {
  slate:   { bg: 'bg-slate-50',   icon: 'text-slate-500',   ring: 'ring-slate-100' },
  violet:  { bg: 'bg-violet-50',  icon: 'text-violet-600',  ring: 'ring-violet-100' },
  emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', ring: 'ring-emerald-100' },
  amber:   { bg: 'bg-amber-50',   icon: 'text-amber-600',   ring: 'ring-amber-100' },
  sky:     { bg: 'bg-sky-50',     icon: 'text-sky-600',     ring: 'ring-sky-100' },
  rose:    { bg: 'bg-rose-50',    icon: 'text-rose-600',    ring: 'ring-rose-100' },
}

/**
 * Single KPI card used across role dashboards.
 *
 * value        - main number displayed
 * label        - caption under the number
 * icon         - lucide-react icon component
 * tone         - one of TONE keys, controls the icon chip color
 * onClick      - optional, renders the card as a clickable button with an arrow affordance
 */
export default function StatCard({ icon: Icon, label, value, tone = 'slate', onClick }) {
  const t = TONE[tone] || TONE.slate
  const Wrapper = onClick ? 'button' : 'div'

  return (
    <Wrapper
      onClick={onClick}
      className={`group relative flex items-center gap-4 rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-100 transition ${
        onClick ? 'hover:shadow-md hover:ring-slate-200 cursor-pointer' : ''
      }`}
    >
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${t.bg} ${t.icon} ring-1 ${t.ring}`}>
        <Icon size={19} strokeWidth={2} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-2xl font-bold tracking-tight text-slate-900">{value ?? 0}</p>
        <p className="truncate text-xs font-medium text-slate-400">{label}</p>
      </div>
      {onClick && (
        <ArrowUpRight
          size={16}
          className="absolute right-4 top-4 text-slate-300 opacity-0 transition group-hover:opacity-100"
        />
      )}
    </Wrapper>
  )
}
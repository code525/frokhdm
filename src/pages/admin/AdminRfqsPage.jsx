import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { Search, Filter, Eye, Loader2 } from 'lucide-react'

const STATUS_META = {
  DRAFT:              { label: 'Brouillon',  classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED:          { label: 'Soumis',    classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  UNDER_ADMIN_REVIEW: { label: 'En revue',  classes: 'bg-sky-50 text-sky-700 ring-sky-200' },
  APPROVED:           { label: 'Approuvé',  classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:           { label: 'Rejeté',    classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  PUBLISHED:          { label: 'Publié',    classes: 'bg-violet-50 text-violet-700 ring-violet-200' },
  AWARDED:            { label: 'Attribué',  classes: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  CANCELLED:          { label: 'Annulé',    classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
}

const PRIORITY_META = {
  LOW:    'text-slate-400',
  MEDIUM: 'text-amber-500',
  HIGH:   'text-rose-500',
}

export default function AdminRfqsPage() {
  const [rfqs, setRfqs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [status, setStatus]   = useState('')
  const navigate = useNavigate()

  const fetchRfqs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (status) params.append('status', status)
      params.append('size', '20')
      const res = await api.get(`/rfqs/admin?${params}`)
      setRfqs(res.data.data.content)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchRfqs() }, [search, status])

  return (
    <Layout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">Gestion des RFQs</h1>
            <p className="mt-0.5 text-sm text-slate-400">{rfqs.length} résultat(s)</p>
          </div>
        </div>

        {/* Filtres */}
        <div className="flex gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
            />
          </div>
          <div className="relative">
            <Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="rounded-lg border border-slate-200 py-2 pl-9 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 appearance-none bg-white"
            >
              <option value="">Tous les statuts</option>
              <option value="SUBMITTED">Soumis</option>
              <option value="APPROVED">Approuvé</option>
              <option value="REJECTED">Rejeté</option>
              <option value="PUBLISHED">Publié</option>
              <option value="AWARDED">Attribué</option>
            </select>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 size={20} className="animate-spin" />
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Référence</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Titre</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Buyer</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Statut</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Priorité</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Date</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rfqs.map(rfq => {
                  const meta = STATUS_META[rfq.status] || STATUS_META.DRAFT
                  return (
                    <tr key={rfq.id} className="group hover:bg-slate-50/60 transition">
                      <td className="px-5 py-4 font-mono text-xs text-slate-400">{rfq.referenceNumber}</td>
                      <td className="px-5 py-4 font-medium text-slate-800">{rfq.title}</td>
                      <td className="px-5 py-4 text-slate-500">{rfq.buyerCompanyName}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.classes}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-semibold ${PRIORITY_META[rfq.priority] || 'text-slate-400'}`}>
                          {rfq.priority}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-400 text-xs">
                        {new Date(rfq.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => navigate(`/admin/rfqs/${rfq.id}`)}
                          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                        >
                          <Eye size={13} />
                          Voir
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {rfqs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center text-sm text-slate-400">
                      Aucun RFQ trouvé
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  )
}
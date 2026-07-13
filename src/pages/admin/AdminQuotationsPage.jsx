import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { Search, Filter, Eye, Loader2 } from 'lucide-react'

const STATUS_META = {
  DRAFT:     { label: 'Brouillon', classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED: { label: 'Soumise',   classes: 'bg-blue-50 text-blue-700 ring-blue-200' },
  ACCEPTED:  { label: 'Acceptée',  classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:  { label: 'Rejetée',   classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  WITHDRAWN: { label: 'Retirée',   classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
}

export default function AdminQuotationsPage() {
  const [quotations, setQuotations] = useState([])
  const [loading, setLoading]       = useState(true)
  const [search, setSearch]         = useState('')
  const [status, setStatus]         = useState('')
  const navigate = useNavigate()

  const fetchQuotations = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (status) params.append('status', status)
      params.append('size', '20')
      const res = await api.get(`/quotations/admin?${params}`)
      setQuotations(res.data.data.content)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchQuotations() }, [search, status])

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">Gestion des Quotations</h1>
          <p className="mt-0.5 text-sm text-slate-400">{quotations.length} résultat(s)</p>
        </div>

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
              <option value="SUBMITTED">Soumises</option>
              <option value="ACCEPTED">Acceptées</option>
              <option value="REJECTED">Rejetées</option>
              <option value="WITHDRAWN">Retirées</option>
            </select>
          </div>
        </div>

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
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Fournisseur</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Parent</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Prix</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Livraison</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Statut</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Date</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {quotations.map(q => {
                  const meta = STATUS_META[q.status] || STATUS_META.SUBMITTED
                  return (
                    <tr key={q.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-5 py-4 font-mono text-xs text-slate-400">{q.referenceNumber}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-blue-600 text-xs font-bold">
                            {q.supplierCompanyName?.[0] || 'S'}
                          </div>
                          <span className="font-medium text-slate-800">{q.supplierCompanyName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div>
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                            q.parentType === 'RFQ'
                              ? 'bg-violet-50 text-violet-700 ring-violet-200'
                              : 'bg-blue-50 text-blue-700 ring-blue-200'
                          }`}>
                            {q.parentType}
                          </span>
                          <p className="text-xs text-slate-400 mt-0.5 font-mono">{q.parentReferenceNumber}</p>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-800">{q.price} {q.currency}</td>
                      <td className="px-5 py-4 text-slate-500">{q.deliveryTimeDays ? `${q.deliveryTimeDays}j` : '—'}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.classes}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-400">
                        {new Date(q.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => {
                            if (q.parentType === 'RFQ') navigate(`/admin/rfqs/${q.parentId}`)
                            else navigate(`/admin/inquiries/${q.parentId}`)
                          }}
                          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                        >
                          <Eye size={13} />
                          Voir
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {quotations.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-16 text-center text-sm text-slate-400">
                      Aucune quotation trouvée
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
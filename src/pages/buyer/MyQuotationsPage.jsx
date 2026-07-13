import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { Loader2, Filter, Eye } from 'lucide-react'

const STATUS_META = {
  DRAFT:     { label: 'Brouillon', classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED: { label: 'Reçue',     classes: 'bg-blue-50 text-blue-700 ring-blue-200' },
  ACCEPTED:  { label: 'Acceptée',  classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:  { label: 'Rejetée',   classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  WITHDRAWN: { label: 'Retirée',   classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
}

export default function BuyerQuotationsPage() {
  const [quotations, setQuotations] = useState([])
  const [loading, setLoading]       = useState(true)
  const [status, setStatus]         = useState('')
  const navigate = useNavigate()

  const fetchQuotations = async () => {
    setLoading(true)
    try {
      // Récupère toutes les quotations liées aux RFQs du buyer
      const [rfqRes, inqRes] = await Promise.all([
        api.get('/rfqs/my?size=50'),
        api.get('/inquiries/my?size=50')
      ])

      const rfqIds = rfqRes.data.data.content.map(r => r.id)
      const inqIds = inqRes.data.data.content.map(i => i.id)

      const rfqQuotations = await Promise.all(
        rfqIds.map(id => api.get(`/quotations/by-rfq/${id}?size=50`).catch(() => null))
      )
      const inqQuotations = await Promise.all(
        inqIds.map(id => api.get(`/quotations/by-inquiry/${id}?size=50`).catch(() => null))
      )

      const all = [
        ...rfqQuotations.flatMap(r => r?.data?.data?.content || []),
        ...inqQuotations.flatMap(r => r?.data?.data?.content || []),
      ]

      const filtered = status ? all.filter(q => q.status === status) : all
      setQuotations(filtered)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchQuotations() }, [status])

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">Mes Quotations</h1>
          <p className="mt-0.5 text-sm text-slate-400">Offres reçues de vos fournisseurs</p>
        </div>

        <div className="relative w-48">
          <Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 appearance-none bg-white"
          >
            <option value="">Tous les statuts</option>
            <option value="SUBMITTED">Reçues</option>
            <option value="ACCEPTED">Acceptées</option>
            <option value="REJECTED">Rejetées</option>
            <option value="WITHDRAWN">Retirées</option>
          </select>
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
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Prix</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Livraison</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Type</th>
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
                            {q.supplier?.companyName?.[0] || 'S'}
                            </div>
                            <span className="font-medium text-slate-800">{q.supplier?.companyName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-800">{q.price} {q.currency}</td>
                      <td className="px-5 py-4 text-slate-500">{q.deliveryTimeDays ? `${q.deliveryTimeDays}j` : '—'}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center rounded-full bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-500 ring-1 ring-inset ring-slate-200">
                            {q.parentType === 'RFQ' ? 'RFQ' : 'Inquiry'}
                        </span>
                        </td>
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
                            if (q.parentType === 'RFQ') navigate(`/buyer/rfqs/${q.parentId}`)
                            else navigate(`/buyer/inquiries/${q.parentId}`)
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
                      Aucune offre reçue pour le moment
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
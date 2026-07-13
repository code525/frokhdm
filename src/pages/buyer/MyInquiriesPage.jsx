import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { Search, Eye, Loader2, Filter, FileQuestion, ClipboardList } from 'lucide-react'

const STATUS_META = {
  DRAFT:                  { label: 'Brouillon', dot: 'bg-slate-400',  classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED:              { label: 'Soumis',    dot: 'bg-amber-500',  classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  APPROVED:               { label: 'Approuvé',  dot: 'bg-emerald-500',classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:               { label: 'Rejeté',    dot: 'bg-rose-500',   classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  FORWARDED_TO_SUPPLIERS: { label: 'Transmis',  dot: 'bg-violet-500', classes: 'bg-violet-50 text-violet-700 ring-violet-200' },
  AWARDED:                { label: 'Attribué',  dot: 'bg-indigo-500', classes: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  CANCELLED:              { label: 'Annulé',    dot: 'bg-slate-300',  classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
}

export default function MyInquiriesPage() {
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [status, setStatus]       = useState('')
  const navigate = useNavigate()

  const fetchInquiries = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (status) params.append('status', status)
      params.append('size', '20')
      const res = await api.get(`/inquiries/my?${params}`)
      setInquiries(res.data.data.content)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchInquiries() }, [search, status])

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-[#0B1E39]/5 text-[#0B1E39] flex items-center justify-center shrink-0">
            <ClipboardList size={18} />
          </span>
          <div>
            <h1
              className="text-xl font-semibold tracking-tight text-slate-900"
              style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
            >
              Mes Inquiries
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              <span className="font-medium text-[#0B1E39]">{inquiries.length}</span> résultat(s)
            </p>
          </div>
        </div>

        {/* Filtres */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 sm:max-w-sm">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher une inquiry..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
            />
          </div>
          <div className="relative sm:w-56">
            <Filter size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition appearance-none"
            >
              <option value="">Tous les statuts</option>
              <option value="DRAFT">Brouillon</option>
              <option value="SUBMITTED">Soumis</option>
              <option value="APPROVED">Approuvé</option>
              <option value="REJECTED">Rejeté</option>
              <option value="FORWARDED_TO_SUPPLIERS">Transmis</option>
              <option value="AWARDED">Attribué</option>
            </select>
          </div>
        </div>

        {/* Tableau */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-400">
            <Loader2 size={20} className="animate-spin text-[#0B1E39]" />
            <p className="text-sm">Chargement des inquiries...</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Référence</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Titre</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Produit</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Statut</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Date</th>
                    <th className="px-5 py-3.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {inquiries.map(inq => {
                    const meta = STATUS_META[inq.status] || STATUS_META.DRAFT
                    return (
                      <tr key={inq.id} className="hover:bg-slate-50/60 transition">
                        <td className="px-5 py-4 font-mono text-xs text-slate-400">{inq.referenceNumber}</td>
                        <td className="px-5 py-4 font-medium text-slate-800">{inq.title}</td>
                        <td className="px-5 py-4 text-slate-500">{inq.productName}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.classes}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-400">
                          {new Date(inq.createdAt).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => navigate(`/buyer/inquiries/${inq.id}`)}
                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-[#0B1E39]/5 hover:text-[#0B1E39] transition"
                          >
                            <Eye size={13} />
                            Voir
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                  {inquiries.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-20">
                        <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                          <FileQuestion size={26} strokeWidth={1.6} />
                          <p className="text-sm">Aucune inquiry — parcourez le catalogue pour créer une demande</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
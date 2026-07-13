import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { Loader2, Eye, Package, MapPin, Search } from 'lucide-react'

export default function SupplierInquiriesPage() {
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const navigate = useNavigate()

  const fetchInquiries = async () => {
    setLoading(true)
    try {
      const res = await api.get('/inquiries/forwarded-to-me?size=20')
      setInquiries(res.data.data.content)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchInquiries() }, [])

  const filtered = inquiries.filter(i =>
    !search ||
    i.title?.toLowerCase().includes(search.toLowerCase()) ||
    i.productName?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">Inquiries reçues</h1>
          <p className="mt-0.5 text-sm text-slate-400">Demandes transmises par l'administrateur</p>
        </div>

        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 size={20} className="animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map(inq => (
              <div
                key={inq.id}
                onClick={() => navigate(`/supplier/inquiries/${inq.id}`)}
                className="cursor-pointer rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 transition hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-800 leading-tight">{inq.title}</h3>
                  <span className="shrink-0 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700 ring-1 ring-inset ring-violet-200">
                    Transmis
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Package size={12} />
                    <span>{inq.productName}</span>
                  </div>
                  {inq.destinationCountry && (
                    <div className="flex items-center gap-1.5">
                      <MapPin size={12} />
                      <span>{inq.destinationCountry}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-400">{inq.referenceNumber}</span>
                  <span className="text-xs text-slate-400">
                    {new Date(inq.createdAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="col-span-3 py-16 text-center text-sm text-slate-400">
                Aucune inquiry reçue pour le moment
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  )
}
// PublishedRfqsPage.jsx - Enhanced with Professional SaaS Styling

import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { Search, AlertCircle, Loader2, MapPin, Package, TrendingUp, CheckCircle2 } from 'lucide-react'

const RfqCard = ({ rfq, onClick }) => (
  <button
    onClick={onClick}
    className="group relative w-full rounded-2xl bg-gradient-to-br from-white to-slate-50 p-6 shadow-sm ring-1 ring-slate-200 transition-all duration-300 hover:shadow-xl hover:-translate-y-2 hover:ring-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 text-left overflow-hidden"
    aria-label={`View RFQ: ${rfq.title}`}
  >
    {/* Background accent */}
    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/0 via-violet-500/0 to-violet-500/0 group-hover:from-violet-500/5 group-hover:via-violet-500/5 group-hover:to-blue-500/5 transition-all duration-300" />
    
    <div className="relative z-10 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 font-bold text-lg text-slate-900 group-hover:text-violet-700 transition-colors">
          {rfq.title}
        </h3>
        <span className="mt-1 shrink-0 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-50 to-blue-50 px-3 py-1 text-xs font-semibold text-violet-700 ring-1 ring-violet-200/60">
          <CheckCircle2 size={12} />
          Publié
        </span>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5 text-sm">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-amber-50 to-orange-50 ring-1 ring-amber-200/50">
            <Package size={15} className="text-amber-600" />
          </div>
          <span className="font-semibold text-slate-800">{rfq.productName}</span>
          {rfq.productCategory && (
            <>
              <span className="text-slate-300">·</span>
              <span className="text-slate-500">{rfq.productCategory}</span>
            </>
          )}
        </div>

        {rfq.form?.destinationCountry && (
          <div className="flex items-center gap-2.5 text-sm">
            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 ring-1 ring-emerald-200/50">
              <MapPin size={15} className="text-emerald-600" />
            </div>
            <span className="text-slate-700">
              <span className="font-medium">{rfq.form.destinationCountry}</span>
              {rfq.form.destinationCity && (
                <>
                  <span className="text-slate-400 mx-1.5">—</span>
                  <span className="text-slate-600">{rfq.form.destinationCity}</span>
                </>
              )}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
        <code className="text-xs font-mono font-medium text-violet-600 bg-violet-50/60 px-2.5 py-1 rounded-md ring-1 ring-violet-200/50">
          {rfq.referenceNumber}
        </code>
        <time className="text-xs font-medium text-slate-500">
          {new Date(rfq.createdAt).toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          })}
        </time>
      </div>
    </div>
  </button>
)

export default function PublishedRfqsPage() {
  const [rfqs, setRfqs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const fetchRfqs = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await api.get('/rfqs/published?size=20')
      setRfqs(res.data?.data?.content || [])
    } catch (err) {
      console.error('Failed to fetch RFQs:', err)
      setError('Impossible de charger les demandes. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRfqs()
  }, [fetchRfqs])

  const filtered = rfqs.filter(rfq =>
    !search ||
    rfq.title?.toLowerCase().includes(search.toLowerCase()) ||
    rfq.productName?.toLowerCase().includes(search.toLowerCase()) ||
    rfq.referenceNumber?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Layout>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 ring-1 ring-violet-200/50">
              <TrendingUp size={20} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Demandes de Cotation
            </h1>
          </div>
          <p className="text-base text-slate-600 max-w-2xl">
            Découvrez les opportunités commerciales disponibles et soumettez vos meilleures offres
          </p>
        </div>

        {/* Search & Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-gradient-to-r from-slate-50 to-blue-50 p-4 rounded-2xl ring-1 ring-slate-200">
          <div className="relative flex-1 w-full">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Rechercher par titre, produit ou N°..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 shadow-sm"
              aria-label="Rechercher les RFQs"
            />
          </div>
          <button
            onClick={fetchRfqs}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700 text-white text-sm font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : '↻'}
            Actualiser
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="rounded-xl bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 p-5 flex gap-4 shadow-sm">
            <AlertCircle size={20} className="text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-900">{error}</p>
              <button
                onClick={fetchRfqs}
                className="mt-3 text-sm text-red-700 hover:text-red-900 font-semibold underline underline-offset-2"
              >
                Réessayer
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-32">
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-12 h-12">
                <Loader2 size={32} className="animate-spin text-violet-600" />
              </div>
              <p className="text-sm font-medium text-slate-600">Chargement des demandes...</p>
            </div>
          </div>
        )}

        {/* Content */}
        {!loading && (
          <>
            {filtered.length === 0 ? (
              <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-16 text-center">
                <div className="flex justify-center mb-4">
                  <div className="flex items-center justify-center w-14 h-14 rounded-full bg-slate-200">
                    <Package size={24} className="text-slate-400" />
                  </div>
                </div>
                <div className="text-sm text-slate-700 space-y-2">
                  <p className="font-semibold text-base">
                    {search ? 'Aucun résultat trouvé' : 'Aucune demande disponible'}
                  </p>
                  {search && (
                    <p className="text-slate-500">
                      Essayez de modifier vos critères de recherche
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {filtered.map(rfq => (
                    <RfqCard
                      key={rfq.id}
                      rfq={rfq}
                      onClick={() => navigate(`/supplier/rfqs/${rfq.id}`)}
                    />
                  ))}
                </div>

                {/* Results Count */}
                <div className="flex justify-center pt-4">
                  <p className="text-sm font-medium text-slate-600 bg-gradient-to-r from-violet-50 to-blue-50 px-4 py-2 rounded-full ring-1 ring-violet-200/50">
                    {filtered.length} demande{filtered.length > 1 ? 's' : ''} trouvée{filtered.length > 1 ? 's' : ''}
                  </p>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </Layout>
  )
}
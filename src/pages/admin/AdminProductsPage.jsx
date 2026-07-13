import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  Search, X, Eye, Trash2, Loader2, Package, Boxes, FileQuestion,
  ChevronLeft, ChevronRight, AlertCircle
} from 'lucide-react'

const STATUS_META = {
  PENDING_VALIDATION: { label: 'En attente', dot: 'bg-amber-500',   classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  APPROVED:           { label: 'Approuvé',   dot: 'bg-emerald-500', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:           { label: 'Rejeté',     dot: 'bg-rose-500',    classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
}

const STATUS_TABS = [
  { value: '',                  label: 'Tous' },
  { value: 'PENDING_VALIDATION', label: 'En attente' },
  { value: 'APPROVED',          label: 'Approuvé' },
  { value: 'REJECTED',          label: 'Rejeté' },
]

const PAGE_SIZE = 7

export default function AdminProductsPage() {
  const [products, setProducts]       = useState([])
  const [totalPages, setTotalPages]   = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [status, setStatus]           = useState('')
  const [page, setPage]               = useState(0)
  const navigate = useNavigate()

  const [deleteTarget, setDeleteTarget] = useState(null) // { id, name }
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (status) params.append('status', status)
      params.append('page', page)
      params.append('size', PAGE_SIZE)
      const res = await api.get(`/products?${params}`)
      const data = res.data.data
      setProducts(data.content)
      setTotalPages(data.totalPages ?? 0)
      setTotalElements(data.totalElements ?? data.content.length)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProducts() }, [search, status, page])
  useEffect(() => { setPage(0) }, [search, status])

  const clearSearch = () => setSearch('')

  const goToPage = (p) => {
    if (p < 0 || p >= totalPages) return
    setPage(p)
  }

  const confirmDelete = async () => {
    setDeleteSubmitting(true)
    setDeleteError(null)
    try {
      await api.delete(`/products/${deleteTarget.id}`)
      setDeleteTarget(null)
      fetchProducts()
    } catch (e) {
      setDeleteError(e.response?.data?.message || 'Erreur lors de la suppression')
    } finally {
      setDeleteSubmitting(false)
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-[#0B1E39]/5 text-[#0B1E39] flex items-center justify-center shrink-0">
            <Boxes size={18} />
          </span>
          <div>
            <h1
              className="text-xl font-semibold tracking-tight text-slate-900"
              style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
            >
              Gestion des Produits
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              <span className="font-medium text-[#0B1E39]">{totalElements}</span> résultat(s)
            </p>
          </div>
        </div>

        {/* Recherche */}
        <div className="relative sm:max-w-sm">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
          />
          {search && (
            <button
              onClick={clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              aria-label="Effacer la recherche"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Filtres statut — pills */}
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map(tab => {
            const active = status === tab.value
            const meta = STATUS_META[tab.value]
            return (
              <button
                key={tab.value || 'all'}
                onClick={() => setStatus(tab.value)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#0B1E39] text-white'
                    : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'
                }`}
              >
                {meta && <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-white' : meta.dot}`} />}
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Tableau */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-400">
            <Loader2 size={20} className="animate-spin text-[#0B1E39]" />
            <p className="text-sm">Chargement des produits...</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Produit</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Catégorie</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Fournisseur</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Statut</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Date</th>
                    <th className="px-5 py-3.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {products.map(product => {
                    const meta = STATUS_META[product.status] || STATUS_META.PENDING_VALIDATION
                    return (
                      <tr key={product.id} className="hover:bg-slate-50/60 transition">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[#0B1E39]/5 flex items-center justify-center">
                              {product.imageUrl ? (
                                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                              ) : (
                                <Package size={16} className="text-[#0B1E39]/30" />
                              )}
                            </div>
                            <span className="font-medium text-slate-800">{product.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-slate-500">{product.category || '—'}</td>
                        <td className="px-5 py-4 text-slate-500">{product.supplierCompanyName || product.supplierEmail || '—'}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.classes}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-400">
                          {new Date(product.createdAt).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => navigate(`/admin/products/${product.id}`)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-[#0B1E39]/5 hover:text-[#0B1E39] transition"
                              title="Voir"
                            >
                              <Eye size={13} />
                            </button>
                            <button
                              onClick={() => { setDeleteTarget(product); setDeleteError(null) }}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                              title="Supprimer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-20">
                        <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                          <FileQuestion size={26} strokeWidth={1.6} />
                          <p className="text-sm">Aucun produit trouvé</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
                <p className="text-xs text-slate-400">
                  Page <span className="font-medium text-slate-600">{page + 1}</span> sur {totalPages}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => goToPage(page - 1)}
                    disabled={page === 0}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0B1E39] disabled:opacity-30 disabled:hover:bg-transparent transition"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i)
                    .filter(i => i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 1)
                    .reduce((acc, i, idx, arr) => {
                      if (idx > 0 && i - arr[idx - 1] > 1) acc.push('ellipsis-' + i)
                      acc.push(i)
                      return acc
                    }, [])
                    .map((item) =>
                      typeof item === 'string' ? (
                        <span key={item} className="px-1.5 text-slate-300 text-sm">…</span>
                      ) : (
                        <button
                          key={item}
                          onClick={() => goToPage(item)}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium transition ${
                            item === page
                              ? 'bg-[#0B1E39] text-white'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {item + 1}
                        </button>
                      )
                    )}
                  <button
                    onClick={() => goToPage(page + 1)}
                    disabled={page >= totalPages - 1}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0B1E39] disabled:opacity-30 disabled:hover:bg-transparent transition"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal suppression */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100">
            <div className="flex items-center gap-3 mb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600 shrink-0">
                <Trash2 size={17} />
              </span>
              <h2 className="text-base font-semibold text-slate-900">Supprimer le produit ?</h2>
            </div>

            <p className="text-sm text-slate-500 mb-4">
              Cette action est irréversible. "{deleteTarget.name}" sera définitivement supprimé du catalogue.
            </p>

            {deleteError && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100 mb-4">
                <AlertCircle size={15} />
                {deleteError}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteSubmitting}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50 transition"
              >
                {deleteSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                {deleteSubmitting ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
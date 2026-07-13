import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { resolveImageUrl } from '../../utils/resolveImageUrl'
import {
  Plus,
  Loader2,
  AlertCircle,
  Search,
  RotateCw,
  Package,
  Camera,
  Eye,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react'

const PAGE_SIZE = 6

// Correspond à l'enum backend ProductStatus
const STATUS_META = {
  PENDING_VALIDATION: { label: 'En attente',  classes: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  APPROVED:           { label: 'Approuvé',    classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
  REJECTED:           { label: 'Rejeté',      classes: 'bg-rose-50 text-rose-700 ring-rose-200', dot: 'bg-rose-500' },
  SUSPENDED:          { label: 'Suspendu',    classes: 'bg-slate-100 text-slate-600 ring-slate-200', dot: 'bg-slate-400' },
}

const STATUS_FILTERS = [
  { value: 'ALL', label: 'Tous' },
  { value: 'PENDING_VALIDATION', label: 'En attente' },
  { value: 'APPROVED', label: 'Approuvé' },
  { value: 'REJECTED', label: 'Rejeté' },
  { value: 'SUSPENDED', label: 'Suspendu' },
]

const EMPTY_FORM = { name: '', category: '', description: '', specifications: '' }

function StatusPill({ status }) {
  const meta = STATUS_META[status] || STATUS_META.PENDING_VALIDATION
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.classes}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  )
}

function ProductRow({ product, onImageUpload, onView, onEdit, onDelete, uploading }) {
  const inputRef = useRef(null)
  const src = resolveImageUrl(product.imageUrl)
  console.log('imageUrl pour', product.name, '=', product.imageUrl)

  return (
    <tr className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition">
      {/* Image */}
      <td className="py-3.5 pl-6 pr-3">
        <div className="group/thumb relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-50 ring-1 ring-slate-100">
          {src ? (
            <img
              src={src}
              alt={product.name}
              className="h-full w-full object-contain p-1"
              onError={e => { e.currentTarget.style.display = 'none' }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-300">
              <Package size={16} strokeWidth={1.5} />
            </div>
          )}

          {uploading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70">
              <Loader2 size={14} className="animate-spin text-slate-500" />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              title="Changer l'image"
              className="absolute inset-0 flex items-center justify-center bg-slate-900/0 text-white opacity-0 transition group-hover/thumb:bg-slate-900/50 group-hover/thumb:opacity-100"
            >
              <Camera size={14} />
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => {
              if (e.target.files[0]) onImageUpload(product.id, e.target.files[0])
              e.target.value = ''
            }}
          />
        </div>
      </td>

      {/* Name */}
      <td className="py-3.5 pr-3">
        <button onClick={() => onView(product)} className="text-left">
          <p className="text-sm font-semibold text-slate-800 hover:text-slate-950 transition">{product.name}</p>
        </button>
      </td>

      {/* Category */}
      <td className="hidden py-3.5 pr-3 md:table-cell">
        <p className="max-w-xs truncate text-xs text-slate-500">{product.category || '—'}</p>
      </td>

      {/* Status */}
      <td className="py-3.5 pr-3">
        <StatusPill status={product.status} />
      </td>

      {/* Date */}
      <td className="hidden py-3.5 pr-3 sm:table-cell">
        <p className="text-xs font-medium text-slate-500">
          {product.createdAt ? new Date(product.createdAt).toLocaleDateString('fr-FR') : '—'}
        </p>
      </td>

      {/* Actions */}
      <td className="py-3.5 pl-3 pr-6">
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={() => onView(product)}
            title="Voir les détails"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={() => onEdit(product)}
            title="Modifier"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-amber-500 transition hover:bg-amber-50"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => onDelete(product)}
            title="Supprimer"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </td>
    </tr>
  )
}

function RowSkeleton() {
  return (
    <tr className="animate-pulse border-b border-slate-100 last:border-0">
      <td className="py-3.5 pl-6 pr-3"><div className="h-12 w-12 rounded-lg bg-slate-100" /></td>
      <td className="py-3.5 pr-3"><div className="h-4 w-32 rounded bg-slate-100" /></td>
      <td className="hidden py-3.5 pr-3 md:table-cell"><div className="h-4 w-40 rounded bg-slate-100" /></td>
      <td className="py-3.5 pr-3"><div className="h-5 w-20 rounded-full bg-slate-100" /></td>
      <td className="hidden py-3.5 pr-3 sm:table-cell"><div className="h-4 w-16 rounded bg-slate-100" /></td>
      <td className="py-3.5 pl-3 pr-6"><div className="ml-auto h-8 w-24 rounded bg-slate-100" /></td>
    </tr>
  )
}

export default function MyProductsPage() {
  const navigate = useNavigate()
  const [products, setProducts]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showForm, setShowForm]     = useState(false)
  const [editingId, setEditingId]   = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError]           = useState(null)
  const [search, setSearch]         = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [page, setPage]             = useState(1)
  const [uploadingId, setUploadingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const fetchProducts = useCallback(async ({ silent = false } = {}) => {
    silent ? setRefreshing(true) : setLoading(true)
    setError(null)
    try {
      const res = await api.get('/products/my?size=200')
      setProducts(res.data.data.content)
    } catch (e) {
      setError(e.response?.data?.message || 'Impossible de charger vos produits')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { fetchProducts() }, [fetchProducts])
  useEffect(() => { setPage(1) }, [search, statusFilter])

  const openCreateForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setShowForm(true)
  }

  const openEditForm = (product) => {
    setEditingId(product.id)
    setForm({
      name: product.name || '',
      category: product.category || '',
      description: product.description || '',
      specifications: product.specifications || '',
    })
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form)
      } else {
        await api.post('/products', form)
      }
      closeForm()
      fetchProducts()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur lors de l\'enregistrement')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (product) => {
    setDeletingId(product.id)
    setError(null)
    try {
      await api.delete(`/products/${product.id}`)
      setConfirmDelete(null)
      fetchProducts({ silent: true })
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur lors de la suppression')
    } finally {
      setDeletingId(null)
    }
  }

  const handleImageUpload = async (productId, file) => {
    const previewUrl = URL.createObjectURL(file)
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, imageUrl: previewUrl } : p))
    setUploadingId(productId)

    const formData = new FormData()
    formData.append('file', file)
    try {
      await api.post(`/products/${productId}/image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      await fetchProducts({ silent: true })
    } catch (e) {
      setError(e.response?.data?.message || "Erreur lors de l'envoi de l'image")
      fetchProducts({ silent: true })
    } finally {
      setUploadingId(null)
    }
  }

  const filtered = useMemo(() => products.filter(p => {
    const matchesSearch = !search ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter
    return matchesSearch && matchesStatus
  }), [products, search, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const goToDetail = (product) => navigate(`/supplier/products/${product.id}`)

  // Compte des produits par statut (pour badges de filtre)
  const statusCounts = useMemo(() => {
    const counts = { ALL: products.length }
    for (const key of Object.keys(STATUS_META)) {
      counts[key] = products.filter(p => p.status === key).length
    }
    return counts
  }, [products])

  return (
    <Layout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">Mes Produits</h1>
            <p className="mt-0.5 text-sm text-slate-400">
              {loading ? 'Chargement...' : `${filtered.length} produit${filtered.length > 1 ? 's' : ''}`}
            </p>
          </div>
          <button
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
          >
            <Plus size={15} />
            Nouveau produit
          </button>
        </div>

        {/* Search & refresh */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher par nom ou catégorie..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
            />
          </div>
          <button
            onClick={() => fetchProducts({ silent: true })}
            disabled={refreshing || loading}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Actualiser
          </button>
        </div>

        {/* Filtre par statut */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Filter size={13} />
            Statut :
          </span>
          {STATUS_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition ${
                statusFilter === f.value
                  ? 'bg-slate-900 text-white ring-slate-900'
                  : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {f.label}
              <span className={`rounded-full px-1.5 text-[10px] ${
                statusFilter === f.value ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {statusCounts[f.value] ?? 0}
              </span>
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} className="shrink-0" />
            {error}
            <button onClick={() => setError(null)} className="ml-auto text-rose-400 hover:text-rose-600">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="py-3 pl-6 pr-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Image</th>
                  <th className="py-3 pr-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Produit</th>
                  <th className="hidden py-3 pr-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 md:table-cell">Catégorie</th>
                  <th className="py-3 pr-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
                  <th className="hidden py-3 pr-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 sm:table-cell">Créé le</th>
                  <th className="py-3 pl-3 pr-6 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} />)
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center">
                      <Package size={22} className="mx-auto mb-3 text-slate-300" />
                      <p className="text-sm font-medium text-slate-600">
                        {search || statusFilter !== 'ALL' ? 'Aucun produit ne correspond à votre recherche' : 'Aucun produit pour le moment'}
                      </p>
                      {!search && statusFilter === 'ALL' && (
                        <p className="mt-1 text-sm text-slate-400">Ajoutez votre premier produit pour commencer</p>
                      )}
                    </td>
                  </tr>
                ) : (
                  paginated.map(product => (
                    <ProductRow
                      key={product.id}
                      product={product}
                      onImageUpload={handleImageUpload}
                      onView={goToDetail}
                      onEdit={openEditForm}
                      onDelete={setConfirmDelete}
                      uploading={uploadingId === product.id}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
              <p className="text-xs text-slate-400">
                {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} sur {filtered.length}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  <ChevronLeft size={15} />
                </button>

                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-medium transition ${
                      currentPage === i + 1
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal création / édition */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                {editingId ? 'Modifier le produit' : 'Nouveau produit'}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Nom *</label>
                <input
                  required
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                  placeholder="Acier inoxydable 304"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Catégorie</label>
                <input
                  value={form.category}
                  onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                  placeholder="Métaux & Alliages"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                rows={2}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Spécifications</label>
              <textarea
                value={form.specifications}
                onChange={e => setForm(p => ({ ...p, specifications: e.target.value }))}
                rows={2}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={closeForm}
                className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-lg bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {submitting ? 'Enregistrement...' : editingId ? 'Enregistrer' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal confirmation suppression */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-500">
              <Trash2 size={18} />
            </div>
            <h2 className="text-base font-semibold text-slate-900">Supprimer ce produit ?</h2>
            <p className="mt-1.5 text-sm text-slate-500">
              « {confirmDelete.name} » sera définitivement supprimé. Cette action est irréversible.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                disabled={deletingId === confirmDelete.id}
                className="flex-1 rounded-lg bg-rose-600 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deletingId === confirmDelete.id ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
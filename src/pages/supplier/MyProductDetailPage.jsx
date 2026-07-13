import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { resolveImageUrl } from '../../utils/resolveImageUrl'
import {
  ArrowLeft,
  Package,
  Tag,
  CalendarDays,
  FileText,
  ClipboardList,
  AlertCircle,
  AlertTriangle,
  Loader2,
} from 'lucide-react'

const STATUS_META = {
  PENDING:  { label: 'En attente', classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  APPROVED: { label: 'Approuvé',   classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED: { label: 'Rejeté',     classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
}

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
        <Icon size={15} strokeWidth={2} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
        <p className="text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  )
}

function SkeletonBlock() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-64 rounded-lg bg-slate-100" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="h-72 rounded-2xl bg-slate-100" />
        <div className="h-72 rounded-2xl bg-slate-100" />
      </div>
    </div>
  )
}

export default function MyProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    fetchProduct()
    
  }, [id])

  const fetchProduct = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(`/products/${id}`)
      setProduct(res.data.data)
    } catch (e) {
      setError(e.response?.data?.message || 'Produit introuvable')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <SkeletonBlock />
      </Layout>
    )
  }

  if (!product) {
    return (
      <Layout>
        <div className="flex flex-col items-center gap-2 py-24 text-center">
          <AlertCircle size={28} className="text-slate-300" />
          <p className="text-sm text-slate-400">{error}</p>
          <button
            onClick={() => navigate('/supplier/products')}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft size={14} />
            Retour à mes produits
          </button>
        </div>
      </Layout>
    )
  }

  const meta = STATUS_META[product.status] || STATUS_META.PENDING
  const src = resolveImageUrl(product.imageUrl)

  return (
    <Layout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/supplier/products')}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <ArrowLeft size={17} />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-semibold tracking-tight text-slate-900">{product.name}</h1>
              <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.classes}`}>
                {meta.label}
              </span>
            </div>
            {product.category && (
              <p className="mt-0.5 text-xs text-slate-400">{product.category}</p>
            )}
          </div>
        </div>

        {product.status === 'REJECTED' && product.rejectionReason && (
          <div className="flex items-start gap-2.5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-inset ring-rose-100">
            <AlertTriangle size={15} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">Motif du rejet</p>
              <p className="mt-0.5 text-rose-600">{product.rejectionReason}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          {/* Image */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-4 text-sm font-semibold text-slate-700">Image du produit</h2>
            <div className="flex h-64 w-full items-center justify-center overflow-hidden rounded-xl bg-slate-50">
              {src ? (
                <img
                  src={src}
                  alt={product.name}
                  className="h-full w-full object-cover"
                  onError={e => { e.currentTarget.style.display = 'none' }}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-300">
                  <Package size={32} strokeWidth={1.5} />
                  <span className="text-xs font-medium text-slate-400">Aucune image</span>
                </div>
              )}
            </div>
          </div>

          {/* Infos générales */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Informations générales</h2>
            <div className="space-y-5">
              <InfoRow icon={Package} label="Nom" value={product.name} />
              <InfoRow icon={Tag} label="Catégorie" value={product.category} />
              {product.createdAt && (
                <InfoRow
                  icon={CalendarDays}
                  label="Créé le"
                  value={new Date(product.createdAt).toLocaleDateString('fr-FR')}
                />
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {product.description && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileText size={15} className="text-slate-400" />
              Description
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>
          </div>
        )}

        {/* Spécifications */}
        {product.specifications && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <ClipboardList size={15} className="text-slate-400" />
              Spécifications
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{product.specifications}</p>
          </div>
        )}
      </div>
    </Layout>
  )
}
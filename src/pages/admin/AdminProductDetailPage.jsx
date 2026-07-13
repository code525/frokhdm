import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  ArrowLeft, ShieldCheck, Package, Tag,
  Building2, CalendarDays, FileText, Globe2, Award, Ruler,
  AlertCircle, Loader2, Check, X, Coins, Timer
} from 'lucide-react'

/*
  Corrections par rapport à l'original :
  - STATUS_META utilisait la clé "PENDING" alors que l'enum réel
    (ProductStatus côté backend) est "PENDING_VALIDATION" — le bouton
    "Valider" ne s'affichait donc jamais pour un produit en attente.
  - product.supplierCompanyName -> product.supplier?.companyName
    (ProductResponse renvoie un objet SupplierSummary imbriqué).
  - Champs réels ajoutés : referenceCode, brand, originCountry,
    subCategory, unitOfMeasure (présents sur Product/ProductResponse).
  - Nouveaux champs tarification ajoutés en base (migration ALTER
    TABLE products) : priceType, currency, unitPrice, maxPrice,
    priceValidUntil -> nouvelle carte "Tarification" ci-dessous.
*/

const STATUS_META = {
  PENDING_VALIDATION: { label: 'En attente', dot: 'bg-amber-500',   classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  APPROVED:           { label: 'Approuvé',   dot: 'bg-emerald-500', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:           { label: 'Rejeté',     dot: 'bg-rose-500',    classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
}

// Libellés lisibles pour l'enum PriceType (FIXED, RANGE, ON_QUOTE...) -
// adapte les clés si ton enum backend a des valeurs différentes.
const PRICE_TYPE_META = {
  FIXED:    { label: 'Prix fixe' },
  RANGE:    { label: 'Fourchette de prix' },
  ON_QUOTE: { label: 'Sur devis' },
}

// Toujours affiché, avec fallback "Non renseigné" — cohérent avec le
// reste de l'app (grille jamais à trous).
function InfoRow({ icon: Icon, label, value }) {
  const isEmpty = value === undefined || value === null || value === ''
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B1E39]/5 text-[#0B1E39]">
        <Icon size={15} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
        <p className={`text-sm font-medium truncate ${isEmpty ? 'text-slate-300 italic font-normal' : 'text-slate-800'}`}>
          {isEmpty ? 'Non renseigné' : value}
        </p>
      </div>
    </div>
  )
}

// Formate un montant en devise, avec fallback propre si null/undefined.
function formatAmount(amount, currency) {
  if (amount === undefined || amount === null) return null
  const n = Number(amount)
  if (Number.isNaN(n)) return null
  try {
    return new Intl.NumberFormat('fr-FR', {
      style: currency ? 'currency' : 'decimal',
      currency: currency || undefined,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n)
  } catch {
    // currency code invalide/inconnu pour Intl -> fallback simple
    return `${n.toFixed(2)} ${currency || ''}`.trim()
  }
}

export default function AdminProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [product, setProduct]   = useState(null)
  const [loading, setLoading]   = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]       = useState(null)

  const [showValidate, setShowValidate]       = useState(false)
  const [decision, setDecision]               = useState('APPROVED')
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => { fetchProduct() }, [id])

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/products/${id}`)
      setProduct(res.data.data)
    } catch (e) {
      setError('Produit introuvable')
    } finally {
      setLoading(false)
    }
  }

  const handleValidate = async () => {
    if (decision === 'REJECTED' && !rejectionReason.trim()) {
      setError('La raison de rejet est obligatoire')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await api.post(`/products/${id}/validate`, {
        decision,
        rejectionReason: decision === 'REJECTED' ? rejectionReason : null,
      })
      setShowValidate(false)
      fetchProduct()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <Layout>
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-400">
        <Loader2 size={20} className="animate-spin text-[#0B1E39]" />
        <p className="text-sm">Chargement du produit...</p>
      </div>
    </Layout>
  )

  if (!product) return (
    <Layout>
      <div className="flex flex-col items-center gap-2 py-24 text-center">
        <AlertCircle size={28} className="text-slate-300" />
        <p className="text-sm text-slate-400">{error}</p>
      </div>
    </Layout>
  )

  const meta = STATUS_META[product.status] || STATUS_META.PENDING_VALIDATION
  const supplierName = product.supplier?.companyName || `${product.supplier?.firstName || ''} ${product.supplier?.lastName || ''}`.trim()

  // --- Bloc tarification ---
  const priceTypeMeta = PRICE_TYPE_META[product.priceType]
  const hasPricing = Boolean(
    product.priceType || product.unitPrice != null || product.maxPrice != null || product.priceValidUntil
  )
  const isExpired = product.priceValidUntil
    ? new Date(product.priceValidUntil) < new Date(new Date().toDateString())
    : false
  const unitPriceLabel = formatAmount(product.unitPrice, product.currency)
  const maxPriceLabel  = formatAmount(product.maxPrice, product.currency)
  // Si RANGE avec min + max, on affiche "X - Y", sinon on prend ce qui existe
  const priceValueLabel = product.priceType === 'RANGE' && unitPriceLabel && maxPriceLabel
    ? `${unitPriceLabel} - ${maxPriceLabel}`
    : (unitPriceLabel || maxPriceLabel)

  return (
    <Layout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin/products')}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-[#0B1E39] transition"
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <div className="flex items-center gap-2.5">
                <h1
                  className="text-lg font-semibold tracking-tight text-slate-900"
                  style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
                >
                  {product.name}
                </h1>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.classes}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                  {meta.label}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">{product.category}</p>
            </div>
          </div>

          {product.status === 'PENDING_VALIDATION' && (
            <button
              onClick={() => setShowValidate(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1E39] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B1E39]/90 transition"
            >
              <ShieldCheck size={15} />
              Valider
            </button>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {product.status === 'REJECTED' && product.rejectionReason && (
          <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <p className="font-medium mb-1">Raison du rejet</p>
            <p>{product.rejectionReason}</p>
          </div>
        )}

        {/* Image + infos principales */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 overflow-hidden">
            <div className="aspect-square w-full overflow-hidden bg-[#0B1E39]/5 flex items-center justify-center">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <Package size={56} strokeWidth={1.3} className="text-[#0B1E39]/25" />
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Informations du produit</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoRow icon={Tag} label="Catégorie" value={product.category} />
              <InfoRow icon={Tag} label="Sous-catégorie" value={product.subCategory} />
              <InfoRow icon={Award} label="Marque" value={product.brand} />
              <InfoRow icon={Globe2} label="Origine" value={product.originCountry} />
              <InfoRow icon={Ruler} label="Unité" value={product.unitOfMeasure} />
              <InfoRow icon={Package} label="Référence" value={product.referenceCode} />
              <InfoRow icon={Building2} label="Fournisseur" value={supplierName} />
              <InfoRow icon={CalendarDays} label="Soumis le" value={new Date(product.createdAt).toLocaleDateString('fr-FR')} />
            </div>
          </div>
        </div>

        {/* Tarification */}
        {hasPricing && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Coins size={15} className="text-slate-400" />
                Tarification
              </h2>
              {isExpired && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600 ring-1 ring-inset ring-rose-200">
                  <Timer size={12} />
                  Prix expiré
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoRow
                icon={Tag}
                label="Type de prix"
                value={priceTypeMeta?.label || product.priceType}
              />
              <InfoRow
                icon={Coins}
                label={product.priceType === 'RANGE' ? 'Fourchette' : 'Prix unitaire'}
                value={priceValueLabel}
              />
              <InfoRow icon={Globe2} label="Devise" value={product.currency} />
              <InfoRow
                icon={CalendarDays}
                label="Valide jusqu'au"
                value={product.priceValidUntil ? new Date(product.priceValidUntil).toLocaleDateString('fr-FR') : null}
              />
            </div>
          </div>
        )}

        {product.description && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileText size={15} className="text-slate-400" />
              Description
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>
          </div>
        )}

        {product.specifications && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileText size={15} className="text-slate-400" />
              Spécifications
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{product.specifications}</p>
          </div>
        )}

        {(product.status === 'APPROVED' || product.status === 'REJECTED') && product.validatedBy && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <ShieldCheck size={15} className="text-slate-400" />
              Décision administrative
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoRow
                icon={Building2}
                label="Traité par"
                value={`${product.validatedBy?.firstName || ''} ${product.validatedBy?.lastName || ''}`.trim()}
              />
              <InfoRow
                icon={CalendarDays}
                label="Traité le"
                value={product.validatedAt ? new Date(product.validatedAt).toLocaleDateString('fr-FR') : null}
              />
            </div>
          </div>
        )}

        {/* Modal validation */}
        {showValidate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
                  Valider le produit
                </h2>
                <button onClick={() => { setShowValidate(false); setError(null) }} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
                  <X size={15} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setDecision('APPROVED')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-sm font-medium transition ${
                      decision === 'APPROVED' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 text-slate-500 hover:border-emerald-300'
                    }`}
                  >
                    <Check size={14} /> Approuver
                  </button>
                  <button
                    onClick={() => setDecision('REJECTED')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-sm font-medium transition ${
                      decision === 'REJECTED' ? 'border-rose-600 bg-rose-600 text-white' : 'border-slate-200 text-slate-500 hover:border-rose-300'
                    }`}
                  >
                    <X size={14} /> Rejeter
                  </button>
                </div>

                {decision === 'REJECTED' && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Raison *</label>
                    <textarea
                      value={rejectionReason}
                      onChange={e => setRejectionReason(e.target.value)}
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                      placeholder="Raison du rejet..."
                    />
                  </div>
                )}

                {error && <p className="flex items-center gap-1.5 text-sm text-rose-600"><AlertCircle size={14} />{error}</p>}
              </div>

              <div className="mt-6 flex gap-3">
                <button onClick={() => { setShowValidate(false); setError(null) }} className="flex-1 rounded-xl border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
                  Annuler
                </button>
                <button onClick={handleValidate} disabled={submitting} className="flex-1 rounded-xl bg-[#0B1E39] py-2 text-sm font-medium text-white hover:bg-[#0B1E39]/90 disabled:opacity-50">
                  {submitting ? 'En cours...' : 'Confirmer'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/layout/Navbar'
import api from '../api/axios'
import {
  ArrowLeft, Loader2, AlertCircle, Send, X, CheckCircle2,
  Package, Minus, Plus, Heart, Building2, ChevronDown, Tag, Coins, CalendarClock
} from 'lucide-react'

const INCOTERMS = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP']
const SHIPPING_METHODS = ['AIR', 'SEA', 'ROAD', 'RAIL', 'MULTIMODAL']

/*
  Champs réels de ProductResponse : name, description, category,
  subCategory, unitOfMeasure, originCountry, brand, referenceCode,
  specifications, status, supplier { firstName, lastName, email,
  companyName }, imageUrl, priceType, currency, unitPrice, maxPrice,
  priceValidUntil.

  Reste un marketplace de demande de devis (RFQ) : le prix affiché
  n'est qu'une ESTIMATION qui s'incrémente avec la quantité choisie,
  jamais un montant final — la négociation réelle se fait via
  l'inquiry puis la quotation.

  ON_QUOTE : n'existe pas encore dans l'enum PriceType côté backend
  (FIXED/RANGE seulement pour l'instant). Le code le gère déjà ici en
  prévision — si tu ajoutes cette valeur à l'enum plus tard, ça
  fonctionnera sans autre changement front. En attendant, l'absence de
  unitPrice/maxPrice retombe correctement sur "Sur devis".

  "Save offer" (favoris) n'a pas d'endpoint : le cœur est local/visuel
  pour l'instant — dis-moi si tu veux que je conçoive l'endpoint côté
  Spring Boot.
*/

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
    return `${n.toFixed(2)} ${currency || ''}`.trim()
  }
}

export default function ProductDetailPage() {
  const { id }   = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [product, setProduct]   = useState(null)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  const [quantity, setQuantity]   = useState(1)
  const [incoterm, setIncoterm]   = useState('')
  const [saved, setSaved]         = useState(false)

  const [showForm, setShowForm]     = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess]       = useState(false)
  const [formError, setFormError]   = useState(null)

  const [form, setForm] = useState({
    title:       '',
    description: '',
    form: {
      quantity:               '',
      unitOfMeasure:          '',
      incoterms:              '',
      desiredDeliveryDate:    '',
      destinationCountry:     '',
      destinationCity:        '',
      shippingMethod:         '',
      certifications:         '',
      additionalRequirements: '',
    }
  })

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`)
        const p = res.data.data
        setProduct(p)
        setForm(prev => ({ ...prev, title: `Inquiry pour ${p.name}` }))
      } catch (e) {
        setError('Produit introuvable')
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [id])

  const setF = (field, value) => setForm(prev => ({ ...prev, form: { ...prev.form, [field]: value } }))

  const openDetailedForm = () => {
    setF('quantity', quantity)
    setF('unitOfMeasure', product?.unitOfMeasure || '')
    setF('incoterms', incoterm)
    setFormError(null)
    setShowForm(true)
  }

  const handleSubmitInquiry = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)
    try {
      await api.post('/inquiries', {
        productId:   id,
        title:       form.title,
        description: form.description || null,
        form: {
          ...form.form,
          quantity:            form.form.quantity ? parseFloat(form.form.quantity) : null,
          desiredDeliveryDate: form.form.desiredDeliveryDate || null,
          incoterms:           form.form.incoterms || null,
          shippingMethod:      form.form.shippingMethod || null,
        }
      })
      setSuccess(true)
      setShowForm(false)
    } catch (e) {
      setFormError(e.response?.data?.message || 'Erreur lors de la création')
    } finally {
      setSubmitting(false)
    }
  }

  const supplierName  = product?.supplier?.companyName || 'Fournisseur'
  const supplierEmail = product?.supplier?.email || ''

  // --- Estimation de prix qui suit la quantité ---
  const pricing = useMemo(() => {
    if (!product) return null
    const { priceType, unitPrice, maxPrice, currency } = product
    const hasUnit = unitPrice !== undefined && unitPrice !== null
    const hasMax  = maxPrice  !== undefined && maxPrice  !== null

    if (priceType === 'ON_QUOTE' || (!hasUnit && !hasMax)) {
      return { mode: 'quote' }
    }

    if (priceType === 'RANGE' && hasUnit && hasMax) {
      return {
        mode: 'range',
        low:  formatAmount(unitPrice * quantity, currency),
        high: formatAmount(maxPrice  * quantity, currency),
        unitLow:  formatAmount(unitPrice, currency),
        unitHigh: formatAmount(maxPrice, currency),
      }
    }

    const base = hasUnit ? unitPrice : maxPrice
    return {
      mode:  'fixed',
      total: formatAmount(base * quantity, currency),
      unit:  formatAmount(base, currency),
    }
  }, [product, quantity])

  const priceValidity = useMemo(() => {
    if (!product?.priceValidUntil) return null
    const date = new Date(product.priceValidUntil)
    const expired = date < new Date()
    return { date, expired }
  }, [product])

  if (loading) return (
    <div className="min-h-screen bg-[#F5F6F8]">
      <Navbar />
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-400">
        <Loader2 size={20} className="animate-spin text-[#0B1E39]" />
        <p className="text-sm">Chargement du produit...</p>
      </div>
    </div>
  )

  if (error || !product) return (
    <div className="min-h-screen bg-[#F5F6F8]">
      <Navbar />
      <div className="flex flex-col items-center gap-2 py-24 text-center">
        <AlertCircle size={28} className="text-slate-300" />
        <p className="text-sm text-slate-400">{error}</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F5F6F8]">
      <Navbar />

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-4">

        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B1E39] hover:text-[#D9A441] transition"
        >
          <ArrowLeft size={14} />
          Retour au catalogue
        </button>

        {/* Bandeau fournisseur */}
        <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B1E39]/5 text-[#0B1E39] font-bold">
            {supplierName[0] || 'S'}
          </div>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 truncate">
              <Building2 size={13} className="text-slate-400 shrink-0" />
              {supplierName}
            </p>
            {supplierEmail && <p className="text-xs text-slate-400 truncate">{supplierEmail}</p>}
          </div>
        </div>

        {/* Bloc image + infos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Image */}
          <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 overflow-hidden">
            <div className="aspect-square w-full overflow-hidden bg-[#0B1E39]/5 flex items-center justify-center">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <Package size={56} strokeWidth={1.3} className="text-[#0B1E39]/25" />
              )}
            </div>
          </div>

          {/* Infos */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <h1
                className="text-2xl font-semibold tracking-tight text-slate-900"
                style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
              >
                {product.name}
              </h1>
              <span className="shrink-0 inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                {product.status}
              </span>
            </div>

            {/* Grille de spécifications — uniquement des champs réels */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {product.referenceCode && (
                <p><span className="text-slate-400">Référence: </span><span className="font-medium text-slate-700">{product.referenceCode}</span></p>
              )}
              <p><span className="text-slate-400">Unité: </span><span className="font-medium text-slate-700">{product.unitOfMeasure}</span></p>
              {product.brand && (
                <p><span className="text-slate-400">Marque: </span><span className="font-medium text-slate-700">{product.brand}</span></p>
              )}
              {product.originCountry && (
                <p><span className="text-slate-400">Origine: </span><span className="font-medium text-slate-700">{product.originCountry}</span></p>
              )}
              <p className="flex items-center gap-1"><Tag size={12} className="text-slate-400" /><span className="text-slate-400">Catégorie: </span><span className="font-medium text-slate-700">{product.category}</span></p>
              {product.subCategory && (
                <p><span className="text-slate-400">Sous-catégorie: </span><span className="font-medium text-slate-700">{product.subCategory}</span></p>
              )}
            </div>

            {/* Quantité + Incoterms souhaités — alimentent directement la demande de devis */}
            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Quantité souhaitée</label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="px-3 py-2.5 text-slate-500 hover:bg-slate-50 transition"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="flex-1 text-center text-sm font-medium text-slate-800">
                    {quantity} {product.unitOfMeasure}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(q => q + 1)}
                    className="px-3 py-2.5 text-slate-500 hover:bg-slate-50 transition"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Incoterms souhaités</label>
                <div className="relative">
                  <select
                    value={incoterm}
                    onChange={e => setIncoterm(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  >
                    <option value="">Sélectionner</option>
                    {INCOTERMS.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                  <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Estimation de prix — s'incrémente avec la quantité, jamais un prix ferme */}
            {pricing?.mode !== 'quote' && (
              <div className="rounded-xl border border-[#D9A441]/30 bg-[#D9A441]/5 px-4 py-3.5">
                <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
                  <Coins size={13} className="text-[#8a6416]" />
                  Estimation pour {quantity} {product.unitOfMeasure}
                </p>

                <p className="mt-1.5 text-lg font-semibold text-[#0B1E39]">
                  {pricing.mode === 'range' ? `${pricing.low} - ${pricing.high}` : pricing.total}
                  {pricing.mode === 'fixed' && (
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      ({pricing.unit} / {product.unitOfMeasure})
                    </span>
                  )}
                  {pricing.mode === 'range' && (
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      ({pricing.unitLow} - {pricing.unitHigh} / {product.unitOfMeasure})
                    </span>
                  )}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Estimation indicative, non contractuelle — le prix final est confirmé par le fournisseur via le devis.
                </p>

                {priceValidity && (
                  <p className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${priceValidity.expired ? 'text-rose-500' : 'text-slate-500'}`}>
                    <CalendarClock size={12} />
                    {priceValidity.expired
                      ? `Prix expiré le ${priceValidity.date.toLocaleDateString('fr-FR')} — à reconfirmer avec le fournisseur`
                      : `Valable jusqu'au ${priceValidity.date.toLocaleDateString('fr-FR')}`}
                  </p>
                )}
              </div>
            )}

            <div className="rounded-xl bg-[#0B1E39]/5 px-4 py-3 text-xs text-slate-500">
              {pricing?.mode === 'quote'
                ? 'Le prix, la disponibilité et les délais sont négociés directement avec le fournisseur suite à votre demande de devis.'
                : 'La disponibilité et les délais définitifs sont confirmés par le fournisseur suite à votre demande de devis.'}
            </div>

            {/* CTA */}
            {user?.role === 'BUYER' && !success && (
              <div className="flex gap-3 pt-1">
                <button
                  onClick={openDetailedForm}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1E39] py-3 text-sm font-semibold text-white hover:bg-[#0B1E39]/90 transition"
                >
                  Demander un devis
                </button>
                <button
                  onClick={() => setSaved(s => !s)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                    saved
                      ? 'border-[#D9A441] bg-[#D9A441]/10 text-[#8a6416]'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Heart size={15} className={saved ? 'fill-[#D9A441] text-[#D9A441]' : ''} />
                  {saved ? 'Enregistré' : 'Enregistrer'}
                </button>
              </div>
            )}

            {!user && (
              <button
                onClick={() => navigate('/login')}
                className="w-full rounded-xl bg-[#0B1E39] py-3 text-sm font-semibold text-white hover:bg-[#0B1E39]/90 transition"
              >
                Se connecter pour faire une demande
              </button>
            )}
          </div>
        </div>

        {product.description && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 mb-2">Description</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
          </div>
        )}

        {product.specifications && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 mb-2">Spécifications techniques</h2>
            <p className="text-sm text-slate-700">{product.specifications}</p>
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 ring-1 ring-inset ring-emerald-100">
            <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-800">Inquiry créée avec succès !</p>
              <button
                onClick={() => navigate('/buyer/inquiries')}
                className="text-xs font-medium text-emerald-700 hover:underline mt-0.5"
              >
                Voir mes inquiries →
              </button>
            </div>
          </div>
        )}

        {/* Modal formulaire détaillé */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm overflow-y-auto">
            <form
              onSubmit={handleSubmitInquiry}
              className="w-full max-w-lg my-8 rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2
                  className="text-sm font-semibold text-slate-700"
                  style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
                >
                  Votre demande
                </h2>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setFormError(null) }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <X size={15} />
                </button>
              </div>

              {formError && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
                  <AlertCircle size={15} />
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Titre *</label>
                <input
                  required
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition resize-none"
                  placeholder="Décrivez votre besoin..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Quantité</label>
                  <input
                    type="number"
                    value={form.form.quantity}
                    onChange={e => setF('quantity', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Unité</label>
                  <input
                    value={form.form.unitOfMeasure}
                    onChange={e => setF('unitOfMeasure', e.target.value)}
                    placeholder="TONNE, KG..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Pays destination</label>
                  <input
                    value={form.form.destinationCountry}
                    onChange={e => setF('destinationCountry', e.target.value)}
                    placeholder="MA, FR..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Ville</label>
                  <input
                    value={form.form.destinationCity}
                    onChange={e => setF('destinationCity', e.target.value)}
                    placeholder="Casablanca..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Incoterms</label>
                  <select
                    value={form.form.incoterms}
                    onChange={e => setF('incoterms', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition appearance-none"
                  >
                    <option value="">Sélectionner</option>
                    {INCOTERMS.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Transport</label>
                  <select
                    value={form.form.shippingMethod}
                    onChange={e => setF('shippingMethod', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition appearance-none"
                  >
                    <option value="">Sélectionner</option>
                    {SHIPPING_METHODS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Date de livraison souhaitée</label>
                <input
                  type="date"
                  value={form.form.desiredDeliveryDate}
                  onChange={e => setF('desiredDeliveryDate', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Certifications requises</label>
                <input
                  value={form.form.certifications}
                  onChange={e => setF('certifications', e.target.value)}
                  placeholder="ISO9001, ISO14001..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Exigences additionnelles</label>
                <textarea
                  value={form.form.additionalRequirements}
                  onChange={e => setF('additionalRequirements', e.target.value)}
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition resize-none"
                  placeholder="Exigences spécifiques..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setFormError(null) }}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1E39] py-2.5 text-sm font-medium text-white hover:bg-[#0B1E39]/90 disabled:opacity-50 transition"
                >
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  {submitting ? 'Création...' : "Créer l'Inquiry"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
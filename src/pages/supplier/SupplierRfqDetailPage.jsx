import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  ArrowLeft, Package, MapPin, Truck, ShieldCheck,
  CalendarDays, Tag, Flag, AlertCircle, Loader2,
  FileText, Send, Plus
} from 'lucide-react'

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
        <Icon size={15} strokeWidth={2} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
        <p className="truncate text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  )
}

const PAYMENT_OPTIONS = [
  { value: 'BANK_TRANSFER',          label: 'Virement bancaire' },
  { value: 'LETTER_OF_CREDIT',       label: 'Lettre de crédit' },
  { value: 'CASH_IN_ADVANCE',        label: 'Paiement anticipé' },
  { value: 'OPEN_ACCOUNT',           label: 'Compte ouvert' },
  { value: 'DOCUMENTARY_COLLECTION', label: 'Remise documentaire' },
  { value: 'OTHER',                  label: 'Autre' },
]

export default function SupplierRfqDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [rfq, setRfq]               = useState(null)
  const [loading, setLoading]       = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]           = useState(null)
  const [success, setSuccess]       = useState(false)
  const [showForm, setShowForm]     = useState(false)
  const [existingQuotation, setExistingQuotation] = useState(null)

  const [form, setForm] = useState({
    price: '',
    currency: 'USD',
    availableQuantity: '',
    deliveryTimeDays: '',
    validityDays: '30',
    paymentConditions: '',
    notes: '',
  })

  useEffect(() => { fetchData() }, [id])

  const fetchData = async () => {
    try {
      const rfqRes = await api.get(`/rfqs/${id}`)
      setRfq(rfqRes.data.data)

      // Vérifie si une quotation existe déjà
      const quotRes = await api.get(`/quotations/my?size=50`).catch(() => null)
      if (quotRes) {
        const existing = quotRes.data.data.content.find(q => q.rfqId === id)
        if (existing) setExistingQuotation(existing)
      }
    } catch (e) {
      setError('RFQ introuvable')
    } finally {
      setLoading(false)
    }
  }

  const setField = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  const handleCreateQuotation = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const res = await api.post('/quotations', {
        rfqId: id,
        price: parseFloat(form.price),
        currency: form.currency,
        availableQuantity: form.availableQuantity ? parseFloat(form.availableQuantity) : null,
        deliveryTimeDays: form.deliveryTimeDays ? parseInt(form.deliveryTimeDays) : null,
        validityDays: form.validityDays ? parseInt(form.validityDays) : null,
        paymentConditions: form.paymentConditions || null,
        notes: form.notes || null,
      })
      const quotationId = res.data.data.id

      // Submit directement
      await api.post(`/quotations/${quotationId}/submit`)

      setSuccess(true)
      setShowForm(false)
      fetchData()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur lors de la soumission')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 size={20} className="animate-spin" />
      </div>
    </Layout>
  )

  if (!rfq) return (
    <Layout>
      <div className="flex flex-col items-center gap-2 py-24 text-center">
        <AlertCircle size={28} className="text-slate-300" />
        <p className="text-sm text-slate-400">{error}</p>
      </div>
    </Layout>
  )

  return (
    <Layout>
      <div className="mx-auto max-w-3xl space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/supplier/rfqs')}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100"
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900">{rfq.title}</h1>
              <p className="mt-0.5 font-mono text-xs text-slate-400">{rfq.referenceNumber}</p>
            </div>
          </div>

          {!existingQuotation && !showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              <Plus size={15} />
              Soumettre une offre
            </button>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} className="shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 ring-1 ring-inset ring-emerald-100">
            Votre offre a été soumise avec succès !
          </div>
        )}

        {existingQuotation && (
          <div className="rounded-2xl bg-emerald-50 p-5 ring-1 ring-inset ring-emerald-100">
            <p className="text-sm font-semibold text-emerald-700 mb-2">Offre déjà soumise</p>
            <div className="flex gap-6 text-sm text-emerald-600">
              <span>{existingQuotation.price} {existingQuotation.currency}</span>
              {existingQuotation.deliveryTimeDays && <span>Livraison: {existingQuotation.deliveryTimeDays}j</span>}
              <span className="font-mono">{existingQuotation.referenceNumber}</span>
            </div>
          </div>
        )}

        {/* Infos RFQ */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Informations générales</h2>
            <div className="grid grid-cols-2 gap-5">
              <InfoRow icon={Package} label="Produit" value={rfq.productName} />
              <InfoRow icon={Tag} label="Catégorie" value={rfq.productCategory} />
              <InfoRow icon={Flag} label="Priorité" value={rfq.priority} />
              <InfoRow icon={CalendarDays} label="Publié le" value={new Date(rfq.publishedAt || rfq.createdAt).toLocaleDateString('fr-FR')} />
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Détails</h2>
            <div className="grid grid-cols-2 gap-5">
              {rfq.form?.quantity && (
                <InfoRow icon={Package} label="Quantité" value={`${rfq.form.quantity} ${rfq.form.unitOfMeasure || ''}`} />
              )}
              {rfq.form?.destinationCountry && (
                <InfoRow icon={MapPin} label="Destination" value={`${rfq.form.destinationCountry} — ${rfq.form.destinationCity}`} />
              )}
              {rfq.form?.incoterms && (
                <InfoRow icon={Truck} label="Incoterms" value={rfq.form.incoterms} />
              )}
              {rfq.form?.certifications && (
                <InfoRow icon={ShieldCheck} label="Certifications" value={rfq.form.certifications} />
              )}
              {rfq.form?.desiredDeliveryDate && (
                <InfoRow icon={CalendarDays} label="Livraison souhaitée" value={new Date(rfq.form.desiredDeliveryDate).toLocaleDateString('fr-FR')} />
              )}
            </div>
          </div>
        </div>

        {rfq.description && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileText size={15} className="text-slate-400" />
              Description
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{rfq.description}</p>
          </div>
        )}

        {/* Formulaire offre */}
        {showForm && (
          <form onSubmit={handleCreateQuotation} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-5">
            <h2 className="text-sm font-semibold text-slate-700">Votre offre</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Prix *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={e => setField('price', e.target.value)}
                  placeholder="15000"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Devise</label>
                <select
                  value={form.currency}
                  onChange={e => setField('currency', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="MAD">MAD</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Quantité disponible</label>
                <input
                  type="number"
                  value={form.availableQuantity}
                  onChange={e => setField('availableQuantity', e.target.value)}
                  placeholder="500"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Délai livraison (jours)</label>
                <input
                  type="number"
                  value={form.deliveryTimeDays}
                  onChange={e => setField('deliveryTimeDays', e.target.value)}
                  placeholder="30"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Validité (jours)</label>
                <input
                  type="number"
                  value={form.validityDays}
                  onChange={e => setField('validityDays', e.target.value)}
                  placeholder="30"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Conditions de paiement</label>
              <select
                value={form.paymentConditions}
                onChange={e => setField('paymentConditions', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
              >
                <option value="">Sélectionner</option>
                {PAYMENT_OPTIONS.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Notes</label>
              <textarea
                value={form.notes}
                onChange={e => setField('notes', e.target.value)}
                rows={3}
                placeholder="Informations complémentaires..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setShowForm(false); setError(null) }}
                className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {submitting ? 'Soumission...' : 'Soumettre l\'offre'}
              </button>
            </div>
          </form>
        )}
      </div>
    </Layout>
  )
}
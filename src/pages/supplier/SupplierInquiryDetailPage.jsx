import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  ArrowLeft, Package, MapPin, Truck, ShieldCheck,
  CalendarDays, Tag, AlertCircle, Loader2,
  FileText, Send, Plus, X, CheckCircle2
} from 'lucide-react'

const PAYMENT_OPTIONS = [
  { value: 'BANK_TRANSFER',          label: 'Virement bancaire' },
  { value: 'LETTER_OF_CREDIT',       label: 'Lettre de crédit' },
  { value: 'CASH_IN_ADVANCE',        label: 'Paiement anticipé' },
  { value: 'OPEN_ACCOUNT',           label: 'Compte ouvert' },
  { value: 'DOCUMENTARY_COLLECTION', label: 'Remise documentaire' },
  { value: 'OTHER',                  label: 'Autre' },
]

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
        <Icon size={15} />
      </div>
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
        <p className="text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  )
}

export default function SupplierInquiryDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [inquiry, setInquiry]       = useState(null)
  const [loading, setLoading]       = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]           = useState(null)
  const [success, setSuccess]       = useState(false)
  const [showForm, setShowForm]     = useState(false)
  const [existingQuotation, setExistingQuotation] = useState(null)

  const [form, setForm] = useState({
    price:             '',
    currency:          'USD',
    availableQuantity: '',
    deliveryTimeDays:  '',
    validityDays:      '30',
    paymentConditions: '',
    notes:             '',
  })

  useEffect(() => { fetchData() }, [id])

  const fetchData = async () => {
    try {
      const [inqRes, quotRes] = await Promise.all([
        api.get(`/inquiries/${id}`),
        api.get('/quotations/my?size=50').catch(() => null)
      ])
      setInquiry(inqRes.data.data)

      if (quotRes) {
        const existing = quotRes.data.data.content.find(
          q => q.inquiry?.id === id || q.parentId === id
        )
        if (existing) setExistingQuotation(existing)
      }
    } catch (e) {
      setError('Inquiry introuvable')
    } finally {
      setLoading(false)
    }
  }

  const setField = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const res = await api.post('/quotations', {
        inquiryId:         id,
        price:             parseFloat(form.price),
        currency:          form.currency,
        availableQuantity: form.availableQuantity ? parseFloat(form.availableQuantity) : null,
        deliveryTimeDays:  form.deliveryTimeDays ? parseInt(form.deliveryTimeDays) : null,
        validityDays:      form.validityDays ? parseInt(form.validityDays) : null,
        paymentConditions: form.paymentConditions || null,
        notes:             form.notes || null,
      })
      await api.post(`/quotations/${res.data.data.id}/submit`)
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

  if (!inquiry) return (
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
              onClick={() => navigate('/supplier/inquiries')}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition"
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900">{inquiry.title}</h1>
              <p className="mt-0.5 font-mono text-xs text-slate-400">{inquiry.referenceNumber}</p>
            </div>
          </div>

          {!existingQuotation && !showForm && !success && (
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition"
            >
              <Plus size={15} />
              Soumettre une offre
            </button>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3 ring-1 ring-inset ring-emerald-100">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <p className="text-sm font-medium text-emerald-700">Offre soumise avec succès !</p>
          </div>
        )}

        {existingQuotation && (
          <div className="rounded-2xl bg-emerald-50 p-5 ring-1 ring-inset ring-emerald-100">
            <p className="text-sm font-semibold text-emerald-700 mb-2">Offre déjà soumise</p>
            <div className="flex gap-6 text-sm text-emerald-600">
              <span>{existingQuotation.price} {existingQuotation.currency}</span>
              {existingQuotation.deliveryTimeDays && (
                <span>Livraison: {existingQuotation.deliveryTimeDays}j</span>
              )}
            </div>
          </div>
        )}

        {/* Infos inquiry */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Informations générales</h2>
            <div className="grid grid-cols-2 gap-5">
              <InfoRow icon={Package} label="Produit" value={inquiry.productName} />
              <InfoRow icon={Tag} label="Catégorie" value={inquiry.productCategory} />
              <InfoRow icon={CalendarDays} label="Date" value={new Date(inquiry.createdAt).toLocaleDateString('fr-FR')} />
            </div>
          </div>

          {inquiry.form && (
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
              <h2 className="mb-5 text-sm font-semibold text-slate-700">Détails</h2>
              <div className="grid grid-cols-2 gap-5">
                {inquiry.form.quantity && (
                  <InfoRow icon={Package} label="Quantité" value={`${inquiry.form.quantity} ${inquiry.form.unitOfMeasure || ''}`} />
                )}
                {inquiry.form.destinationCountry && (
                  <InfoRow icon={MapPin} label="Destination" value={`${inquiry.form.destinationCountry} — ${inquiry.form.destinationCity}`} />
                )}
                {inquiry.form.incoterms && (
                  <InfoRow icon={Truck} label="Incoterms" value={inquiry.form.incoterms} />
                )}
                {inquiry.form.certifications && (
                  <InfoRow icon={ShieldCheck} label="Certifications" value={inquiry.form.certifications} />
                )}
              </div>
            </div>
          )}
        </div>

        {inquiry.description && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileText size={15} className="text-slate-400" />
              Description
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{inquiry.description}</p>
          </div>
        )}

        {/* Formulaire offre */}
        {showForm && (
          <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700">Votre offre</h2>
              <button
                type="button"
                onClick={() => { setShowForm(false); setError(null) }}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={15} />
              </button>
            </div>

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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Devise</label>
                <select
                  value={form.currency}
                  onChange={e => setField('currency', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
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
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Quantité dispo</label>
                <input
                  type="number"
                  value={form.availableQuantity}
                  onChange={e => setField('availableQuantity', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Délai (jours)</label>
                <input
                  type="number"
                  value={form.deliveryTimeDays}
                  onChange={e => setField('deliveryTimeDays', e.target.value)}
                  placeholder="30"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Validité (jours)</label>
                <input
                  type="number"
                  value={form.validityDays}
                  onChange={e => setField('validityDays', e.target.value)}
                  placeholder="30"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Conditions de paiement</label>
              <select
                value={form.paymentConditions}
                onChange={e => setField('paymentConditions', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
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
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                placeholder="Informations complémentaires..."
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
                {submitting ? 'Soumission...' : "Soumettre l'offre"}
              </button>
            </div>
          </form>
        )}
      </div>
    </Layout>
  )
}
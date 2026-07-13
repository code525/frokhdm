import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react'

const INCOTERMS = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP']
const SHIPPING_METHODS = ['AIR', 'SEA', 'ROAD', 'RAIL', 'MULTIMODAL']
const PAYMENT_OPTIONS = [
  { value: 'BANK_TRANSFER',          label: 'Virement bancaire' },
  { value: 'LETTER_OF_CREDIT',       label: 'Lettre de crédit' },
  { value: 'CASH_IN_ADVANCE',        label: 'Paiement anticipé' },
  { value: 'OPEN_ACCOUNT',           label: 'Compte ouvert' },
  { value: 'DOCUMENTARY_COLLECTION', label: 'Remise documentaire' },
  { value: 'OTHER',                  label: 'Autre' },
]

export default function EditRfqPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading]     = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]         = useState(null)
  const [form, setForm]           = useState(null)

  useEffect(() => {
    const fetchRfq = async () => {
      try {
        const res = await api.get(`/rfqs/${id}`)
        const rfq = res.data.data
        setForm({
          title:                 rfq.title || '',
          description:           rfq.description || '',
          priority:              rfq.priority || 'MEDIUM',
          productName:           rfq.productName || '',
          productCategory:       rfq.productCategory || '',
          productSpecifications: rfq.productSpecifications || '',
          form: {
            quantity:               rfq.form?.quantity || '',
            unitOfMeasure:          rfq.form?.unitOfMeasure || '',
            packaging:              rfq.form?.packaging || '',
            qualityGrade:           rfq.form?.qualityGrade || '',
            incoterms:              rfq.form?.incoterms || '',
            desiredDeliveryDate:    rfq.form?.desiredDeliveryDate?.split('T')[0] || '',
            destinationCountry:     rfq.form?.destinationCountry || '',
            destinationCity:        rfq.form?.destinationCity || '',
            shippingMethod:         rfq.form?.shippingMethod || '',
            paymentOption:          rfq.form?.paymentOption || '',
            paymentTerms:           rfq.form?.paymentTerms || '',
            certifications:         rfq.form?.certifications || '',
            additionalRequirements: rfq.form?.additionalRequirements || '',
            specialConditions:      rfq.form?.specialConditions || '',
          }
        })
      } catch (e) {
        setError('RFQ introuvable')
      } finally {
        setLoading(false)
      }
    }
    fetchRfq()
  }, [id])

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }))
  const setFormField = (field, value) => setForm(prev => ({
    ...prev,
    form: { ...prev.form, [field]: value }
  }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const payload = {
        ...form,
        form: {
          ...form.form,
          quantity: form.form.quantity ? parseFloat(form.form.quantity) : null,
          desiredDeliveryDate: form.form.desiredDeliveryDate || null,
          incoterms: form.form.incoterms || null,
          shippingMethod: form.form.shippingMethod || null,
          paymentOption: form.form.paymentOption || null,
        }
      }
      await api.put(`/rfqs/${id}`, payload)
      navigate(`/buyer/rfqs/${id}`)
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur lors de la mise à jour')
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

  if (!form) return (
    <Layout>
      <div className="text-center py-20 text-slate-400">{error}</div>
    </Layout>
  )

  return (
    <Layout>
      <div className="mx-auto max-w-3xl space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/buyer/rfqs/${id}`)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <ArrowLeft size={17} />
          </button>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">Modifier le RFQ</h1>
            <p className="mt-0.5 text-sm text-slate-400">Modifiez les informations de votre demande</p>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} className="shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Informations générales */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <h2 className="text-sm font-semibold text-slate-700">Informations générales</h2>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Titre *</label>
              <input
                required
                value={form.title}
                onChange={e => set('title', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
              <textarea
                value={form.description}
                onChange={e => set('description', e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Priorité</label>
              <div className="flex gap-2">
                {['LOW', 'MEDIUM', 'HIGH'].map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => set('priority', p)}
                    className={`flex-1 rounded-lg border py-2 text-sm font-medium transition ${
                      form.priority === p
                        ? p === 'HIGH' ? 'border-rose-500 bg-rose-500 text-white'
                          : p === 'MEDIUM' ? 'border-amber-500 bg-amber-500 text-white'
                          : 'border-slate-400 bg-slate-700 text-white'
                        : 'border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    {p === 'LOW' ? 'Faible' : p === 'MEDIUM' ? 'Moyen' : 'Urgent'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Produit */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <h2 className="text-sm font-semibold text-slate-700">Produit demandé</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Nom du produit *</label>
                <input
                  required
                  value={form.productName}
                  onChange={e => set('productName', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Catégorie</label>
                <input
                  value={form.productCategory}
                  onChange={e => set('productCategory', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Spécifications</label>
              <textarea
                value={form.productSpecifications}
                onChange={e => set('productSpecifications', e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>
          </div>

          {/* Quantité & Livraison */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <h2 className="text-sm font-semibold text-slate-700">Quantité & Livraison</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Quantité</label>
                <input
                  type="number"
                  value={form.form.quantity}
                  onChange={e => setFormField('quantity', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Unité</label>
                <input
                  value={form.form.unitOfMeasure}
                  onChange={e => setFormField('unitOfMeasure', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Date livraison</label>
                <input
                  type="date"
                  value={form.form.desiredDeliveryDate}
                  onChange={e => setFormField('desiredDeliveryDate', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Pays destination</label>
                <input
                  value={form.form.destinationCountry}
                  onChange={e => setFormField('destinationCountry', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Ville destination</label>
                <input
                  value={form.form.destinationCity}
                  onChange={e => setFormField('destinationCity', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Incoterms</label>
                <select
                  value={form.form.incoterms}
                  onChange={e => setFormField('incoterms', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
                >
                  <option value="">Sélectionner</option>
                  {INCOTERMS.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Mode de transport</label>
                <select
                  value={form.form.shippingMethod}
                  onChange={e => setFormField('shippingMethod', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
                >
                  <option value="">Sélectionner</option>
                  {SHIPPING_METHODS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Conditions commerciales */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <h2 className="text-sm font-semibold text-slate-700">Conditions commerciales</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Mode de paiement</label>
                <select
                  value={form.form.paymentOption}
                  onChange={e => setFormField('paymentOption', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
                >
                  <option value="">Sélectionner</option>
                  {PAYMENT_OPTIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Certifications</label>
                <input
                  value={form.form.certifications}
                  onChange={e => setFormField('certifications', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Exigences additionnelles</label>
              <textarea
                value={form.form.additionalRequirements}
                onChange={e => setFormField('additionalRequirements', e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pb-6">
            <button
              type="button"
              onClick={() => navigate(`/buyer/rfqs/${id}`)}
              className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              {submitting ? 'Mise à jour...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  )
}
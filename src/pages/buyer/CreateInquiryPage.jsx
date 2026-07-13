import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react'

const INCOTERMS = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP']
const SHIPPING_METHODS = ['AIR', 'SEA', 'ROAD', 'RAIL', 'MULTIMODAL']

export default function CreateInquiryPage() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const prefilled = location.state || {}

  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const [form, setForm] = useState({
    productId:   prefilled.productId   || '',
    title:       prefilled.productName ? `Inquiry pour ${prefilled.productName}` : '',
    description: '',
    form: {
      quantity:            '',
      unitOfMeasure:       '',
      packaging:           '',
      qualityGrade:        '',
      incoterms:           '',
      desiredDeliveryDate: '',
      destinationCountry:  '',
      destinationCity:     '',
      shippingMethod:      '',
      paymentOption:       '',
      paymentTerms:        '',
      certifications:      '',
      additionalRequirements: '',
      specialConditions:   '',
    }
  })

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }))
  const setF = (field, value) => setForm(prev => ({ ...prev, form: { ...prev.form, [field]: value } }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.productId) { setError('L\'ID du produit est requis'); return }
    setLoading(true)
    setError(null)
    try {
      const payload = {
        productId: form.productId,
        title:     form.title,
        description: form.description || null,
        form: {
          ...form.form,
          quantity:            form.form.quantity ? parseFloat(form.form.quantity) : null,
          desiredDeliveryDate: form.form.desiredDeliveryDate || null,
          incoterms:           form.form.incoterms || null,
          shippingMethod:      form.form.shippingMethod || null,
          paymentOption:       form.form.paymentOption || null,
        }
      }
      await api.post('/inquiries', payload)
      navigate('/buyer/inquiries')
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur lors de la création')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-3xl space-y-6">

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <ArrowLeft size={17} />
          </button>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">Nouvelle Inquiry</h1>
            <p className="mt-0.5 text-sm text-slate-400">
              {prefilled.productName ? `Pour : ${prefilled.productName}` : 'Remplissez les informations de votre demande'}
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} className="shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Infos générales */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <h2 className="text-sm font-semibold text-slate-700">Informations générales</h2>

            {!prefilled.productId && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">ID du produit *</label>
                <input
                  required
                  value={form.productId}
                  onChange={e => set('productId', e.target.value)}
                  placeholder="UUID du produit"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Titre *</label>
              <input
                required
                value={form.title}
                onChange={e => set('title', e.target.value)}
                placeholder="Ex: Demande de prix pour acier inoxydable"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
              <textarea
                value={form.description}
                onChange={e => set('description', e.target.value)}
                rows={3}
                placeholder="Décrivez votre besoin en détail..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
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
                  onChange={e => setF('quantity', e.target.value)}
                  placeholder="500"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Unité</label>
                <input
                  value={form.form.unitOfMeasure}
                  onChange={e => setF('unitOfMeasure', e.target.value)}
                  placeholder="TONNE, KG..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Date livraison</label>
                <input
                  type="date"
                  value={form.form.desiredDeliveryDate}
                  onChange={e => setF('desiredDeliveryDate', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Pays destination</label>
                <input
                  value={form.form.destinationCountry}
                  onChange={e => setF('destinationCountry', e.target.value)}
                  placeholder="MA, FR, ES..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Ville destination</label>
                <input
                  value={form.form.destinationCity}
                  onChange={e => setF('destinationCity', e.target.value)}
                  placeholder="Casablanca, Paris..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Incoterms</label>
                <select
                  value={form.form.incoterms}
                  onChange={e => setF('incoterms', e.target.value)}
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
                  onChange={e => setF('shippingMethod', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
                >
                  <option value="">Sélectionner</option>
                  {SHIPPING_METHODS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Conditions */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <h2 className="text-sm font-semibold text-slate-700">Conditions commerciales</h2>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Certifications requises</label>
              <input
                value={form.form.certifications}
                onChange={e => setF('certifications', e.target.value)}
                placeholder="ISO9001, ISO14001..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Exigences additionnelles</label>
              <textarea
                value={form.form.additionalRequirements}
                onChange={e => setF('additionalRequirements', e.target.value)}
                rows={2}
                placeholder="Exigences spécifiques..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>
          </div>

          <div className="flex gap-3 pb-6">
            <button
              type="button"
              onClick={() => navigate('/buyer/inquiries')}
              className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 transition"
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              {loading ? 'Création...' : 'Créer l\'Inquiry'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  )
}
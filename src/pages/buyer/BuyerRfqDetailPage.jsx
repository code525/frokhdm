import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  ArrowLeft, Send, X, Package, MapPin, Truck,
  ShieldCheck, CalendarDays, Building2, Tag,
  Flag, AlertCircle, Loader2, FileText, CheckCircle2
} from 'lucide-react'

const STATUS_META = {
  DRAFT:     { label: 'Brouillon', classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED: { label: 'Soumis',   classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  APPROVED:  { label: 'Approuvé', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:  { label: 'Rejeté',   classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  PUBLISHED: { label: 'Publié',   classes: 'bg-violet-50 text-violet-700 ring-violet-200' },
  AWARDED:   { label: 'Attribué', classes: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  CANCELLED: { label: 'Annulé',   classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
}

const QUOTATION_STATUS_META = {
  DRAFT:     { label: 'Brouillon',  classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED: { label: 'Reçue',      classes: 'bg-blue-50 text-blue-700 ring-blue-200' },
  ACCEPTED:  { label: 'Acceptée',   classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:  { label: 'Rejetée',    classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  WITHDRAWN: { label: 'Retirée',    classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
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
        <p className="truncate text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  )
}

export default function BuyerRfqDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [rfq, setRfq]             = useState(null)
  const [quotations, setQuotations] = useState([])
  const [loading, setLoading]     = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]         = useState(null)

  // Review modal
  const [showReview, setShowReview]   = useState(false)
  const [selectedQuotation, setSelectedQuotation] = useState(null)
  const [reviewDecision, setReviewDecision] = useState('ACCEPTED')
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => { fetchData() }, [id])

  const fetchData = async () => {
    try {
      const [rfqRes, quotRes] = await Promise.all([
        api.get(`/rfqs/${id}`),
        api.get(`/quotations/by-rfq/${id}?size=20`).catch(() => ({ data: { data: { content: [] } } }))
      ])
      setRfq(rfqRes.data.data)
      setQuotations(quotRes.data.data.content || [])
    } catch (e) {
      setError('RFQ introuvable')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await api.post(`/rfqs/${id}/submit`)
      fetchData()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = async () => {
    if (!confirm('Annuler ce RFQ ?')) return
    setSubmitting(true)
    try {
      await api.post(`/rfqs/${id}/cancel`)
      navigate('/buyer/rfqs')
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReview = async () => {
    if (reviewDecision === 'REJECTED' && !rejectionReason.trim()) {
      setError('La raison de rejet est obligatoire')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await api.post(`/quotations/${selectedQuotation.id}/review`, {
        decision: reviewDecision,
        rejectionReason: reviewDecision === 'REJECTED' ? rejectionReason : null,
      })
      setShowReview(false)
      setSelectedQuotation(null)
      fetchData()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  const openReview = (quotation) => {
    setSelectedQuotation(quotation)
    setReviewDecision('ACCEPTED')
    setRejectionReason('')
    setError(null)
    setShowReview(true)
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

  const statusMeta = STATUS_META[rfq.status] || STATUS_META.DRAFT

  return (
    <Layout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/buyer/rfqs')}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100"
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-semibold tracking-tight text-slate-900">{rfq.title}</h1>
                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusMeta.classes}`}>
                  {statusMeta.label}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-xs text-slate-400">{rfq.referenceNumber}</p>
            </div>
          </div>

          <div className="flex gap-2">
            {rfq.status === 'DRAFT' && (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                Soumettre
              </button>
            )}

            {(rfq.status === 'DRAFT' || rfq.status === 'REJECTED') && (
              <button
                onClick={() => navigate(`/buyer/rfqs/${id}/edit`)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Modifier
              </button>
            )}

            {(rfq.status === 'DRAFT' || rfq.status === 'SUBMITTED') && (
              <button
                onClick={handleCancel}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-4 py-2 text-sm font-medium text-rose-500 transition hover:bg-rose-50 disabled:opacity-50"
              >
                <X size={14} />
                Annuler
              </button>
            )}
            
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} className="shrink-0" />
            {error}
          </div>
        )}

        {/* Rejection reason */}
        {rfq.status === 'REJECTED' && rfq.rejectionReason && (
          <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <p className="font-medium mb-1">Raison du rejet</p>
            <p>{rfq.rejectionReason}</p>
          </div>
        )}

        {/* Infos */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Informations générales</h2>
            <div className="grid grid-cols-2 gap-5">
              <InfoRow icon={Package} label="Produit" value={rfq.productName} />
              <InfoRow icon={Tag} label="Catégorie" value={rfq.productCategory} />
              <InfoRow icon={Flag} label="Priorité" value={rfq.priority} />
              <InfoRow icon={CalendarDays} label="Créé le" value={new Date(rfq.createdAt).toLocaleDateString('fr-FR')} />
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Détails de la demande</h2>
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

        {/* Quotations */}
        {(rfq.status === 'PUBLISHED' || rfq.status === 'AWARDED') && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">
              Offres reçues ({quotations.length})
            </h2>

            {quotations.length === 0 ? (
              <p className="text-center py-8 text-sm text-slate-400">
                Aucune offre reçue pour le moment
              </p>
            ) : (
              <div className="space-y-3">
                {quotations.map(q => {
                  const qMeta = QUOTATION_STATUS_META[q.status] || QUOTATION_STATUS_META.SUBMITTED
                  return (
                    <div key={q.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4 hover:bg-slate-50/60 transition">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 font-bold text-sm">
                          {q.supplierCompanyName?.[0] || 'S'}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">{q.supplierCompanyName}</p>
                          <p className="text-xs text-slate-400 font-mono">{q.referenceNumber}</p>
                          <div className="mt-1 flex gap-3 text-xs text-slate-500">
                            <span>{q.price} {q.currency}</span>
                            {q.deliveryTimeDays && <span>Livraison: {q.deliveryTimeDays}j</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${qMeta.classes}`}>
                          {qMeta.label}
                        </span>
                        {q.status === 'SUBMITTED' && rfq.status === 'PUBLISHED' && (
                          <button
                            onClick={() => openReview(q)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800"
                          >
                            <CheckCircle2 size={13} />
                            Évaluer
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Modal review */}
        {showReview && selectedQuotation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Évaluer l'offre</h2>
                <button
                  onClick={() => { setShowReview(false); setError(null) }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mb-4 rounded-xl bg-slate-50 p-4">
                <p className="font-medium text-slate-800">{selectedQuotation.supplierCompanyName}</p>
                <p className="text-sm text-slate-500 mt-1">
                  {selectedQuotation.price} {selectedQuotation.currency} — Livraison {selectedQuotation.deliveryTimeDays}j
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setReviewDecision('ACCEPTED')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium transition ${
                      reviewDecision === 'ACCEPTED'
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 text-slate-500 hover:border-emerald-300'
                    }`}
                  >
                    <CheckCircle2 size={14} />
                    Accepter
                  </button>
                  <button
                    onClick={() => setReviewDecision('REJECTED')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium transition ${
                      reviewDecision === 'REJECTED'
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-slate-200 text-slate-500 hover:border-rose-300'
                    }`}
                  >
                    <X size={14} />
                    Rejeter
                  </button>
                </div>

                {reviewDecision === 'REJECTED' && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Raison *</label>
                    <textarea
                      value={rejectionReason}
                      onChange={e => setRejectionReason(e.target.value)}
                      rows={3}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                      placeholder="Raison du rejet..."
                    />
                  </div>
                )}

                {error && (
                  <p className="flex items-center gap-1.5 text-sm text-rose-600">
                    <AlertCircle size={14} />
                    {error}
                  </p>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => { setShowReview(false); setError(null) }}
                  className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleReview}
                  disabled={submitting}
                  className="flex-1 rounded-lg bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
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
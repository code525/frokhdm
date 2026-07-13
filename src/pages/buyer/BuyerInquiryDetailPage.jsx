import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  ArrowLeft, Send, X, Package, MapPin, Truck,
  ShieldCheck, CalendarDays, Tag, AlertCircle,
  Loader2, FileText, CheckCircle2, Inbox
} from 'lucide-react'

const STATUS_META = {
  DRAFT:                  { label: 'Brouillon', dot: 'bg-slate-400',   classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED:              { label: 'Soumis',    dot: 'bg-amber-500',   classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  APPROVED:               { label: 'Approuvé',  dot: 'bg-emerald-500', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:               { label: 'Rejeté',    dot: 'bg-rose-500',    classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  FORWARDED_TO_SUPPLIERS: { label: 'Transmis',  dot: 'bg-violet-500',  classes: 'bg-violet-50 text-violet-700 ring-violet-200' },
  AWARDED:                { label: 'Attribué',  dot: 'bg-indigo-500',  classes: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  CANCELLED:              { label: 'Annulé',    dot: 'bg-slate-300',   classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
}

const QUOTATION_STATUS_META = {
  DRAFT:     { label: 'Brouillon', classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED: { label: 'Reçue',     classes: 'bg-blue-50 text-blue-700 ring-blue-200' },
  ACCEPTED:  { label: 'Acceptée',  classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:  { label: 'Rejetée',   classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  WITHDRAWN: { label: 'Retirée',   classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
}

// Toujours affiché, avec un fallback "Non renseigné" — évite une grille
// à trous quand certains champs du formulaire sont absents.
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

export default function BuyerInquiryDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [inquiry, setInquiry]     = useState(null)
  const [quotations, setQuotations] = useState([])
  const [loading, setLoading]     = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]         = useState(null)

  const [showReview, setShowReview]           = useState(false)
  const [selectedQuotation, setSelectedQuotation] = useState(null)
  const [reviewDecision, setReviewDecision]   = useState('ACCEPTED')
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => { fetchData() }, [id])

  const fetchData = async () => {
    try {
      const [inqRes, quotRes] = await Promise.all([
        api.get(`/inquiries/${id}`),
        api.get(`/quotations/by-inquiry/${id}?size=20`).catch(() => ({ data: { data: { content: [] } } }))
      ])
      setInquiry(inqRes.data.data)
      setQuotations(quotRes.data.data.content || [])
    } catch (e) {
      setError('Inquiry introuvable')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await api.post(`/inquiries/${id}/submit`)
      fetchData()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = async () => {
    if (!confirm('Annuler cette inquiry ?')) return
    setSubmitting(true)
    try {
      await api.post(`/inquiries/${id}/cancel`)
      navigate('/buyer/inquiries')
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

  const openReview = (q) => {
    setSelectedQuotation(q)
    setReviewDecision('ACCEPTED')
    setRejectionReason('')
    setError(null)
    setShowReview(true)
  }

  if (loading) return (
    <Layout>
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-400">
        <Loader2 size={20} className="animate-spin text-[#0B1E39]" />
        <p className="text-sm">Chargement de l'inquiry...</p>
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

  const meta = STATUS_META[inquiry.status] || STATUS_META.DRAFT

  return (
    <Layout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/buyer/inquiries')}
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
                  {inquiry.title}
                </h1>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.classes}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                  {meta.label}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-xs text-slate-400">{inquiry.referenceNumber}</p>
            </div>
          </div>

          <div className="flex gap-2">
            {inquiry.status === 'DRAFT' && (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1E39] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B1E39]/90 disabled:opacity-50 transition"
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                Soumettre
              </button>
            )}
            {(inquiry.status === 'DRAFT' || inquiry.status === 'SUBMITTED') && (
              <button
                onClick={handleCancel}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2 text-sm font-medium text-rose-500 hover:bg-rose-50 disabled:opacity-50 transition"
              >
                <X size={14} />
                Annuler
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {inquiry.status === 'REJECTED' && inquiry.rejectionReason && (
          <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <p className="font-medium mb-1">Raison du rejet</p>
            <p>{inquiry.rejectionReason}</p>
          </div>
        )}

        {/* Infos */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Informations générales</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoRow icon={Package} label="Produit" value={inquiry.product?.name} />
              <InfoRow icon={Tag} label="Catégorie" value={inquiry.product?.category} />
              <InfoRow icon={CalendarDays} label="Créé le" value={new Date(inquiry.createdAt).toLocaleDateString('fr-FR')} />
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Détails logistiques</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoRow
                icon={Package}
                label="Quantité"
                value={inquiry.form?.quantity ? `${inquiry.form.quantity} ${inquiry.form.unitOfMeasure || ''}`.trim() : null}
              />
              <InfoRow
                icon={MapPin}
                label="Destination"
                value={
                  inquiry.form?.destinationCountry
                    ? [inquiry.form.destinationCity, inquiry.form.destinationCountry].filter(Boolean).join(' — ')
                    : null
                }
              />
              <InfoRow icon={Truck} label="Incoterms" value={inquiry.form?.incoterms} />
              <InfoRow icon={ShieldCheck} label="Certifications" value={inquiry.form?.certifications} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <FileText size={15} className="text-slate-400" />
            Description
          </h2>
          {inquiry.description ? (
            <p className="text-sm leading-relaxed text-slate-600">{inquiry.description}</p>
          ) : (
            <p className="text-sm text-slate-300 italic">Aucune description fournie</p>
          )}
        </div>

        {/* Quotations reçues */}
        {(inquiry.status === 'FORWARDED_TO_SUPPLIERS' || inquiry.status === 'AWARDED') && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">
              Offres reçues ({quotations.length})
            </h2>

            {quotations.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-slate-400">
                <Inbox size={24} strokeWidth={1.6} />
                <p className="text-sm">Aucune offre reçue pour le moment</p>
              </div>
            ) : (
              <div className="space-y-3">
                {quotations.map(q => {
                  const qMeta = QUOTATION_STATUS_META[q.status] || QUOTATION_STATUS_META.SUBMITTED
                  return (
                    <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 hover:bg-slate-50/60 transition">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B1E39]/5 text-[#0B1E39] font-bold text-sm shrink-0">
                          {q.supplierCompanyName?.[0] || 'S'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 truncate">{q.supplierCompanyName}</p>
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
                        {q.status === 'SUBMITTED' && inquiry.status === 'FORWARDED_TO_SUPPLIERS' && (
                          <button
                            onClick={() => openReview(q)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E39] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0B1E39]/90 transition"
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
                <h2 className="text-base font-semibold text-slate-900" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
                  Évaluer l'offre
                </h2>
                <button onClick={() => { setShowReview(false); setError(null) }} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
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
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-sm font-medium transition ${
                      reviewDecision === 'ACCEPTED'
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 text-slate-500 hover:border-emerald-300'
                    }`}
                  >
                    <CheckCircle2 size={14} /> Accepter
                  </button>
                  <button
                    onClick={() => setReviewDecision('REJECTED')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-sm font-medium transition ${
                      reviewDecision === 'REJECTED'
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-slate-200 text-slate-500 hover:border-rose-300'
                    }`}
                  >
                    <X size={14} /> Rejeter
                  </button>
                </div>

                {reviewDecision === 'REJECTED' && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Raison *</label>
                    <textarea
                      value={rejectionReason}
                      onChange={e => setRejectionReason(e.target.value)}
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                      placeholder="Raison du rejet..."
                    />
                  </div>
                )}

                {error && (
                  <p className="flex items-center gap-1.5 text-sm text-rose-600">
                    <AlertCircle size={14} /> {error}
                  </p>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => { setShowReview(false); setError(null) }}
                  className="flex-1 rounded-xl border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleReview}
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-[#0B1E39] py-2 text-sm font-medium text-white hover:bg-[#0B1E39]/90 disabled:opacity-50"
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
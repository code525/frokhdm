import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  ArrowLeft,
  Sparkles,
  Send,
  Building2,
  Package,
  Tag,
  Flag,
  CalendarDays,
  MapPin,
  Truck,
  ShieldCheck,
  X,
  Check,
  Loader2,
  AlertCircle,
  FileText,
} from 'lucide-react'

// NOTE: requires `lucide-react` (very likely already in this stack alongside Tailwind).

const STATUS_META = {
  DRAFT:              { label: 'Brouillon',      dot: 'bg-slate-400',   classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED:          { label: 'Soumis',         dot: 'bg-amber-500',   classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  UNDER_ADMIN_REVIEW: { label: 'En revue',       dot: 'bg-sky-500',     classes: 'bg-sky-50 text-sky-700 ring-sky-200' },
  APPROVED:           { label: 'Approuvé',       dot: 'bg-emerald-500', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:           { label: 'Rejeté',         dot: 'bg-rose-500',    classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  PUBLISHED:          { label: 'Publié',         dot: 'bg-violet-500',  classes: 'bg-violet-50 text-violet-700 ring-violet-200' },
  AWARDED:            { label: 'Attribué',       dot: 'bg-indigo-500',  classes: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  CANCELLED:          { label: 'Annulé',         dot: 'bg-slate-300',   classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
}

function StatusPill({ status }) {
  const meta = STATUS_META[status] || STATUS_META.DRAFT
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.classes}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  )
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

function SkeletonBlock() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-64 rounded-lg bg-slate-100" />
      <div className="grid grid-cols-2 gap-6">
        <div className="h-48 rounded-2xl bg-slate-100" />
        <div className="h-48 rounded-2xl bg-slate-100" />
      </div>
    </div>
  )
}

export default function AdminRfqDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [rfq, setRfq]               = useState(null)
  const [loading, setLoading]       = useState(true)
  const [matching, setMatching]     = useState([])
  const [matchLoading, setMatchLoading] = useState(false)

  // Validation form
  const [showValidate, setShowValidate]   = useState(false)
  const [decision, setDecision]           = useState('APPROVED')
  const [rejectionReason, setRejectionReason] = useState('')
  const [adminNotes, setAdminNotes]       = useState('')
  const [submitting, setSubmitting]       = useState(false)
  const [error, setError]                 = useState(null)

  useEffect(() => {
    fetchRfq()
  }, [id])

  const fetchRfq = async () => {
    try {
      const res = await api.get(`/rfqs/${id}`)
      setRfq(res.data.data)
    } catch (e) {
      setError('RFQ introuvable')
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
      await api.post(`/rfqs/${id}/validate`, {
        decision,
        rejectionReason: decision === 'REJECTED' ? rejectionReason : null,
        adminNotes: adminNotes || null,
      })
      setShowValidate(false)
      fetchRfq()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur lors de la validation')
    } finally {
      setSubmitting(false)
    }
  }

  const handlePublish = async () => {
    setSubmitting(true)
    try {
      await api.post(`/rfqs/${id}/publish`)
      fetchRfq()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  const handleMatch = async () => {
    setMatchLoading(true)
    try {
      const res = await api.get(`/rfqs/${id}/match`)
      setMatching(res.data.data)
    } catch (e) {
      setError('Erreur lors du matching')
    } finally {
      setMatchLoading(false)
    }
  }

  const handlePublishToSupplier = async (supplierId) => {
    setSubmitting(true)
    try {
      await api.post(`/rfqs/${id}/publish-to/${supplierId}`)
      fetchRfq()
      setMatching([])
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <Layout>
      <SkeletonBlock />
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
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin/rfqs')}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-semibold tracking-tight text-slate-900">{rfq.title}</h1>
                <StatusPill status={rfq.status} />
              </div>
              <p className="mt-0.5 font-mono text-xs text-slate-400">{rfq.referenceNumber}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            {rfq.status === 'SUBMITTED' && (
        <>
          <button
            onClick={() => { setDecision('APPROVED'); setShowValidate(true) }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Check size={15} />
            Approuver
          </button>
          <button
            onClick={() => { setDecision('REJECTED'); setShowValidate(true) }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-rose-700"
          >
            <X size={15} />
            Rejeter
          </button>
        </>
      )}
            {rfq.status === 'APPROVED' && (
              <>
                <button
                  onClick={handleMatch}
                  disabled={matchLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-50"
                >
                  {matchLoading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
                  {matchLoading ? 'Analyse...' : 'Matching IA'}
                </button>
                <button
                  onClick={handlePublish}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Send size={15} />
                  Publier
                </button>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} className="shrink-0" />
            {error}
          </div>
        )}

        {/* Infos RFQ */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Informations générales</h2>
            <div className="grid grid-cols-2 gap-5">
              <InfoRow icon={Building2} label="Buyer" value={rfq.buyer?.companyName || rfq.buyer?.email} />
              <InfoRow icon={Package} label="Produit" value={rfq.productName} />
              <InfoRow icon={Tag} label="Catégorie" value={rfq.productCategory} />
              <InfoRow icon={Flag} label="Priorité" value={rfq.priority} />
              <InfoRow
                icon={CalendarDays}
                label="Créé le"
                value={new Date(rfq.createdAt).toLocaleDateString('fr-FR')}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Détails de la demande</h2>
            <div className="grid grid-cols-2 gap-5">
              {rfq.form?.quantity && (
                <InfoRow
                  icon={Package}
                  label="Quantité"
                  value={`${rfq.form.quantity} ${rfq.form.unitOfMeasure || ''}`}
                />
              )}
              {rfq.form?.destinationCountry && (
                <InfoRow
                  icon={MapPin}
                  label="Destination"
                  value={`${rfq.form.destinationCountry} — ${rfq.form.destinationCity}`}
                />
              )}
              {rfq.form?.incoterms && (
                <InfoRow icon={Truck} label="Incoterms" value={rfq.form.incoterms} />
              )}
              {rfq.form?.certifications && (
                <InfoRow icon={ShieldCheck} label="Certifications" value={rfq.form.certifications} />
              )}
              {rfq.form?.desiredDeliveryDate && (
                <InfoRow
                  icon={CalendarDays}
                  label="Livraison souhaitée"
                  value={new Date(rfq.form.desiredDeliveryDate).toLocaleDateString('fr-FR')}
                />
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {rfq.description && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileText size={15} className="text-slate-400" />
              Description
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{rfq.description}</p>
          </div>
        )}

        {/* Matching IA */}
        {matching.length > 0 && (
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Sparkles size={15} className="text-violet-500" />
              Top {matching.length} fournisseurs recommandés
            </h2>
            <div className="space-y-3">
              {matching.map((supplier, index) => (
                <div
                  key={supplier.supplierId}
                  className={`relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-xl border p-4 transition hover:border-slate-200 hover:bg-slate-50/60 ${
                    index === 0 ? 'border-violet-200 bg-violet-50/30' : 'border-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        index === 0
                          ? 'bg-violet-600 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800">{supplier.companyName}</p>
                      <p className="truncate text-xs text-slate-400">{supplier.supplierEmail}</p>
                      <div className="mt-1.5 flex gap-3 text-xs text-slate-500">
                        <span>Métier <span className="font-medium text-slate-700">{supplier.businessScore}%</span></span>
                        <span>Sémantique <span className="font-medium text-slate-700">{supplier.semanticScore}%</span></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-mono text-lg font-bold text-slate-900">{supplier.totalScore}%</div>
                      <div className="mt-1 h-1.5 w-24 rounded-full bg-slate-100">
                        <div
                          className="h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                          style={{ width: `${supplier.totalScore}%` }}
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => handlePublishToSupplier(supplier.supplierId)}
                      disabled={submitting}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
                    >
                      <Send size={13} />
                      Publier
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Modal validation */}
        {showValidate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Valider le RFQ</h2>
                <button
                  onClick={() => { setShowValidate(false); setError(null) }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Décision</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setDecision('APPROVED')}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium transition ${
                        decision === 'APPROVED'
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-200 text-slate-500 hover:border-emerald-300 hover:text-emerald-600'
                      }`}
                    >
                      <Check size={14} />
                      Approuver
                    </button>
                    <button
                      onClick={() => setDecision('REJECTED')}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium transition ${
                        decision === 'REJECTED'
                          ? 'border-rose-600 bg-rose-600 text-white'
                          : 'border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-600'
                      }`}
                    >
                      <X size={14} />
                      Rejeter
                    </button>
                  </div>
                </div>

                {decision === 'REJECTED' && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Raison du rejet *
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      rows={3}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-300"
                      placeholder="Expliquez la raison du rejet..."
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Notes admin <span className="font-normal text-slate-400">(optionnel)</span>
                  </label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
                    placeholder="Notes internes..."
                  />
                </div>

                {error && (
                  <p className="flex items-center gap-1.5 text-sm text-rose-600">
                    <AlertCircle size={14} />
                    {error}
                  </p>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => { setShowValidate(false); setError(null) }}
                  className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleValidate}
                  disabled={submitting}
                  className="flex-1 rounded-lg bg-slate-900 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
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
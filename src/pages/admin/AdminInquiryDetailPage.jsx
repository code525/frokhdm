import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  ArrowLeft, ShieldCheck, Send, Package, Tag,
  CalendarDays, Building2, AlertCircle, Loader2,
  FileText, Check, X, MapPin, Truck, ShieldCheck as CertIcon
} from 'lucide-react'

const STATUS_META = {
  DRAFT:                  { label: 'Brouillon', dot: 'bg-slate-400',   classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED:              { label: 'Soumis',    dot: 'bg-amber-500',   classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  UNDER_ADMIN_REVIEW:     { label: 'En révision',dot: 'bg-amber-500',   classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  APPROVED:               { label: 'Approuvé',  dot: 'bg-emerald-500', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:               { label: 'Rejeté',    dot: 'bg-rose-500',    classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  FORWARDED_TO_SUPPLIERS: { label: 'Transmis',  dot: 'bg-violet-500',  classes: 'bg-violet-50 text-violet-700 ring-violet-200' },
  AWARDED:                { label: 'Attribué',  dot: 'bg-indigo-500',  classes: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  CANCELLED:              { label: 'Annulé',    dot: 'bg-slate-300',   classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
}

// Toujours affiché, fallback "Non renseigné" — grille jamais à trous.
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

export default function AdminInquiryDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [inquiry, setInquiry]   = useState(null)
  const [loading, setLoading]   = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]       = useState(null)

  const [showValidate, setShowValidate]     = useState(false)
  const [decision, setDecision]             = useState('APPROVED')
  const [rejectionReason, setRejectionReason] = useState('')
  const [adminNotes, setAdminNotes]         = useState('')

  useEffect(() => { fetchInquiry() }, [id])

  const fetchInquiry = async () => {
    try {
      const res = await api.get(`/inquiries/${id}`)
      setInquiry(res.data.data)
    } catch (e) {
      setError('Inquiry introuvable')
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
      await api.post(`/inquiries/${id}/validate`, {
        decision,
        rejectionReason: decision === 'REJECTED' ? rejectionReason : null,
        adminNotes: adminNotes || null,
      })
      setShowValidate(false)
      fetchInquiry()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  const handleForward = async () => {
    setSubmitting(true)
    try {
      await api.post(`/inquiries/${id}/forward`)
      fetchInquiry()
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
  const buyerName = inquiry.buyer?.companyName || `${inquiry.buyer?.firstName || ''} ${inquiry.buyer?.lastName || ''}`.trim()

  return (
    <Layout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin/inquiries')}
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
            {(inquiry.status === 'SUBMITTED' || inquiry.status === 'UNDER_ADMIN_REVIEW') && (
              <button
                onClick={() => setShowValidate(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1E39] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B1E39]/90 transition"
              >
                <ShieldCheck size={15} />
                Valider
              </button>
            )}
            {inquiry.status === 'APPROVED' && (
              <button
                onClick={handleForward}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50 transition"
              >
                <Send size={15} />
                Transmettre aux fournisseurs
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

        {inquiry.adminNotes && (
          <div className="rounded-xl bg-[#0B1E39]/5 px-4 py-3 text-sm text-slate-600">
            <p className="font-medium text-slate-700 mb-1">Notes admin</p>
            <p>{inquiry.adminNotes}</p>
          </div>
        )}

        {/* Infos */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Informations générales</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoRow icon={Building2} label="Buyer" value={buyerName || inquiry.buyer?.email} />
              <InfoRow icon={Package} label="Produit" value={inquiry.product?.name} />
              <InfoRow icon={Tag} label="Catégorie" value={inquiry.product?.category} />
              <InfoRow icon={Truck} label="Fournisseur produit" value={inquiry.product?.supplierCompanyName} />
              <InfoRow icon={CalendarDays} label="Créé le" value={new Date(inquiry.createdAt).toLocaleDateString('fr-FR')} />
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="mb-5 text-sm font-semibold text-slate-700">Détails de la demande</h2>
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
              <InfoRow icon={CertIcon} label="Certifications" value={inquiry.form?.certifications} />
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

        {/* Modal validation */}
        {showValidate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
                  Valider l'Inquiry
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

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Notes admin <span className="font-normal text-slate-400">(optionnel)</span>
                  </label>
                  <textarea
                    value={adminNotes}
                    onChange={e => setAdminNotes(e.target.value)}
                    rows={2}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  />
                </div>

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
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  Search, Filter, Eye, Loader2, Pencil, Trash2, X,
  AlertCircle, ClipboardList, FileQuestion, Save
} from 'lucide-react'

const STATUS_META = {
  DRAFT:                  { label: 'Brouillon', dot: 'bg-slate-400',   classes: 'bg-slate-50 text-slate-600 ring-slate-200' },
  SUBMITTED:              { label: 'Soumis',    dot: 'bg-amber-500',   classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  UNDER_ADMIN_REVIEW:     { label: 'En revue',  dot: 'bg-sky-500',     classes: 'bg-sky-50 text-sky-700 ring-sky-200' },
  APPROVED:               { label: 'Approuvé',  dot: 'bg-emerald-500', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED:               { label: 'Rejeté',    dot: 'bg-rose-500',    classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  FORWARDED_TO_SUPPLIERS: { label: 'Transmis',  dot: 'bg-violet-500',  classes: 'bg-violet-50 text-violet-700 ring-violet-200' },
  AWARDED:                { label: 'Attribué',  dot: 'bg-indigo-500',  classes: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
  CANCELLED:              { label: 'Annulé',    dot: 'bg-slate-300',   classes: 'bg-slate-50 text-slate-400 ring-slate-200' },
}

// Un admin ne peut modifier/supprimer que si le backend l'autorise
// réellement (InquiryServiceImpl.update / .delete) — évite d'afficher
// un bouton qui renverra toujours une erreur 400.
const canEdit   = (status) => status === 'DRAFT' || status === 'REJECTED'
const canDelete = (status) => status === 'DRAFT' || status === 'REJECTED' || status === 'CANCELLED'

const emptyEditForm = {
  title: '',
  description: '',
  quantity: '',
  unitOfMeasure: '',
  incoterms: '',
  destinationCountry: '',
  destinationCity: '',
  shippingMethod: '',
  certifications: '',
  additionalRequirements: '',
}

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [status, setStatus]       = useState('')
  const navigate = useNavigate()

  const [editTarget, setEditTarget]   = useState(null) // { id, referenceNumber }
  const [editForm, setEditForm]       = useState(emptyEditForm)
  const [editLoading, setEditLoading] = useState(false)
  const [editSubmitting, setEditSubmitting] = useState(false)
  const [editError, setEditError]     = useState(null)

  const [deleteTarget, setDeleteTarget]   = useState(null) // { id, referenceNumber }
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)
  const [deleteError, setDeleteError]     = useState(null)

  const fetchInquiries = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (status) params.append('status', status)
      params.append('size', '20')
      const res = await api.get(`/inquiries?${params}`)
      setInquiries(res.data.data.content)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchInquiries() }, [search, status])

  const openEdit = async (inq) => {
    setEditTarget({ id: inq.id, referenceNumber: inq.referenceNumber })
    setEditError(null)
    setEditLoading(true)
    try {
      const res = await api.get(`/inquiries/${inq.id}`)
      const full = res.data.data
      setEditForm({
        title:                  full.title || '',
        description:            full.description || '',
        quantity:               full.form?.quantity || '',
        unitOfMeasure:          full.form?.unitOfMeasure || '',
        incoterms:              full.form?.incoterms || '',
        destinationCountry:     full.form?.destinationCountry || '',
        destinationCity:        full.form?.destinationCity || '',
        shippingMethod:         full.form?.shippingMethod || '',
        certifications:         full.form?.certifications || '',
        additionalRequirements: full.form?.additionalRequirements || '',
      })
    } catch (e) {
      setEditError("Impossible de charger l'inquiry")
    } finally {
      setEditLoading(false)
    }
  }

  const closeEdit = () => {
    setEditTarget(null)
    setEditForm(emptyEditForm)
    setEditError(null)
  }

  const submitEdit = async (e) => {
    e.preventDefault()
    setEditSubmitting(true)
    setEditError(null)
    try {
      await api.put(`/inquiries/${editTarget.id}`, {
        title:       editForm.title,
        description: editForm.description || null,
        form: {
          quantity:               editForm.quantity ? parseFloat(editForm.quantity) : null,
          unitOfMeasure:          editForm.unitOfMeasure || null,
          incoterms:              editForm.incoterms || null,
          destinationCountry:     editForm.destinationCountry || null,
          destinationCity:        editForm.destinationCity || null,
          shippingMethod:         editForm.shippingMethod || null,
          certifications:         editForm.certifications || null,
          additionalRequirements: editForm.additionalRequirements || null,
        },
      })
      closeEdit()
      fetchInquiries()
    } catch (e) {
      setEditError(e.response?.data?.message || 'Erreur lors de la modification')
    } finally {
      setEditSubmitting(false)
    }
  }

  const confirmDelete = async () => {
    setDeleteSubmitting(true)
    setDeleteError(null)
    try {
      await api.delete(`/inquiries/${deleteTarget.id}`)
      setDeleteTarget(null)
      fetchInquiries()
    } catch (e) {
      setDeleteError(e.response?.data?.message || 'Erreur lors de la suppression')
    } finally {
      setDeleteSubmitting(false)
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-[#0B1E39]/5 text-[#0B1E39] flex items-center justify-center shrink-0">
            <ClipboardList size={18} />
          </span>
          <div>
            <h1
              className="text-xl font-semibold tracking-tight text-slate-900"
              style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
            >
              Gestion des Inquiries
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              <span className="font-medium text-[#0B1E39]">{inquiries.length}</span> résultat(s)
            </p>
          </div>
        </div>

        {/* Filtres */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 sm:max-w-sm">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
            />
          </div>
          <div className="relative sm:w-56">
            <Filter size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition appearance-none"
            >
              <option value="">Tous les statuts</option>
              <option value="SUBMITTED">Soumis</option>
              <option value="UNDER_ADMIN_REVIEW">En revue</option>
              <option value="APPROVED">Approuvé</option>
              <option value="REJECTED">Rejeté</option>
              <option value="FORWARDED_TO_SUPPLIERS">Transmis</option>
              <option value="AWARDED">Attribué</option>
              <option value="CANCELLED">Annulé</option>
            </select>
          </div>
        </div>

        {/* Tableau */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-400">
            <Loader2 size={20} className="animate-spin text-[#0B1E39]" />
            <p className="text-sm">Chargement des inquiries...</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Référence</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Titre</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Buyer</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Produit</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Statut</th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Date</th>
                    <th className="px-5 py-3.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {inquiries.map(inq => {
                    const meta = STATUS_META[inq.status] || STATUS_META.DRAFT
                    return (
                      <tr key={inq.id} className="hover:bg-slate-50/60 transition">
                        <td className="px-5 py-4 font-mono text-xs text-slate-400">{inq.referenceNumber}</td>
                        <td className="px-5 py-4 font-medium text-slate-800">{inq.title}</td>
                        <td className="px-5 py-4 text-slate-500">{inq.buyerCompanyName || inq.buyerEmail}</td>
                        <td className="px-5 py-4 text-slate-500">{inq.productName}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.classes}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-400">
                          {new Date(inq.createdAt).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => navigate(`/admin/inquiries/${inq.id}`)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-[#0B1E39]/5 hover:text-[#0B1E39] transition"
                              title="Voir"
                            >
                              <Eye size={13} />
                            </button>
                            {canEdit(inq.status) && (
                              <button
                                onClick={() => openEdit(inq)}
                                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-[#0B1E39]/5 hover:text-[#0B1E39] transition"
                                title="Modifier"
                              >
                                <Pencil size={13} />
                              </button>
                            )}
                            {canDelete(inq.status) && (
                              <button
                                onClick={() => { setDeleteTarget(inq); setDeleteError(null) }}
                                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                                title="Supprimer"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {inquiries.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-20">
                        <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                          <FileQuestion size={26} strokeWidth={1.6} />
                          <p className="text-sm">Aucune inquiry trouvée</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal édition */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg my-8 rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
                  Modifier l'inquiry
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{editTarget.referenceNumber}</p>
              </div>
              <button onClick={closeEdit} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
                <X size={15} />
              </button>
            </div>

            {editLoading ? (
              <div className="flex items-center justify-center py-16 text-slate-400">
                <Loader2 size={18} className="animate-spin text-[#0B1E39]" />
              </div>
            ) : (
              <form onSubmit={submitEdit} className="space-y-4">
                {editError && (
                  <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
                    <AlertCircle size={15} />
                    {editError}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Titre *</label>
                  <input
                    required
                    value={editForm.title}
                    onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                    rows={2}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Quantité</label>
                    <input
                      type="number"
                      value={editForm.quantity}
                      onChange={e => setEditForm(f => ({ ...f, quantity: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Unité</label>
                    <input
                      value={editForm.unitOfMeasure}
                      onChange={e => setEditForm(f => ({ ...f, unitOfMeasure: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Pays destination</label>
                    <input
                      value={editForm.destinationCountry}
                      onChange={e => setEditForm(f => ({ ...f, destinationCountry: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Ville</label>
                    <input
                      value={editForm.destinationCity}
                      onChange={e => setEditForm(f => ({ ...f, destinationCity: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Incoterms</label>
                    <input
                      value={editForm.incoterms}
                      onChange={e => setEditForm(f => ({ ...f, incoterms: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Transport</label>
                    <input
                      value={editForm.shippingMethod}
                      onChange={e => setEditForm(f => ({ ...f, shippingMethod: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Certifications</label>
                  <input
                    value={editForm.certifications}
                    onChange={e => setEditForm(f => ({ ...f, certifications: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Exigences additionnelles</label>
                  <textarea
                    value={editForm.additionalRequirements}
                    onChange={e => setEditForm(f => ({ ...f, additionalRequirements: e.target.value }))}
                    rows={2}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={closeEdit}
                    className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={editSubmitting}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1E39] py-2.5 text-sm font-medium text-white hover:bg-[#0B1E39]/90 disabled:opacity-50 transition"
                  >
                    {editSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    {editSubmitting ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal suppression */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100">
            <div className="flex items-center gap-3 mb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600 shrink-0">
                <Trash2 size={17} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Supprimer l'inquiry ?</h2>
                <p className="text-xs text-slate-400 font-mono">{deleteTarget.referenceNumber}</p>
              </div>
            </div>

            <p className="text-sm text-slate-500 mb-4">
              Cette action est irréversible. L'inquiry "{deleteTarget.title}" sera définitivement supprimée.
            </p>

            {deleteError && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100 mb-4">
                <AlertCircle size={15} />
                {deleteError}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteSubmitting}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50 transition"
              >
                {deleteSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                {deleteSubmitting ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
import { useEffect, useState } from 'react'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react'

/*
  IMPORTANT — endpoint à ajouter côté back :
  Le UserController fourni n'expose que :
    GET  /users/me        (lecture du profil courant)
    PUT  /users/{id}      (réservé ADMIN)
  Il n'y a donc aucun moyen pour un BUYER de modifier son propre profil.
  Cette page appelle PUT /users/me en supposant l'ajout d'un endpoint
  self-service équivalent (même logique que /me en GET, mais en écriture,
  sans @PreAuthorize("hasRole('ADMIN')")). Si tu préfères un autre chemin
  (ex. /users/me/update) ou un DTO différent d'UpdateUserRequest, dis-le
  moi et j'ajuste l'appel.

  Champs supposés dans UserResponse : id, firstName, lastName, email,
  phone, companyName, role, status, createdAt. Ajuste si les noms
  diffèrent.
*/

const statusStyles = {
  ACTIVE:   { label: 'Compte actif',    className: 'bg-emerald-50 text-emerald-700' },
  PENDING:  { label: 'En attente',      className: 'bg-[#D9A441]/15 text-[#8a6416]' },
  INACTIVE: { label: 'Compte inactif',  className: 'bg-slate-100 text-slate-500' },
  SUSPENDED:{ label: 'Compte suspendu', className: 'bg-rose-50 text-rose-600' },
}

function formatDate(dateInput) {
  if (!dateInput) return '—'
  return new Date(dateInput).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function BuyerProfilePage() {
  const [loading, setLoading]       = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]           = useState(null)
  const [success, setSuccess]       = useState(false)
  const [account, setAccount]       = useState(null)

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    companyName: '',
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    setLoading(true)
    try {
      const res = await api.get('/users/me')
      const u = res.data.data
      setAccount(u)
      setForm({
        firstName:   u.firstName || '',
        lastName:    u.lastName || '',
        phoneNumber: u.phoneNumber || '',
        companyName: u.companyName || '',
      })
    } catch (e) {
      setError("Impossible de charger votre profil")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(false)
    try {
      const payload = {
        firstName:   form.firstName,
        lastName:    form.lastName,
        phoneNumber: form.phoneNumber ? form.phoneNumber.replace(/\s+/g, '') : null,
        companyName: form.companyName || null,
      }
      await api.put('/users/me', payload)
      setSuccess(true)
      fetchProfile()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur lors de la mise à jour')
    } finally {
      setSubmitting(false)
    }
  }

  const initials = `${form.firstName?.[0] || ''}${form.lastName?.[0] || ''}`.toUpperCase() || 'A'
  const status = statusStyles[account?.status] || statusStyles.ACTIVE

  if (loading) return (
    <Layout>
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-400">
        <Loader2 size={22} className="animate-spin text-[#0B1E39]" />
        <p className="text-sm">Chargement de votre profil...</p>
      </div>
    </Layout>
  )

  return (
    <Layout>
      <div className="mx-auto max-w-2xl space-y-6 pb-10">
        {/* En-tête */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0B1E39] text-[#D9A441] flex items-center justify-center font-semibold text-sm shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className="text-xl font-semibold tracking-tight text-slate-900"
                style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
              >
                Mon Profil Acheteur
              </h1>
              <span className={`inline-flex items-center gap-1 rounded-full text-[11px] font-medium px-2.5 py-1 ${status.className}`}>
                <CheckCircle2 size={11} />
                {status.label}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Ces informations sont utilisées pour vos RFQs et échanges avec les fournisseurs.
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} className="shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 ring-1 ring-inset ring-emerald-100">
            <CheckCircle2 size={15} className="shrink-0" />
            Profil mis à jour avec succès !
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Informations personnelles */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <header className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#0B1E39]/5 text-[#0B1E39] flex items-center justify-center shrink-0">
                <User size={14} />
              </span>
              <h2 className="text-sm font-semibold text-slate-700">Informations personnelles</h2>
            </header>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Prénom *</label>
                <input
                  required
                  value={form.firstName}
                  onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="Yassine"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Nom *</label>
                <input
                  required
                  value={form.lastName}
                  onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="El Amrani"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Phone size={13} className="text-slate-400" />
                Téléphone
                </label>
                <input
                type="tel"
                value={form.phoneNumber}
                onChange={e => setForm(p => ({ ...p, phoneNumber: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                placeholder="+212 6 00 00 00 00"
                />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Building2 size={13} className="text-slate-400" />
                Entreprise
              </label>
              <input
                value={form.companyName}
                onChange={e => setForm(p => ({ ...p, companyName: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                placeholder="Nom de votre société"
              />
            </div>
          </section>

          {/* Informations du compte (lecture seule) */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <header className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#0B1E39]/5 text-[#0B1E39] flex items-center justify-center shrink-0">
                <ShieldCheck size={14} />
              </span>
              <h2 className="text-sm font-semibold text-slate-700">Informations du compte</h2>
            </header>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3">
                <Mail size={15} className="text-slate-400 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400">Email</p>
                  <p className="text-sm text-slate-700 truncate">{account?.email || '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3">
                <Calendar size={15} className="text-slate-400 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400">Membre depuis</p>
                  <p className="text-sm text-slate-700">{formatDate(account?.createdAt)}</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400">
              Pour changer votre email ou votre mot de passe, contactez un administrateur.
            </p>
          </section>

          {/* Barre d'action */}
          <div className="sticky bottom-4 z-10">
            <div className="rounded-2xl bg-white/90 backdrop-blur border border-slate-200 shadow-lg px-4 py-3 flex items-center justify-between gap-3">
              <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck size={14} className="text-[#0B1E39]" />
                Vos informations restent privées, visibles uniquement par les administrateurs.
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1E39] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B1E39]/90 disabled:opacity-50 transition"
              >
                {submitting ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {submitting ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  )
}
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/*
  Hypothèses à ajuster si besoin, pour matcher exactement ton RegisterRequest :
  - Le payload envoyé est : { firstName, lastName, email, password, role,
    companyName, phone }
  - useAuth() expose une fonction register(payload) qui retourne le rôle
    créé (comme le fait déjà login()).
  - L'inscription ADMIN n'est volontairement PAS proposée ici : dans la
    plupart des systèmes, un admin est créé par un autre admin (ou en base),
    pas via un formulaire public. Si tu veux quand même l'exposer, il suffit
    d'ajouter un 3e onglet identique à BUYER/SUPPLIER.
*/

const MailIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
    <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11Z" strokeLinecap="round" strokeLinejoin="round" />
    <path d="m3.5 6 8.5 6.5L20.5 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const LockIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
    <rect x="4.5" y="10.5" width="15" height="9.5" rx="1.8" />
    <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" strokeLinecap="round" />
  </svg>
)
const UserIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
    <circle cx="12" cy="8.2" r="3.4" />
    <path d="M4.5 20c1.4-3.6 4.3-5.5 7.5-5.5s6.1 1.9 7.5 5.5" strokeLinecap="round" />
  </svg>
)
const BuildingIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
    <rect x="5" y="3.5" width="10" height="17" rx="1" />
    <path d="M15 9.5h4.5v11H15M8 7.5h.01M12 7.5h.01M8 11h.01M12 11h.01M8 14.5h.01M12 14.5h.01" strokeLinecap="round" />
  </svg>
)
const PhoneIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
    <path d="M6 3.5h3l1.4 4-2 1.4a11 11 0 0 0 5.1 5.1l1.4-2 4 1.4v3a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 4.5 5.1 1.5 1.5 0 0 1 6 3.5Z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ROLES = [
  { value: 'BUYER', label: 'Acheteur', hint: 'Je passe des commandes de fret' },
  { value: 'SUPPLIER', label: 'Fournisseur', hint: 'Je propose des capacités de transport' },
]

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  companyName: '',
  phone: '',
}

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('BUYER')
  const [form, setForm] = useState(initialForm)
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }
    if (!acceptTerms) {
      setError("Vous devez accepter les conditions d'utilisation")
      return
    }

    setLoading(true)
    try {
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
        role,
        companyName: form.companyName,
        phone: form.phone,
      }
      const createdRole = await register(payload)
      const finalRole = createdRole || role
      if (finalRole === 'ADMIN') navigate('/admin')
      if (finalRole === 'BUYER') navigate('/buyer')
      if (finalRole === 'SUPPLIER') navigate('/supplier')
    } catch (err) {
      setError("Impossible de créer le compte. Vérifiez vos informations.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-[#F7F4EE]">
      {/* Panneau de marque */}
      <div className="hidden lg:flex lg:w-[42%] bg-[#0B1E39] relative flex-col justify-between px-12 py-14 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(circle_at_1px_1px,#fff_1px,transparent_0)] bg-[length:22px_22px]" />
        <div className="relative">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#D9A441] flex items-center justify-center font-bold text-[#0B1E39]">A</div>
            <span className="text-white font-semibold tracking-wide text-lg" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>ATEX</span>
          </div>
        </div>

        <div className="relative space-y-6">
          <p className="text-white text-2xl leading-snug font-medium" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
            Rejoignez le réseau ATEX
          </p>
          <ul className="space-y-4 text-sm text-slate-300">
            <li className="flex gap-3">
              <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-[#D9A441]/20 text-[#D9A441] flex items-center justify-center text-xs">✓</span>
              Un espace dédié selon votre rôle (acheteur ou fournisseur)
            </li>
            <li className="flex gap-3">
              <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-[#D9A441]/20 text-[#D9A441] flex items-center justify-center text-xs">✓</span>
              Suivi en temps réel de vos commandes et devis
            </li>
            <li className="flex gap-3">
              <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-[#D9A441]/20 text-[#D9A441] flex items-center justify-center text-xs">✓</span>
              Paiements et échanges sécurisés
            </li>
          </ul>
        </div>

        <p className="relative text-slate-500 text-xs">
          Déjà inscrit ? Connectez-vous depuis l'écran de connexion.
        </p>
      </div>

      {/* Panneau formulaire */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-lg bg-[#0B1E39] flex items-center justify-center font-bold text-[#D9A441]">A</div>
            <span className="font-semibold text-lg text-[#0B1E39]">ATEX</span>
          </div>

          <h1 className="text-2xl font-semibold text-slate-900" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
            Créer un compte
          </h1>
          <p className="text-slate-500 mt-1.5 mb-6 text-sm">
            Choisissez votre profil pour commencer.
          </p>

          {/* Sélecteur de rôle */}
          <div className="grid grid-cols-2 gap-2 mb-6" role="tablist" aria-label="Type de compte">
            {ROLES.map((r) => {
              const active = role === r.value
              return (
                <button
                  key={r.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRole(r.value)}
                  className={`text-left rounded-xl border px-4 py-3 transition ${
                    active
                      ? 'border-[#0B1E39] bg-[#0B1E39] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="block text-sm font-semibold">{r.label}</span>
                  <span className={`block text-xs mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                    {r.hint}
                  </span>
                </button>
              )
            })}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Prénom</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={update('firstName')}
                    className="w-full border border-slate-200 rounded-xl pl-10 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                    placeholder="Yassine"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Nom</label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={update('lastName')}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="El Amrani"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email professionnel</label>
              <div className="relative">
                <MailIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={update('email')}
                  className="w-full border border-slate-200 rounded-xl pl-10 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="votre@entreprise.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {role === 'SUPPLIER' ? "Nom de l'entreprise" : 'Entreprise (optionnel)'}
              </label>
              <div className="relative">
                <BuildingIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={form.companyName}
                  onChange={update('companyName')}
                  className="w-full border border-slate-200 rounded-xl pl-10 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="ATEX Logistics SARL"
                  required={role === 'SUPPLIER'}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Téléphone</label>
              <div className="relative">
                <PhoneIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={update('phone')}
                  className="w-full border border-slate-200 rounded-xl pl-10 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="+212 6 00 00 00 00"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Mot de passe</label>
                <div className="relative">
                  <LockIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={form.password}
                    onChange={update('password')}
                    className="w-full border border-slate-200 rounded-xl pl-10 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Confirmer</label>
                <div className="relative">
                  <LockIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={form.confirmPassword}
                    onChange={update('confirmPassword')}
                    className="w-full border border-slate-200 rounded-xl pl-10 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>
              </div>
            </div>

            <label className="flex items-start gap-2 text-sm text-slate-600 select-none">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-[#0B1E39] focus:ring-[#0B1E39]/30"
              />
              <span>
                J'accepte les <a href="/terms" className="font-medium text-[#0B1E39] hover:text-[#D9A441]">conditions d'utilisation</a> et la{' '}
                <a href="/privacy" className="font-medium text-[#0B1E39] hover:text-[#D9A441]">politique de confidentialité</a>.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0B1E39] text-white py-2.5 rounded-xl font-medium hover:bg-[#0B1E39]/90 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}
              {loading ? 'Création du compte...' : `Créer mon compte ${role === 'BUYER' ? 'acheteur' : 'fournisseur'}`}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-7">
            Déjà inscrit ?{' '}
            <Link to="/login" className="font-medium text-[#0B1E39] hover:text-[#D9A441] transition">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
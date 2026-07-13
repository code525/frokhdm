import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Petites icônes inline (aucune dépendance externe requise).
// Si le projet utilise déjà lucide-react, tu peux les remplacer par
// <Mail />, <Lock />, <Eye />, <EyeOff /> sans changer la logique.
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
const EyeIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="2.6" />
  </svg>
)
const EyeOffIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
    <path d="M3 3l18 18" strokeLinecap="round" />
    <path d="M10.6 5.7A9.9 9.9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a13.7 13.7 0 0 1-3.1 3.9M6.5 7.8C4 9.5 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.2 0 2.3-.2 3.3-.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9.9 9.9a2.6 2.6 0 0 0 3.6 3.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// Diagramme signature : trajet Fournisseur → ATEX → Acheteur.
// C'est l'unique élément décoratif un peu appuyé de la page ; le reste reste sobre.
function RouteSignature() {
  return (
    <svg viewBox="0 0 360 200" className="w-full max-w-sm mx-auto" aria-hidden="true">
      <defs>
        <linearGradient id="routeLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D9A441" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#D9A441" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <path
        id="routePath"
        d="M40,150 C100,60 140,60 180,100 C220,140 260,140 320,50"
        fill="none"
        stroke="url(#routeLine)"
        strokeWidth="2"
        strokeDasharray="6 8"
      />
      <circle cx="40" cy="150" r="6" fill="#0B1E39" stroke="#D9A441" strokeWidth="2" />
      <circle cx="180" cy="100" r="7" fill="#D9A441" />
      <circle cx="320" cy="50" r="6" fill="#0B1E39" stroke="#D9A441" strokeWidth="2" />
      <circle r="4" fill="#F4E4C1">
        <animateMotion dur="4s" repeatCount="indefinite" path="M40,150 C100,60 140,60 180,100 C220,140 260,140 320,50" />
      </circle>
      <text x="40" y="172" fill="#CBD5E1" fontSize="11" textAnchor="middle">Fournisseur</text>
      <text x="180" y="88" fill="#F4E4C1" fontSize="12" fontWeight="600" textAnchor="middle">ATEX</text>
      <text x="320" y="35" fill="#CBD5E1" fontSize="11" textAnchor="middle">Acheteur</text>
    </svg>
  )
}

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const role = await login(email, password)
      if (role === 'ADMIN') navigate('/admin')
      if (role === 'BUYER') navigate('/buyer')
      if (role === 'SUPPLIER') navigate('/supplier')
    } catch (err) {
      setError('Email ou mot de passe incorrect')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-[#F7F4EE]">
      {/* Panneau de marque */}
      <div className="hidden lg:flex lg:w-[46%] bg-[#0B1E39] relative flex-col justify-between px-12 py-14 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(circle_at_1px_1px,#fff_1px,transparent_0)] bg-[length:22px_22px]" />
        <div className="relative">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#D9A441] flex items-center justify-center font-bold text-[#0B1E39]">A</div>
            <span className="text-white font-semibold tracking-wide text-lg" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>ATEX</span>
          </div>
        </div>

        <div className="relative">
          <RouteSignature />
        </div>

        <div className="relative space-y-3">
          <p className="text-white text-xl leading-snug font-medium" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
            La plateforme qui connecte acheteurs et fournisseurs de fret.
          </p>
          <p className="text-slate-400 text-sm">
            Suivi des commandes, gestion des rôles et transactions sécurisées, en un seul endroit.
          </p>
        </div>
      </div>

      {/* Panneau formulaire */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-lg bg-[#0B1E39] flex items-center justify-center font-bold text-[#D9A441]">A</div>
            <span className="font-semibold text-lg text-[#0B1E39]">ATEX</span>
          </div>

          <h1 className="text-2xl font-semibold text-slate-900" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
            Bon retour
          </h1>
          <p className="text-slate-500 mt-1.5 mb-7 text-sm">
            Connectez-vous pour accéder à votre espace.
          </p>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <div className="relative">
                <MailIcon className="w-4.5 h-4.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl pl-10 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="votre@email.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-700">Mot de passe</label>
                <Link to="/forgot-password" className="text-xs font-medium text-[#0B1E39] hover:text-[#D9A441] transition">
                  Oublié ?
                </Link>
              </div>
              <div className="relative">
                <LockIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-600 select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-slate-300 text-[#0B1E39] focus:ring-[#0B1E39]/30"
              />
              Se souvenir de moi
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0B1E39] text-white py-2.5 rounded-xl font-medium hover:bg-[#0B1E39]/90 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-7">
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-medium text-[#0B1E39] hover:text-[#D9A441] transition">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
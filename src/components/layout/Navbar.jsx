import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { LayoutDashboard, Bell, LogOut, ChevronDown } from 'lucide-react'

const dashboardByRole = {
  ADMIN:    '/admin',
  BUYER:    '/buyer',
  SUPPLIER: '/supplier',
}

const roleLabel = {
  ADMIN:    'Administrateur',
  BUYER:    'Acheteur',
  SUPPLIER: 'Fournisseur',
}

// Un seul badge brand (navy + accent laiton) pour tous les rôles,
// au lieu de dégradés de couleur par rôle — plus cohérent avec le
// reste de l'app (Layout, Login, Register).
const roleTone = {
  ADMIN:    'bg-[#0B1E39] text-[#D9A441]',
  BUYER:    'bg-[#0B1E39] text-white',
  SUPPLIER: 'bg-[#0B1E39] text-white',
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const initials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() : ''

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <div className="flex items-center justify-between px-6 py-3.5">

        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          className="group flex items-center gap-2 transition"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B1E39] shadow-sm transition group-hover:shadow-md">
            <span className="font-bold text-[#D9A441] text-sm">A</span>
          </div>
          <span
            className="text-lg font-semibold tracking-wide text-slate-900"
            style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
          >
            ATEX
          </span>
        </button>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {user && (
            <button
              onClick={() => navigate(dashboardByRole[user.role])}
              className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-[#0B1E39]/5 hover:text-[#0B1E39] sm:flex"
            >
              <LayoutDashboard size={15} />
              Dashboard
            </button>
          )}

          {user ? (
            <>
              {/* Notifications */}
              <button
                onClick={() => navigate(`/${user.role.toLowerCase()}/notifications`)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-[#0B1E39]/5 hover:text-[#0B1E39]"
                aria-label="Notifications"
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D9A441] px-1 text-[10px] font-bold text-[#0B1E39] ring-2 ring-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* User menu */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen(o => !o)}
                  className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 transition hover:bg-slate-100"
                >
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${roleTone[user.role] || 'bg-[#0B1E39] text-white'}`}>
                    {initials || '?'}
                  </span>
                  <span className="hidden text-sm font-medium text-slate-700 md:block">
                    {user.firstName}
                  </span>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 origin-top-right overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg ring-1 ring-slate-200">
                    <div className="rounded-xl px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="truncate text-xs text-slate-400">{user.email}</p>
                      <span className={`mt-2 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${roleTone[user.role] || 'bg-[#0B1E39] text-white'}`}>
                        {roleLabel[user.role] || user.role}
                      </span>
                    </div>

                    <div className="my-1 h-px bg-slate-100" />

                    <button
                      onClick={() => { setMenuOpen(false); navigate(dashboardByRole[user.role]) }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 sm:hidden"
                    >
                      <LayoutDashboard size={15} />
                      Dashboard
                    </button>

                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                      <LogOut size={15} />
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="rounded-full bg-[#0B1E39] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#0B1E39]/90"
            >
              Se connecter
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
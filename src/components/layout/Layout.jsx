import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import api from '../../api/axios'
import { Home, Bell, LogOut, Menu, X, Inbox, Check, CheckCheck, Loader2 } from 'lucide-react'

/*
  Notifications : logique reprise telle quelle depuis l'ancienne
  NotificationsPage (supprimée — tout vit maintenant ici, dans le
  panneau déroulant).

  Endpoints réels utilisés (backend confirmé) :
    GET   /notifications/unread       -> liste des non-lues
    PATCH /notifications/read-all     -> tout marquer lu
    PATCH /notifications/{id}/read    -> marquer une notif lue

  Champs réels d'une notification : { id, type, message, createdAt,
  referenceId, referenceType }. Pas de champ `title` ni `read` — comme
  seul l'endpoint "unread" existe, une notif disparaît de la liste dès
  qu'elle est marquée lue (au lieu de basculer un flag).
*/

const TYPE_META = {
  RFQ_SUBMITTED:       { label: 'RFQ soumis',     color: 'bg-amber-50 text-amber-600' },
  RFQ_VALIDATED:       { label: 'RFQ approuvé',   color: 'bg-emerald-50 text-emerald-600' },
  RFQ_REJECTED:        { label: 'RFQ rejeté',     color: 'bg-rose-50 text-rose-600' },
  RFQ_PUBLISHED:       { label: 'RFQ publié',     color: 'bg-violet-50 text-violet-600' },
  QUOTATION_RECEIVED:  { label: 'Offre reçue',    color: 'bg-blue-50 text-blue-600' },
  QUOTATION_ACCEPTED:  { label: 'Offre acceptée', color: 'bg-emerald-50 text-emerald-600' },
  QUOTATION_REJECTED:  { label: 'Offre rejetée',  color: 'bg-rose-50 text-rose-600' },
  QUOTATION_WITHDRAWN: { label: 'Offre retirée',  color: 'bg-slate-50 text-slate-500' },
}

const adminLinks = [
  { to: '/admin/dashboard', label: 'Tableau de bord' },
  { to: '/admin/rfqs', label: 'RFQs' },
  { to: '/admin/inquiries', label: 'Inquiries' },
  { to: '/admin/quotations', label: 'Quotations' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/users', label: 'Users' },
]

const buyerLinks = [
  { to: '/buyer/dashboard', label: 'Tableau de bord' },
  { to: '/buyer/rfqs', label: 'Mes RFQs' },
  { to: '/buyer/inquiries', label: 'Mes Inquiries' },
  { to: '/buyer/quotations', label: 'Mes Quotations' },
  { to: '/buyer/catalog', label: 'Catalogue' },
  { to: '/buyer/profile', label: 'Mon Profil' },
]

const supplierLinks = [
  { to: '/supplier/dashboard', label: 'Tableau de bord' },
  { to: '/supplier/rfqs', label: 'RFQs Publiés' },
  { to: '/supplier/inquiries',   label: 'Inquiries reçues' },  
  { to: '/supplier/quotations', label: 'Mes Offres' },
  { to: '/supplier/products', label: 'Mes Produits' },
  { to: '/supplier/profile', label: 'Mon Profil' },
]

const linksByRole = {
  ADMIN: adminLinks,
  BUYER: buyerLinks,
  SUPPLIER: supplierLinks,
}

const roleLabel = {
  ADMIN: 'Administrateur',
  BUYER: 'Acheteur',
  SUPPLIER: 'Fournisseur',
}

function initialsOf(user) {
  const a = user?.firstName?.[0] || ''
  const b = user?.lastName?.[0] || ''
  return (a + b).toUpperCase() || '?'
}

function timeAgo(dateInput) {
  if (!dateInput) return ''
  const diffMs = Date.now() - new Date(dateInput).getTime()
  const min = Math.floor(diffMs / 60000)
  if (min < 1) return "à l'instant"
  if (min < 60) return `il y a ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `il y a ${h} h`
  const d = Math.floor(h / 24)
  return `il y a ${d} j`
}

function NotificationsPanel({ notifList, loadingList, onClose, onMarkOne, onMarkAll, onNotifClick }) {
  const hasItems = notifList && notifList.length > 0

  return (
    <div className="absolute right-0 top-[calc(100%+10px)] w-[380px] max-w-[90vw] bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-800" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
          Notifications
        </h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600" aria-label="Fermer">
          <X size={16} />
        </button>
      </div>

      <div className="max-h-96 overflow-y-auto divide-y divide-slate-50">
        {loadingList && (
          <div className="flex items-center justify-center py-10 text-slate-400">
            <Loader2 size={18} className="animate-spin text-[#0B1E39]" />
          </div>
        )}

        {!loadingList && !hasItems && (
          <div className="flex flex-col items-center justify-center gap-2 py-10 text-slate-400">
            <Inbox size={26} strokeWidth={1.6} />
            <p className="text-sm">Aucune notification non lue</p>
          </div>
        )}

        {!loadingList && hasItems && notifList.map((n) => {
          const meta = TYPE_META[n.type] || { label: n.type, color: 'bg-slate-50 text-slate-500' }
          return (
            <div
              key={n.id}
              onClick={() => onNotifClick(n)}
              className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer transition"
            >
              <span className={`mt-0.5 shrink-0 rounded-lg px-2 py-1 text-[10px] font-medium ${meta.color}`}>
                {meta.label}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-700">{n.message}</p>
                <p className="text-[11px] text-slate-400 mt-1">{timeAgo(n.createdAt)}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); onMarkOne(n.id) }}
                className="shrink-0 flex h-6 w-6 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-100 hover:text-slate-600 transition"
                title="Marquer comme lu"
              >
                <Check size={12} />
              </button>
            </div>
          )
        })}
      </div>

      {hasItems && (
        <button
          onClick={onMarkAll}
          className="w-full flex items-center justify-center gap-1.5 text-center text-sm font-medium text-[#0B1E39] hover:text-[#D9A441] py-3 border-t border-slate-100 transition"
        >
          <CheckCheck size={14} />
          Tout marquer comme lu
        </button>
      )}
    </div>
  )
}

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const { unreadCount, clearUnread } = useNotifications()
  const navigate = useNavigate()
  const location = useLocation()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifList, setNotifList] = useState([])
  const [loadingList, setLoadingList] = useState(false)
  const notifRef = useRef(null)

  const links = linksByRole[user?.role] || []
  const currentTitle = links.find((l) => location.pathname.startsWith(l.to))?.label || 'Tableau de bord'

  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const fetchNotifList = async () => {
    setLoadingList(true)
    try {
      const res = await api.get('/notifications/unread')
      setNotifList(res.data.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingList(false)
    }
  }

  const toggleNotifications = () => {
    setNotifOpen((v) => {
      const next = !v
      if (next) fetchNotifList()
      return next
    })
  }

  const markOneRead = async (notifId) => {
    try {
      await api.patch(`/notifications/${notifId}/read`)
      setNotifList((prev) => prev.filter((n) => n.id !== notifId))
      clearUnread()
    } catch (e) {
      console.error(e)
    }
  }

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all')
      setNotifList([])
      clearUnread()
    } catch (e) {
      console.error(e)
    }
  }

  const handleNotifClick = (notif) => {
    markOneRead(notif.id)
    setNotifOpen(false)
    if (!notif.referenceId) return
    const role = user?.role?.toLowerCase()
    if (notif.referenceType === 'RFQ') navigate(`/${role}/rfqs/${notif.referenceId}`)
    if (notif.referenceType === 'INQUIRY') navigate(`/${role}/inquiries`)
    if (notif.referenceType === 'QUOTATION') navigate(`/${role}/quotations`)
  }

  return (
    <div className="flex h-screen bg-[#F5F6F8]">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0B1E39] flex flex-col transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#D9A441] flex items-center justify-center font-bold text-[#0B1E39] text-sm">
              A
            </div>
            <span className="text-white font-semibold tracking-wide" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
              ATEX
            </span>
          </div>
          <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-3">
          <span className="inline-block text-[11px] font-medium tracking-wide uppercase text-[#D9A441] bg-[#D9A441]/10 px-2.5 py-1 rounded-full">
            {roleLabel[user?.role] || user?.role}
          </span>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#D9A441] text-[#0B1E39]'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center text-xs font-semibold shrink-0">
              {initialsOf(user)}
            </div>
            <div className="min-w-0">
              <div className="text-sm text-white font-medium truncate">
                {user?.firstName} {user?.lastName}
              </div>
              <div className="text-xs text-slate-400 truncate">{user?.email}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-sm text-slate-300 hover:text-[#D9A441] transition px-1"
          >
            <LogOut size={15} />
            Se déconnecter
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Navbar */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden text-slate-500 hover:text-[#0B1E39]"
              onClick={() => setSidebarOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu size={20} />
            </button>
            <h2
              className="text-slate-800 font-semibold text-lg truncate"
              style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
            >
              {currentTitle}
            </h2>
            <button
              onClick={() => navigate('/')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-[#0B1E39] hover:border-slate-300 transition"
            >
              <Home size={14} />
              Catalogue
            </button>
          </div>

          <div className="relative" ref={notifRef}>
            <button
              onClick={toggleNotifications}
              className="relative text-slate-500 hover:text-[#0B1E39] transition"
              aria-label="Notifications"
            >
              <Bell size={22} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#D9A441] text-[#0B1E39] text-[10px] font-bold rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <NotificationsPanel
                notifList={notifList}
                loadingList={loadingList}
                onClose={() => setNotifOpen(false)}
                onMarkOne={markOneRead}
                onMarkAll={markAllRead}
                onNotifClick={handleNotifClick}
              />
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/layout/Layout'
import api from '../api/axios'
import { Bell, Check, CheckCheck, Loader2 } from 'lucide-react'

const TYPE_META = {
  RFQ_SUBMITTED:      { label: 'RFQ soumis',           color: 'bg-amber-50 text-amber-600' },
  RFQ_VALIDATED:      { label: 'RFQ approuvé',         color: 'bg-emerald-50 text-emerald-600' },
  RFQ_REJECTED:       { label: 'RFQ rejeté',           color: 'bg-rose-50 text-rose-600' },
  RFQ_PUBLISHED:      { label: 'RFQ publié',           color: 'bg-violet-50 text-violet-600' },
  QUOTATION_RECEIVED: { label: 'Offre reçue',          color: 'bg-blue-50 text-blue-600' },
  QUOTATION_ACCEPTED: { label: 'Offre acceptée',       color: 'bg-emerald-50 text-emerald-600' },
  QUOTATION_REJECTED: { label: 'Offre rejetée',        color: 'bg-rose-50 text-rose-600' },
  QUOTATION_WITHDRAWN:{ label: 'Offre retirée',        color: 'bg-slate-50 text-slate-500' },
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading]             = useState(true)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications/unread')
      setNotifications(res.data.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all')
      fetchNotifications()
    } catch (e) {
      console.error(e)
    }
  }

  const markOneRead = async (notifId) => {
    try {
      await api.patch(`/notifications/${notifId}/read`)
      setNotifications(prev => prev.filter(n => n.id !== notifId))
    } catch (e) {
      console.error(e)
    }
  }

  const handleClick = (notif) => {
    markOneRead(notif.id)
    if (!notif.referenceId) return
    const role = user?.role?.toLowerCase()
    if (notif.referenceType === 'RFQ') {
      if (role === 'admin')    navigate(`/admin/rfqs/${notif.referenceId}`)
      if (role === 'buyer')    navigate(`/buyer/rfqs/${notif.referenceId}`)
      if (role === 'supplier') navigate(`/supplier/rfqs/${notif.referenceId}`)
    }
    if (notif.referenceType === 'INQUIRY') {
      navigate(`/${role}/inquiries`)
    }
    if (notif.referenceType === 'QUOTATION') {
      navigate(`/${role}/quotations`)
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">Notifications</h1>
            <p className="mt-0.5 text-sm text-slate-400">{notifications.length} non lue(s)</p>
          </div>
          {notifications.length > 0 && (
            <button
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
            >
              <CheckCheck size={15} />
              Tout marquer lu
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 size={20} className="animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50">
              <Bell size={22} className="text-slate-300" />
            </div>
            <p className="text-sm text-slate-400">Aucune notification non lue</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map(notif => {
              const meta = TYPE_META[notif.type] || { label: notif.type, color: 'bg-slate-50 text-slate-500' }
              return (
                <div
                  key={notif.id}
                  onClick={() => handleClick(notif)}
                  className="flex items-start gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 cursor-pointer hover:bg-slate-50/60 transition"
                >
                  <div className={`mt-0.5 shrink-0 rounded-lg px-2 py-1 text-[11px] font-medium ${meta.color}`}>
                    {meta.label}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700">{notif.message}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {new Date(notif.createdAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); markOneRead(notif.id) }}
                    className="shrink-0 flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-100 hover:text-slate-600 transition"
                    title="Marquer comme lu"
                  >
                    <Check size={14} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}
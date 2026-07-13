import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import StatCard from '../../components/dashboard/StatCard'
import StatusBreakdown from '../../components/dashboard/StatusBreakdown'
import {
  Receipt,
  Bell,
  AlertCircle,
  Plus,
  LayoutDashboard,
} from 'lucide-react'

function SkeletonBlock() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-64 rounded-lg bg-slate-100" />
      <div className="grid grid-cols-2 gap-5">
        <div className="h-24 rounded-2xl bg-slate-100" />
        <div className="h-24 rounded-2xl bg-slate-100" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="h-56 rounded-2xl bg-slate-100" />
        <div className="h-56 rounded-2xl bg-slate-100" />
      </div>
    </div>
  )
}

export default function BuyerDashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await api.get('/dashboard/buyer')
      setStats(res.data.data)
    } catch (e) {
      setError(e.response?.data?.message || 'Impossible de charger les statistiques')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  if (loading) {
    return (
      <Layout>
        <SkeletonBlock />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <LayoutDashboard size={18} />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900">Mon tableau de bord</h1>
              <p className="mt-0.5 text-sm text-slate-400">Suivi de vos demandes et devis reçus</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => navigate('/buyer/rfqs/new')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
            >
              <Plus size={15} />
              Nouveau RFQ
            </button>
            <button
              onClick={() => navigate('/buyer/inquiries/new')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <Plus size={15} />
              Nouvelle inquiry
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 ring-1 ring-inset ring-rose-100">
            <AlertCircle size={15} className="shrink-0" />
            {error}
            <button onClick={fetchStats} className="ml-auto font-semibold underline underline-offset-2">
              Réessayer
            </button>
          </div>
        )}

        {stats && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:w-1/2">
              <StatCard
                icon={Receipt}
                label="Devis reçus"
                value={stats.totalQuotationsReceived}
                tone="emerald"
                onClick={() => navigate('/buyer/quotations')}
              />
              <StatCard
                icon={Bell}
                label="Notifications non lues"
                value={stats.unreadNotifications}
                tone="sky"
                onClick={() => navigate('/notifications')}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <StatusBreakdown title="Mes RFQs par statut"      items={stats.myRfqsByStatus} />
              <StatusBreakdown title="Mes inquiries par statut" items={stats.myInquiriesByStatus} />
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}
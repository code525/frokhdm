import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import StatCard from '../../components/dashboard/StatCard'
import StatusBreakdown from '../../components/dashboard/StatusBreakdown'
import {
  FileStack,
  MessageSquareText,
  Bell,
  AlertCircle,
  LayoutDashboard,
} from 'lucide-react'

function SkeletonBlock() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-64 rounded-lg bg-slate-100" />
      <div className="grid grid-cols-3 gap-5">
        <div className="h-24 rounded-2xl bg-slate-100" />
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

export default function SupplierDashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await api.get('/dashboard/supplier')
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

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
            <LayoutDashboard size={18} />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">Mon tableau de bord</h1>
            <p className="mt-0.5 text-sm text-slate-400">Opportunités et activité fournisseur</p>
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard
                icon={FileStack}
                label="RFQs publiés disponibles"
                value={stats.publishedRfqsAvailable}
                tone="violet"
                onClick={() => navigate('/supplier/rfqs')}
              />
              <StatCard
                icon={MessageSquareText}
                label="Inquiries transférées"
                value={stats.inquiriesForwardedToMe}
                tone="sky"
                onClick={() => navigate('/supplier/inquiries')}
              />
              <StatCard
                icon={Bell}
                label="Notifications non lues"
                value={stats.unreadNotifications}
                tone="amber"
                onClick={() => navigate('/notifications')}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <StatusBreakdown title="Mes produits par statut" items={stats.myProductsByStatus} />
              <StatusBreakdown title="Mes devis par statut"    items={stats.myQuotationsByStatus} />
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}
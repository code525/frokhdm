import { useEffect, useState, useCallback } from 'react'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import StatCard from '../../components/dashboard/StatCard'
import StatusBreakdown from '../../components/dashboard/StatusBreakdown'
import {
  Package,
  FileText,
  MessageSquareText,
  Receipt,
  Users,
  AlertCircle,
  Loader2,
  LayoutDashboard,
} from 'lucide-react'

function SkeletonBlock() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-64 rounded-lg bg-slate-100" />
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-slate-100" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="h-64 rounded-2xl bg-slate-100" />
        <div className="h-64 rounded-2xl bg-slate-100" />
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await api.get('/dashboard/admin')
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
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">Tableau de bord</h1>
            <p className="mt-0.5 text-sm text-slate-400">Vue d'ensemble de la plateforme</p>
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
            {/* KPI cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              <StatCard icon={Package}            label="Produits"   value={stats.totalProducts}   tone="amber" />
              <StatCard icon={FileText}            label="RFQs"       value={stats.totalRfqs}       tone="violet" />
              <StatCard icon={MessageSquareText}   label="Inquiries"  value={stats.totalInquiries}  tone="sky" />
              <StatCard icon={Receipt}             label="Devis"      value={stats.totalQuotations} tone="emerald" />
              <StatCard icon={Users}               label="Utilisateurs" value={stats.totalUsers}    tone="slate" />
            </div>

            {/* Status breakdowns */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <StatusBreakdown title="RFQs par statut"       items={stats.rfqsByStatus} />
              <StatusBreakdown title="Inquiries par statut"  items={stats.inquiriesByStatus} />
              <StatusBreakdown title="Produits par statut"   items={stats.productsByStatus} />
              <StatusBreakdown title="Devis par statut"      items={stats.quotationsByStatus} />
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}
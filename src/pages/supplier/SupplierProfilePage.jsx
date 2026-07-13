import { useEffect, useState } from 'react'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import {
  AlertCircle,
  Award,
  Boxes,
  Building2,
  CheckCircle2,
  FileText,
  Globe2,
  Layers,
  Loader2,
  Plus,
  Ruler,
  Save,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'

export default function SupplierProfilePage() {
  const [profile, setProfile]   = useState(null)
  const [loading, setLoading]   = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]       = useState(null)
  const [success, setSuccess]   = useState(false)
  const [isNew, setIsNew]       = useState(false)

  const [form, setForm] = useState({
    companyName: '',
    description: '',
    categories: '',
    countriesServed: '',
    incotermSupported: '',
    certifications: '',
    minQuantity: '',
    maxQuantity: '',
    unitOfMeasure: '',
    experienceYears: '',
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const res = await api.get('/supplier-profiles/me')
      const p = res.data.data
      setProfile(p)
      setForm({
        companyName:       p.companyName || '',
        description:       p.description || '',
        categories:        (p.categories || []).join(', '),
        countriesServed:   (p.countriesServed || []).join(', '),
        incotermSupported: (p.incotermSupported || []).join(', '),
        certifications:    (p.certifications || []).join(', '),
        minQuantity:       p.minQuantity || '',
        maxQuantity:       p.maxQuantity || '',
        unitOfMeasure:     p.unitOfMeasure || '',
        experienceYears:   p.experienceYears || '',
      })
    } catch (e) {
      setIsNew(true)
    } finally {
      setLoading(false)
    }
  }

  const splitList = (str) => str.split(',').map(s => s.trim()).filter(Boolean)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(false)
    try {
      const payload = {
        companyName:       form.companyName,
        description:       form.description || null,
        categories:        splitList(form.categories),
        countriesServed:   splitList(form.countriesServed),
        incotermSupported: splitList(form.incotermSupported),
        certifications:    splitList(form.certifications),
        minQuantity:       form.minQuantity ? parseFloat(form.minQuantity) : null,
        maxQuantity:       form.maxQuantity ? parseFloat(form.maxQuantity) : null,
        unitOfMeasure:     form.unitOfMeasure || null,
        experienceYears:   form.experienceYears ? parseInt(form.experienceYears) : null,
      }

      if (isNew) {
        await api.post('/supplier-profiles', payload)
        setIsNew(false)
      } else {
        await api.put('/supplier-profiles/me', payload)
      }
      setSuccess(true)
      fetchProfile()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  const initials = (form.companyName || 'S').trim().slice(0, 2).toUpperCase()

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
                Profil Fournisseur
              </h1>
              {isNew ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#D9A441]/15 text-[#8a6416] text-[11px] font-medium px-2.5 py-1">
                  <Sparkles size={11} />
                  Nouveau profil
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium px-2.5 py-1">
                  <CheckCircle2 size={11} />
                  Profil actif
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {isNew
                ? 'Complétez ces informations pour apparaître dans le matching IA acheteurs.'
                : 'Ces informations alimentent le matching IA avec les acheteurs.'}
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
            Profil {isNew ? 'créé' : 'mis à jour'} avec succès !
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Informations générales */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <header className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#0B1E39]/5 text-[#0B1E39] flex items-center justify-center shrink-0">
                <Building2 size={14} />
              </span>
              <h2 className="text-sm font-semibold text-slate-700">Informations générales</h2>
            </header>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Nom de l'entreprise *</label>
              <input
                required
                value={form.companyName}
                onChange={e => setForm(p => ({ ...p, companyName: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                placeholder="TechSupply Morocco"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <FileText size={13} className="text-slate-400" />
                Description
              </label>
              <textarea
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                rows={3}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition resize-none"
                placeholder="Décrivez votre activité, spécialités..."
              />
            </div>

            <div className="max-w-[220px]">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Années d'expérience</label>
              <input
                type="number"
                value={form.experienceYears}
                onChange={e => setForm(p => ({ ...p, experienceYears: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                placeholder="10"
              />
            </div>
          </section>

          {/* Capacités */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <header className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#0B1E39]/5 text-[#0B1E39] flex items-center justify-center shrink-0">
                  <Layers size={14} />
                </span>
                <h2 className="text-sm font-semibold text-slate-700">Capacités</h2>
              </div>
              <p className="text-xs text-slate-400">Séparez les valeurs par des virgules</p>
            </header>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Boxes size={13} className="text-slate-400" />
                Catégories de produits
              </label>
              <input
                value={form.categories}
                onChange={e => setForm(p => ({ ...p, categories: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                placeholder="Métaux, Chimie, Électronique"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Globe2 size={13} className="text-slate-400" />
                Pays desservis
              </label>
              <input
                value={form.countriesServed}
                onChange={e => setForm(p => ({ ...p, countriesServed: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                placeholder="MA, FR, ES, DE"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Incoterms supportés</label>
              <input
                value={form.incotermSupported}
                onChange={e => setForm(p => ({ ...p, incotermSupported: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                placeholder="FOB, CIF, EXW"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Award size={13} className="text-slate-400" />
                Certifications
              </label>
              <input
                value={form.certifications}
                onChange={e => setForm(p => ({ ...p, certifications: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                placeholder="ISO9001, ISO14001"
              />
            </div>
          </section>

          {/* Capacité de production */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 space-y-4">
            <header className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#0B1E39]/5 text-[#0B1E39] flex items-center justify-center shrink-0">
                <Ruler size={14} />
              </span>
              <h2 className="text-sm font-semibold text-slate-700">Capacité de production</h2>
            </header>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Quantité min</label>
                <input
                  type="number"
                  value={form.minQuantity}
                  onChange={e => setForm(p => ({ ...p, minQuantity: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Quantité max</label>
                <input
                  type="number"
                  value={form.maxQuantity}
                  onChange={e => setForm(p => ({ ...p, maxQuantity: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="10000"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Unité</label>
                <input
                  value={form.unitOfMeasure}
                  onChange={e => setForm(p => ({ ...p, unitOfMeasure: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1E39]/20 focus:border-[#0B1E39] transition"
                  placeholder="TONNE"
                />
              </div>
            </div>
          </section>

          {/* Barre d'action */}
          <div className="sticky bottom-4 z-10">
            <div className="rounded-2xl bg-white/90 backdrop-blur border border-slate-200 shadow-lg px-4 py-3 flex items-center justify-between gap-3">
              <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck size={14} className="text-[#0B1E39]" />
                Vos données ne sont visibles que par les acheteurs via le matching.
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1E39] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B1E39]/90 disabled:opacity-50 transition"
              >
                {submitting ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : isNew ? (
                  <Plus size={15} />
                ) : (
                  <Save size={15} />
                )}
                {submitting ? 'Enregistrement...' : isNew ? 'Créer le profil' : 'Enregistrer les modifications'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  )
}
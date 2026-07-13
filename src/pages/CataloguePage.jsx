import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/layout/Navbar'
import api from '../api/axios'
import {
  Search, Package, ArrowUpRight, Loader2, Lock, Building2,
  Heart, Eye, SlidersHorizontal, X, Tag
} from 'lucide-react'

/*
  Filtres "Category" et "Supplier Country" : pas d'endpoint dédié pour
  lister les valeurs distinctes côté backend pour l'instant, donc ils
  sont construits ici à partir des produits déjà retournés par la
  recherche (client-side). Ça filtre uniquement la page de résultats
  courante, pas tout le catalogue. Si tu veux un vrai filtre serveur,
  il faut un endpoint type GET /products/categories.

  "Cœur" (sauvegarde) : toujours purement visuel, pas d'endpoint
  favoris — comme signalé sur ProductDetailPage.

  Prix : nouveaux champs ajoutés en base (priceType, currency,
  unitPrice, maxPrice, priceValidUntil) -> affichés sur chaque carte.
  Si priceType === "ON_QUOTE" (ou pas de prix renseigné), on affiche
  "Sur devis" plutôt qu'un montant.
*/

const PRICE_TYPE_LABELS = {
  FIXED:    'Prix fixe',
  RANGE:    'À partir de',
  ON_QUOTE: 'Sur devis',
}

function formatAmount(amount, currency) {
  if (amount === undefined || amount === null) return null
  const n = Number(amount)
  if (Number.isNaN(n)) return null
  try {
    return new Intl.NumberFormat('fr-FR', {
      style: currency ? 'currency' : 'decimal',
      currency: currency || undefined,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(n)
  } catch {
    return `${n.toFixed(2)} ${currency || ''}`.trim()
  }
}

// Construit le libellé de prix affiché sur une carte produit.
function getPriceDisplay(product) {
  if (product.priceType === 'ON_QUOTE' || (!product.unitPrice && !product.maxPrice)) {
    return { label: 'Sur devis', amount: null }
  }
  const unit = formatAmount(product.unitPrice, product.currency)
  const max  = formatAmount(product.maxPrice, product.currency)

  if (product.priceType === 'RANGE' && unit && max) {
    return { label: null, amount: `${unit} - ${max}` }
  }
  const amount = unit || max
  return {
    label: product.priceType === 'RANGE' ? 'À partir de' : null,
    amount,
  }
}

export default function CataloguePage() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [search, setSearch]       = useState('')
  const [products, setProducts]   = useState([])
  const [loading, setLoading]     = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  const [categoryFilter, setCategoryFilter] = useState('')
  const [savedIds, setSavedIds] = useState(new Set())
  const [showFilters, setShowFilters] = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    if (!search.trim()) return
    setLoading(true)
    setHasSearched(true)
    setCategoryFilter('')
    try {
      const res = await api.get(`/products/catalog?search=${encodeURIComponent(search)}&size=20`)
      setProducts(res.data.data.content)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const categories = useMemo(() => {
    const set = new Set(products.map(p => p.category).filter(Boolean))
    return Array.from(set)
  }, [products])

  const suppliers = useMemo(() => {
    const set = new Set(products.map(p => p.supplierCompanyName).filter(Boolean))
    return set
  }, [products])

  const filteredProducts = useMemo(() => {
    if (!categoryFilter) return products
    return products.filter(p => p.category === categoryFilter)
  }, [products, categoryFilter])

  const toggleSave = (e, id) => {
    e.stopPropagation()
    setSavedIds(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="min-h-screen bg-[#F5F6F8]">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden bg-[#0B1E39] px-6 py-20 text-center">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_1px_1px,#fff_1px,transparent_0)] bg-[length:24px_24px]" />
          <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#D9A441]/10 blur-3xl" />
        </div>

        <div className="relative">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/10">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D9A441] animate-pulse" />
            Plateforme de Procurement B2B
          </div>

          <h1
            className="mb-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
            style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
          >
            Trouvez les meilleurs
            <span className="text-[#D9A441]"> fournisseurs</span>
          </h1>
          <p className="mb-10 text-slate-400 text-lg max-w-xl mx-auto">
            Accédez à notre catalogue de produits et connectez-vous avec des fournisseurs qualifiés
          </p>

          <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                disabled={!user}
                placeholder={user ? 'Rechercher un produit, matière, catégorie...' : 'Connectez-vous pour rechercher'}
                className="w-full rounded-xl bg-white/10 py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/10 backdrop-blur focus:outline-none focus:ring-2 focus:ring-[#D9A441]/60 disabled:cursor-not-allowed disabled:opacity-50 transition"
              />
            </div>
            <button
              type="submit"
              disabled={!user || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D9A441] px-6 py-3.5 text-sm font-semibold text-[#0B1E39] shadow-lg shadow-black/10 transition hover:bg-[#D9A441]/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
              Rechercher
            </button>
          </form>

          {!user && (
            <p className="mt-4 text-sm text-slate-500">
              <button onClick={() => navigate('/login')} className="text-[#D9A441] hover:text-[#D9A441]/80 underline underline-offset-2 transition">
                Connectez-vous
              </button>{' '}pour accéder au catalogue complet
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* Pas encore cherché */}
        {!hasSearched && !loading && (
          <div className="mt-4">
            {user ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { icon: '🔩', label: 'Métaux & Alliages', desc: 'Acier, aluminium, cuivre...' },
                  { icon: '⚗️', label: 'Chimie & Matières', desc: 'Polymères, solvants, résines...' },
                  { icon: '⚡', label: 'Électronique', desc: 'Composants, câbles, capteurs...' },
                  { icon: '🌿', label: 'Agro-alimentaire', desc: 'Matières premières, additifs...' },
                  { icon: '🏗️', label: 'Construction', desc: 'Ciment, bois, isolants...' },
                  { icon: '🚢', label: 'Logistique', desc: 'Emballage, transport, stockage...' },
                ].map(cat => (
                  <button
                    key={cat.label}
                    onClick={() => setSearch(cat.label)}
                    className="flex items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-100 transition hover:shadow-md hover:-translate-y-0.5 hover:ring-[#D9A441]/40"
                  >
                    <span className="text-2xl">{cat.icon}</span>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{cat.label}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{cat.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B1E39]/5">
                  <Lock size={24} className="text-[#0B1E39]/60" />
                </div>
                <div>
                  <p className="font-semibold text-slate-700">Accès restreint</p>
                  <p className="mt-1 text-sm text-slate-400">Connectez-vous pour accéder au catalogue</p>
                </div>
                <button
                  onClick={() => navigate('/login')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B1E39] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B1E39]/90 transition"
                >
                  Se connecter
                  <ArrowUpRight size={15} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-400">
            <Loader2 size={22} className="animate-spin text-[#0B1E39]" />
            <p className="text-sm">Recherche en cours...</p>
          </div>
        )}

        {/* Aucun résultat */}
        {!loading && hasSearched && products.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
              <Package size={22} className="text-slate-300" />
            </div>
            <p className="font-semibold text-slate-700">Aucun résultat pour "{search}"</p>
            <p className="text-sm text-slate-400">Essayez avec d'autres mots-clés</p>
          </div>
        )}

        {/* Résultats — sidebar + grille */}
        {!loading && products.length > 0 && (
          <div className="flex flex-col lg:flex-row gap-8">

            {/* Sidebar filtres */}
            <aside className={`lg:w-56 shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <div className="flex items-center justify-between mb-4 lg:hidden">
                <h3 className="font-semibold text-slate-800 text-sm">Filtres</h3>
                <button onClick={() => setShowFilters(false)} className="text-slate-400">
                  <X size={16} />
                </button>
              </div>

              <div className="mb-6">
                <div className="flex items-center gap-4 text-sm mb-4">
                  <span className="text-slate-400">
                    <span className="font-semibold text-slate-700">{suppliers.size}</span> Fournisseurs
                  </span>
                  <span className="border-b-2 border-[#D9A441] pb-1 font-semibold text-slate-900">
                    {products.length} Produits
                  </span>
                </div>
              </div>

              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">Catégorie</p>
              <div className="space-y-1 mb-6">
                <button
                  onClick={() => setCategoryFilter('')}
                  className={`block w-full text-left text-sm py-1.5 px-2 rounded-lg transition ${
                    categoryFilter === '' ? 'bg-[#0B1E39]/5 text-[#0B1E39] font-medium' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Toutes ({products.length})
                </button>
                {categories.map(cat => {
                  const count = products.filter(p => p.category === cat).length
                  return (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`block w-full text-left text-sm py-1.5 px-2 rounded-lg transition ${
                        categoryFilter === cat ? 'bg-[#0B1E39]/5 text-[#0B1E39] font-medium' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cat} ({count})
                    </button>
                  )
                })}
              </div>
            </aside>

            {/* Grille produits */}
            <div className="flex-1 min-w-0">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2
                  className="text-lg font-semibold text-slate-900"
                  style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}
                >
                  Produits pour "{search}"
                </h2>
                <button
                  onClick={() => setShowFilters(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600"
                >
                  <SlidersHorizontal size={13} />
                  Filtres
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map(product => {
                  const isSaved = savedIds.has(product.id)
                  const price = getPriceDisplay(product)
                  return (
                    <div
                      key={product.id}
                      onClick={() => navigate(`/product/${product.id}`)}
                      className="group cursor-pointer overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100 shadow-sm transition hover:shadow-lg hover:ring-[#0B1E39]/15"
                    >
                      {/* Image */}
                      <div className="relative h-44 w-full overflow-hidden bg-[#0B1E39]/5">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Package size={30} strokeWidth={1.4} className="text-[#0B1E39]/20" />
                          </div>
                        )}

                        {/* Badge prix */}
                        <div className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#0B1E39] shadow-sm">
                          {price.amount ? (
                            <>
                              {price.label && <span className="mr-1 font-normal text-slate-400">{price.label}</span>}
                              {price.amount}
                            </>
                          ) : (
                            <span className="flex items-center gap-1 text-slate-500">
                              <Tag size={11} />
                              {PRICE_TYPE_LABELS[product.priceType] || 'Sur devis'}
                            </span>
                          )}
                        </div>

                        {/* Boutons flottants */}
                        <button
                          onClick={(e) => toggleSave(e, product.id)}
                          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition ${
                            isSaved ? 'bg-[#D9A441] text-[#0B1E39]' : 'bg-white/95 text-slate-500 hover:text-[#D9A441]'
                          }`}
                          title="Enregistrer"
                        >
                          <Heart size={14} className={isSaved ? 'fill-[#0B1E39]' : ''} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/product/${product.id}`) }}
                          className="absolute right-2.5 top-12 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-500 shadow-sm hover:text-[#0B1E39] transition"
                          title="Aperçu rapide"
                        >
                          <Eye size={14} />
                        </button>
                      </div>

                      {/* Contenu */}
                      <div className="p-4">
                        <h3 className="font-semibold text-slate-800 text-sm leading-snug mb-1 line-clamp-1 group-hover:text-[#0B1E39] transition">
                          {product.name}
                        </h3>
                        <p className="text-xs text-slate-400 mb-3">{product.category || 'Non classé'}</p>

                        <div className="flex items-center justify-between gap-2">
                          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600 truncate min-w-0">
                            <Building2 size={12} className="text-slate-400 shrink-0" />
                            <span className="truncate">{product.supplierCompanyName || 'Fournisseur'}</span>
                          </p>
                          <button
                            onClick={(e) => { e.stopPropagation(); navigate(`/product/${product.id}`) }}
                            className="shrink-0 rounded-full border border-[#D9A441] px-3 py-1.5 text-xs font-semibold text-[#8a6416] hover:bg-[#D9A441]/10 transition"
                          >
                            Demander un devis
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
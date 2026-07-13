import { useEffect, useState } from 'react'
import Layout from '../../components/layout/Layout'
import api from '../../api/axios'
import { Search, Filter, Loader2, AlertCircle, X, Plus, Pencil, Trash2 } from 'lucide-react'

const ROLE_META = {
  ADMIN:    'bg-indigo-50 text-indigo-700 ring-indigo-200',
  BUYER:    'bg-blue-50 text-blue-700 ring-blue-200',
  SUPPLIER: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
}

const STATUS_META = {
  ACTIVE:   'bg-emerald-50 text-emerald-700 ring-emerald-200',
  INACTIVE: 'bg-slate-50 text-slate-500 ring-slate-200',
  PENDING:  'bg-amber-50 text-amber-700 ring-amber-200',
}

export default function AdminUsersPage() {
  const [users, setUsers]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [role, setRole]           = useState('')
  const [status, setStatus]       = useState('')
  const [error, setError]         = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // Edit
  const [showEdit, setShowEdit]   = useState(false)
  const [selected, setSelected]   = useState(null)
  const [editForm, setEditForm]   = useState({
    role: '', status: '', email: '', companyName: '', phoneNumber: ''
  })

  // Create
  const [showCreate, setShowCreate] = useState(false)
  const [createForm, setCreateForm] = useState({
    firstName: '', lastName: '', email: '',
    password: '', role: 'BUYER', companyName: '', phoneNumber: ''
  })

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (role)   params.append('role', role)
      if (status) params.append('status', status)
      params.append('size', '20')
      const res = await api.get(`/users?${params}`)
      setUsers(res.data.data.content)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [search, role, status])

  const openEdit = (user) => {
    setSelected(user)
    setEditForm({
      role: user.role,
      status: user.status,
      email: user.email,
      companyName: user.companyName || '',
      phoneNumber: user.phoneNumber || '',
    })
    setError(null)
    setShowEdit(true)
  }

  const handleUpdate = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await api.put(`/users/${selected.id}`, editForm)
      setShowEdit(false)
      fetchUsers()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCreate = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await api.post('/users', createForm)
      setShowCreate(false)
      setCreateForm({
        firstName: '', lastName: '', email: '',
        password: '', role: 'BUYER', companyName: '', phoneNumber: ''
      })
      fetchUsers()
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (userId) => {
    if (!confirm('Supprimer cet utilisateur ?')) return
    try {
      await api.delete(`/users/${userId}`)
      fetchUsers()
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <Layout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">Gestion des Utilisateurs</h1>
            <p className="mt-0.5 text-sm text-slate-400">{users.length} utilisateur(s)</p>
          </div>
          <button
            onClick={() => { setError(null); setShowCreate(true) }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition"
          >
            <Plus size={15} />
            Nouvel utilisateur
          </button>
        </div>

        {/* Filtres */}
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
            />
          </div>
          <div className="relative">
            <Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={role}
              onChange={e => setRole(e.target.value)}
              className="rounded-lg border border-slate-200 py-2 pl-9 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 appearance-none bg-white"
            >
              <option value="">Tous les rôles</option>
              <option value="ADMIN">Admin</option>
              <option value="BUYER">Buyer</option>
              <option value="SUPPLIER">Supplier</option>
            </select>
          </div>
          <div className="relative">
            <Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="rounded-lg border border-slate-200 py-2 pl-9 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 appearance-none bg-white"
            >
              <option value="">Tous les statuts</option>
              <option value="ACTIVE">Actif</option>
              <option value="INACTIVE">Inactif</option>
              <option value="PENDING">En attente</option>
            </select>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 size={20} className="animate-spin" />
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Nom</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Email</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Entreprise</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Téléphone</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Rôle</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Statut</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">Créé le</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map(user => (
                  <tr key={user.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-4 font-medium text-slate-800">{user.firstName} {user.lastName}</td>
                    <td className="px-5 py-4 text-slate-500">{user.email}</td>
                    <td className="px-5 py-4 text-slate-500">{user.companyName || '—'}</td>
                    <td className="px-5 py-4 text-slate-500">{user.phoneNumber || '—'}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${ROLE_META[user.role] || ''}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${STATUS_META[user.status] || ''}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">
                      {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(user)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                          title="Modifier"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-50 hover:text-rose-600 transition"
                          title="Supprimer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-16 text-center text-sm text-slate-400">
                      Aucun utilisateur trouvé
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal Création */}
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Nouvel utilisateur</h2>
                <button onClick={() => setShowCreate(false)} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
                  <X size={15} />
                </button>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Prénom *</label>
                    <input
                      value={createForm.firstName}
                      onChange={e => setCreateForm(p => ({ ...p, firstName: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Nom *</label>
                    <input
                      value={createForm.lastName}
                      onChange={e => setCreateForm(p => ({ ...p, lastName: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Email *</label>
                  <input
                    type="email"
                    value={createForm.email}
                    onChange={e => setCreateForm(p => ({ ...p, email: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Mot de passe *</label>
                  <input
                    type="password"
                    value={createForm.password}
                    onChange={e => setCreateForm(p => ({ ...p, password: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Entreprise</label>
                  <input
                    value={createForm.companyName}
                    onChange={e => setCreateForm(p => ({ ...p, companyName: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Téléphone</label>
                  <input
                    type="tel"
                    value={createForm.phoneNumber}
                    onChange={e => setCreateForm(p => ({ ...p, phoneNumber: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Rôle</label>
                  <select
                    value={createForm.role}
                    onChange={e => setCreateForm(p => ({ ...p, role: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
                  >
                    <option value="ADMIN">Admin</option>
                    <option value="BUYER">Buyer</option>
                    <option value="SUPPLIER">Supplier</option>
                  </select>
                </div>

                {error && (
                  <p className="flex items-center gap-1.5 text-sm text-rose-600">
                    <AlertCircle size={14} />{error}
                  </p>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => { setShowCreate(false); setError(null) }}
                  className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleCreate}
                  disabled={submitting}
                  className="flex-1 rounded-lg bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {submitting ? 'Création...' : 'Créer'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Edit */}
        {showEdit && selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-100">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Modifier l'utilisateur</h2>
                <button onClick={() => setShowEdit(false)} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
                  <X size={15} />
                </button>
              </div>

              <div className="mb-4 rounded-xl bg-slate-50 p-3">
                <p className="font-medium text-slate-800">{selected.firstName} {selected.lastName}</p>
                <p className="text-xs text-slate-500">{selected.email}</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Entreprise</label>
                  <input
                    value={editForm.companyName}
                    onChange={e => setEditForm(p => ({ ...p, companyName: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Téléphone</label>
                  <input
                    type="tel"
                    value={editForm.phoneNumber}
                    onChange={e => setEditForm(p => ({ ...p, phoneNumber: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Rôle</label>
                  <select
                    value={editForm.role}
                    onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
                  >
                    <option value="ADMIN">Admin</option>
                    <option value="BUYER">Buyer</option>
                    <option value="SUPPLIER">Supplier</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Statut</label>
                  <select
                    value={editForm.status}
                    onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white"
                  >
                    <option value="ACTIVE">Actif</option>
                    <option value="INACTIVE">Inactif</option>
                    <option value="PENDING">En attente</option>
                  </select>
                </div>
                {error && (
                  <p className="flex items-center gap-1.5 text-sm text-rose-600">
                    <AlertCircle size={14} />{error}
                  </p>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => { setShowEdit(false); setError(null) }}
                  className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleUpdate}
                  disabled={submitting}
                  className="flex-1 rounded-lg bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {submitting ? 'En cours...' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
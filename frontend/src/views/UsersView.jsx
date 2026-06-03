import { useEffect, useState } from 'react'
import { Users, Plus, Pencil, Trash2, X, Shield } from 'lucide-react'
import axios from 'axios'

const emptyUser = { nombre: '', email: '', password: '', role_id: 1, activo: true }

export default function UsersView() {
  const [usuarios, setUsuarios] = useState([])
  const [roles, setRoles] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyUser)

  const fetchData = async () => {
    try {
      const [uRes, rRes] = await Promise.all([
        axios.get('/api/v1/usuarios/'),
        axios.get('/api/v1/usuarios/roles'),
      ])
      setUsuarios(uRes.data)
      setRoles(rRes.data)
    } catch { /* API not ready */ }
  }

  useEffect(() => { fetchData() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        const payload = { ...form }
        if (!payload.password) delete payload.password
        await axios.put(`/api/v1/usuarios/${editing}`, payload)
      } else {
        await axios.post('/api/v1/usuarios/', form)
      }
      setShowModal(false)
      setEditing(null)
      setForm(emptyUser)
      fetchData()
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al guardar')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este usuario?')) return
    await axios.delete(`/api/v1/usuarios/${id}`)
    fetchData()
  }

  const openEdit = (user) => {
    setEditing(user.id)
    setForm({ nombre: user.nombre, email: user.email, password: '', role_id: user.role_id, activo: user.activo })
    setShowModal(true)
  }

  const getRoleName = (id) => roles.find((r) => r.id === id)?.nombre || '-'

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Users size={28} /> Gestión de Usuarios
          </h1>
          <p className="text-dark-400 mt-1">Administra los usuarios y sus roles en el sistema</p>
        </div>
        <button
          onClick={() => { setEditing(null); setForm(emptyUser); setShowModal(true) }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-medium text-sm hover:from-primary-500 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/25"
          id="btn-new-user"
        >
          <Plus size={18} /> Nuevo Usuario
        </button>
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" id="users-table">
            <thead>
              <tr className="border-b border-dark-700/50 bg-dark-800/40">
                <th className="text-left py-3.5 px-5 text-dark-400 font-medium">ID</th>
                <th className="text-left py-3.5 px-5 text-dark-400 font-medium">Nombre</th>
                <th className="text-left py-3.5 px-5 text-dark-400 font-medium">Email</th>
                <th className="text-left py-3.5 px-5 text-dark-400 font-medium">Rol</th>
                <th className="text-center py-3.5 px-5 text-dark-400 font-medium">Estado</th>
                <th className="text-center py-3.5 px-5 text-dark-400 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id} className="border-b border-dark-800/50 hover:bg-dark-800/30 transition-colors">
                  <td className="py-3 px-5 text-dark-300 font-mono">{u.id}</td>
                  <td className="py-3 px-5 text-white font-medium">{u.nombre}</td>
                  <td className="py-3 px-5 text-dark-300">{u.email}</td>
                  <td className="py-3 px-5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary-500/15 text-primary-400 rounded-lg text-xs font-medium">
                      <Shield size={12} /> {getRoleName(u.role_id)}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-center">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${u.activo ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => openEdit(u)} className="p-2 rounded-lg text-dark-400 hover:text-amber-400 hover:bg-amber-500/10 transition-all"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(u.id)} className="p-2 rounded-lg text-dark-400 hover:text-red-400 hover:bg-red-500/10 transition-all"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {usuarios.length === 0 && (
                <tr><td colSpan={6} className="py-12 text-center text-dark-500">No hay usuarios registrados</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass rounded-2xl w-full max-w-md p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">{editing ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700/50"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Nombre</label>
                <input type="text" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50" />
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Email</label>
                <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50" />
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Contraseña {editing && <span className="text-dark-500">(dejar vacío para no cambiar)</span>}</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                  {...(!editing && { required: true })}
                  className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50" />
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Rol</label>
                <select value={form.role_id} onChange={(e) => setForm({ ...form, role_id: parseInt(e.target.value) })}
                  className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50">
                  {roles.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                  className="rounded border-dark-600" id="user-active-check" />
                <label htmlFor="user-active-check" className="text-sm text-dark-300">Usuario activo</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-dark-700/50 text-dark-300 rounded-xl text-sm hover:bg-dark-700/30 transition-all">
                  Cancelar
                </button>
                <button type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl text-sm font-medium hover:from-primary-500 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/25">
                  {editing ? 'Guardar Cambios' : 'Crear Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

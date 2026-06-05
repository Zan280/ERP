import { useEffect, useState } from 'react'
import { Package, Plus, Pencil, Trash2, X, Search, AlertTriangle, Eye } from 'lucide-react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../lib/roles'

const emptyItem = { codigo_barras: '', nombre: '', descripcion: '', precio_compra: '', precio_venta: '', stock_actual: '', stock_minimo: '', unidad_medida: 'PZA', proveedor_id: '' }

export default function InventoryView() {
  const { user } = useAuth()
  const isVendedor = user?.role_nombre === ROLES.VENDEDORA
  const [inventario, setInventario] = useState([])
  const [proveedores, setProveedores] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyItem)

  const fetchData = async () => {
    try {
      const [iRes, pRes] = await Promise.all([
        axios.get('/api/v1/inventario/'),
        axios.get('/api/v1/proveedores/'),
      ])
      setInventario(iRes.data)
      setFiltered(iRes.data)
      setProveedores(pRes.data)
    } catch { /* API not ready */ }
  }

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(inventario.filter((i) =>
      i.nombre.toLowerCase().includes(q) ||
      i.codigo_barras.toLowerCase().includes(q)
    ))
  }, [search, inventario])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      precio_compra: parseFloat(form.precio_compra) || 0,
      precio_venta: parseFloat(form.precio_venta) || 0,
      stock_actual: parseFloat(form.stock_actual) || 0,
      stock_minimo: parseFloat(form.stock_minimo) || 0,
      proveedor_id: form.proveedor_id ? parseInt(form.proveedor_id) : null,
    }
    try {
      if (editing) {
        await axios.put(`/api/v1/inventario/${editing}`, payload)
      } else {
        await axios.post('/api/v1/inventario/', payload)
      }
      setShowModal(false)
      setEditing(null)
      setForm(emptyItem)
      fetchData()
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al guardar')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este producto?')) return
    await axios.delete(`/api/v1/inventario/${id}`)
    fetchData()
  }

  const openEdit = (i) => {
    setEditing(i.id)
    setForm({
      codigo_barras: i.codigo_barras, nombre: i.nombre, descripcion: i.descripcion || '',
      precio_compra: i.precio_compra, precio_venta: i.precio_venta,
      stock_actual: i.stock_actual, stock_minimo: i.stock_minimo,
      unidad_medida: i.unidad_medida || 'PZA', proveedor_id: i.proveedor_id || '',
    })
    setShowModal(true)
  }

  const isLowStock = (item) => parseFloat(item.stock_actual) <= parseFloat(item.stock_minimo)
  const getProvName = (id) => proveedores.find((p) => p.id === id)?.nombre || '-'

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Package size={28} /> Catálogo de Inventario
          </h1>
          <p className="text-dark-400 mt-1">
            {isVendedor
              ? 'Consulta el catálogo de productos y existencias disponibles'
              : 'Gestión del inventario base de productos'
            }
          </p>
        </div>
        {!isVendedor && (
          <button
            onClick={() => { setEditing(null); setForm(emptyItem); setShowModal(true) }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-medium text-sm hover:from-primary-500 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/25"
            id="btn-new-product"
          >
            <Plus size={18} /> Nuevo Producto
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
        <input type="text" placeholder="Buscar por nombre o código de barras..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-11 pr-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-dark-200 placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
          id="inventory-search" />
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" id="inventory-table">
            <thead>
              <tr className="border-b border-dark-700/50 bg-dark-800/40">
                <th className="text-left py-3.5 px-4 text-dark-400 font-medium">Código</th>
                <th className="text-left py-3.5 px-4 text-dark-400 font-medium">Producto</th>
                {!isVendedor && <th className="text-right py-3.5 px-4 text-dark-400 font-medium">P. Compra</th>}
                <th className="text-right py-3.5 px-4 text-dark-400 font-medium">P. Venta</th>
                <th className="text-right py-3.5 px-4 text-dark-400 font-medium">Stock</th>
                <th className="text-left py-3.5 px-4 text-dark-400 font-medium">Unidad</th>
                {!isVendedor && <th className="text-left py-3.5 px-4 text-dark-400 font-medium">Proveedor</th>}
                {!isVendedor && <th className="text-center py-3.5 px-4 text-dark-400 font-medium">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className={`border-b border-dark-800/50 hover:bg-dark-800/30 transition-colors ${isLowStock(item) ? 'bg-red-500/5' : ''}`}>
                  <td className="py-3 px-4 text-dark-300 font-mono text-xs">{item.codigo_barras}</td>
                  <td className="py-3 px-4 text-white font-medium">
                    <div className="flex items-center gap-2">
                      {item.nombre}
                      {isLowStock(item) && (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-orange-400 bg-orange-400/10 px-1.5 py-0.5 rounded-md">
                          <AlertTriangle size={10} /> Stock bajo
                        </span>
                      )}
                    </div>
                    {item.descripcion && <p className="text-xs text-dark-500 mt-0.5 truncate max-w-[220px]">{item.descripcion}</p>}
                  </td>
                  {!isVendedor && <td className="py-3 px-4 text-right text-dark-300">C${parseFloat(item.precio_compra).toFixed(2)}</td>}
                  <td className="py-3 px-4 text-right text-emerald-400 font-medium">C${parseFloat(item.precio_venta).toFixed(2)}</td>
                  <td className={`py-3 px-4 text-right font-bold ${isLowStock(item) ? 'text-red-400' : 'text-white'}`}>
                    {parseFloat(item.stock_actual).toFixed(0)}
                    <span className="text-dark-500 font-normal text-xs ml-1">{item.unidad_medida}</span>
                  </td>
                  <td className="py-3 px-4 text-dark-400 text-xs uppercase">{item.unidad_medida}</td>
                  {!isVendedor && <td className="py-3 px-4 text-dark-300 text-xs">{getProvName(item.proveedor_id)}</td>}
                  {!isVendedor && (
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => openEdit(item)} className="p-2 rounded-lg text-dark-400 hover:text-amber-400 hover:bg-amber-500/10 transition-all" title="Editar"><Pencil size={16} /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg text-dark-400 hover:text-red-400 hover:bg-red-500/10 transition-all" title="Eliminar"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={isVendedor ? 5 : 8} className="py-12 text-center text-dark-500">No se encontraron productos</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass rounded-2xl w-full max-w-lg p-6 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">{editing ? 'Editar Producto' : 'Nuevo Producto'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700/50"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1.5">Código de Barras</label>
                  <input type="text" required value={form.codigo_barras} onChange={(e) => setForm({ ...form, codigo_barras: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-primary-500/50" />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1.5">Unidad de Medida</label>
                  <select value={form.unidad_medida} onChange={(e) => setForm({ ...form, unidad_medida: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50">
                    <option value="PZA">Pieza (PZA)</option>
                    <option value="KG">Kilogramo (KG)</option>
                    <option value="LT">Litro (LT)</option>
                    <option value="MT">Metro (MT)</option>
                    <option value="CJ">Caja (CJ)</option>
                    <option value="PAQ">Paquete (PAQ)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Nombre del Producto</label>
                <input type="text" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50" />
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Descripción</label>
                <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} rows={2}
                  className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1.5">Precio de Compra</label>
                  <input type="number" step="0.01" min="0" value={form.precio_compra} onChange={(e) => setForm({ ...form, precio_compra: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50" />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1.5">Precio de Venta</label>
                  <input type="number" step="0.01" min="0" value={form.precio_venta} onChange={(e) => setForm({ ...form, precio_venta: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-dark-300 mb-1.5">Stock Actual</label>
                  <input type="number" step="0.01" min="0" value={form.stock_actual} onChange={(e) => setForm({ ...form, stock_actual: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50" />
                </div>
                <div>
                  <label className="block text-sm text-dark-300 mb-1.5">Stock Mínimo</label>
                  <input type="number" step="0.01" min="0" value={form.stock_minimo} onChange={(e) => setForm({ ...form, stock_minimo: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-dark-300 mb-1.5">Proveedor</label>
                <select value={form.proveedor_id} onChange={(e) => setForm({ ...form, proveedor_id: e.target.value })}
                  className="w-full px-4 py-2.5 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50">
                  <option value="">Sin proveedor asignado</option>
                  {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-dark-700/50 text-dark-300 rounded-xl text-sm hover:bg-dark-700/30 transition-all">Cancelar</button>
                <button type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl text-sm font-medium hover:from-primary-500 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/25">
                  {editing ? 'Guardar Cambios' : 'Crear Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

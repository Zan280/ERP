import { useEffect, useState } from 'react'
import { Package, Users, UserCircle, Truck, AlertTriangle, TrendingUp } from 'lucide-react'
import axios from 'axios'

const statCards = [
  { key: 'productos', label: 'Productos', icon: Package, color: 'from-primary-500 to-primary-700', fetch: '/api/v1/inventario/' },
  { key: 'clientes', label: 'Clientes', icon: UserCircle, color: 'from-emerald-500 to-emerald-700', fetch: '/api/v1/clientes/' },
  { key: 'proveedores', label: 'Proveedores', icon: Truck, color: 'from-amber-500 to-amber-700', fetch: '/api/v1/proveedores/' },
  { key: 'usuarios', label: 'Usuarios', icon: Users, color: 'from-rose-500 to-rose-700', fetch: '/api/v1/usuarios/' },
]

export default function Dashboard() {
  const [counts, setCounts] = useState({ productos: 0, clientes: 0, proveedores: 0, usuarios: 0 })
  const [lowStock, setLowStock] = useState([])

  useEffect(() => {
    // Fetch counts from each endpoint
    statCards.forEach(async (card) => {
      try {
        const res = await axios.get(card.fetch)
        setCounts((prev) => ({ ...prev, [card.key]: res.data.length }))

        // Check low stock for inventory
        if (card.key === 'productos') {
          const low = res.data.filter((p) => parseFloat(p.stock_actual) <= parseFloat(p.stock_minimo))
          setLowStock(low)
        }
      } catch {
        // API might not be available yet
      }
    })
  }, [])

  return (
    <div className="animate-fade-in">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-dark-400 mt-1">Resumen general del sistema ERP</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((card) => (
          <div
            key={card.key}
            className="glass rounded-2xl p-5 hover:border-dark-600/70 transition-all duration-300 group"
            id={`stat-${card.key}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <card.icon size={22} className="text-white" />
              </div>
              <TrendingUp size={16} className="text-dark-500" />
            </div>
            <p className="text-3xl font-bold text-white">{counts[card.key]}</p>
            <p className="text-sm text-dark-400 mt-1">{card.label} registrados</p>
          </div>
        ))}
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
              <AlertTriangle size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Alerta de Stock Bajo</h2>
              <p className="text-sm text-dark-400">{lowStock.length} producto(s) por debajo del stock mínimo</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-700/50">
                  <th className="text-left py-3 px-4 text-dark-400 font-medium">Código</th>
                  <th className="text-left py-3 px-4 text-dark-400 font-medium">Producto</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium">Stock Actual</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium">Stock Mínimo</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((item) => (
                  <tr key={item.id} className="border-b border-dark-800/50 hover:bg-dark-800/30 transition-colors">
                    <td className="py-3 px-4 text-dark-200 font-mono">{item.codigo_barras}</td>
                    <td className="py-3 px-4 text-white">{item.nombre}</td>
                    <td className="py-3 px-4 text-right text-red-400 font-semibold">{item.stock_actual}</td>
                    <td className="py-3 px-4 text-right text-dark-300">{item.stock_minimo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Welcome Card if no data */}
      {Object.values(counts).every((c) => c === 0) && (
        <div className="glass rounded-2xl p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center mx-auto mb-4">
            <Package size={32} className="text-white" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">¡Bienvenido al ERP!</h2>
          <p className="text-dark-400 max-w-md mx-auto">
            El sistema está listo. Comienza registrando tus primeros clientes, proveedores y productos
            usando el menú de navegación lateral.
          </p>
        </div>
      )}
    </div>
  )
}

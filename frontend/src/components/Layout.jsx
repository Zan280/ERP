import { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserCircle,
  Truck,
  Package,
  ChevronLeft,
  ChevronRight,
  Menu,
  Bell,
  Search,
} from 'lucide-react'

const navItems = [
  { to: '/',            icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/usuarios',    icon: Users,           label: 'Usuarios' },
  { to: '/clientes',    icon: UserCircle,      label: 'Clientes' },
  { to: '/proveedores', icon: Truck,           label: 'Proveedores' },
  { to: '/inventario',  icon: Package,         label: 'Inventario' },
]

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      {/* ======= SIDEBAR ======= */}
      <aside
        className={`glass flex flex-col border-r border-dark-700/50 transition-all duration-300 ease-in-out ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {/* Logo / Header */}
        <div className="flex items-center h-16 px-4 border-b border-dark-700/50">
          {!collapsed && (
            <div className="flex items-center gap-3 animate-fade-in">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <span className="text-lg font-semibold text-white tracking-tight">ERP System</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700/50 transition-all"
            id="sidebar-toggle"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-primary-600/20 text-primary-400 shadow-lg shadow-primary-500/10'
                    : 'text-dark-400 hover:text-white hover:bg-dark-700/40'
                }`
              }
              id={`nav-${item.label.toLowerCase()}`}
            >
              <item.icon size={20} className="shrink-0" />
              {!collapsed && <span className="animate-fade-in">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="p-4 border-t border-dark-700/50 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">AD</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">Administrador</p>
                <p className="text-xs text-dark-400 truncate">admin@erp.local</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* ======= MAIN CONTENT ======= */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 glass border-b border-dark-700/50 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
              <input
                type="text"
                placeholder="Buscar..."
                className="pl-10 pr-4 py-2 bg-dark-800/60 border border-dark-700/50 rounded-xl text-sm text-dark-200 placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 w-72 transition-all"
                id="global-search"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700/50 relative transition-all"
              id="notifications-btn"
            >
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full"></span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

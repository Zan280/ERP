import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAuthorizedMenu } from '../lib/roles';
import {
  LayoutDashboard,
  Users,
  UserCircle,
  Truck,
  Package,
  Store,
  FolderTree,
  ArrowLeftRight,
  Shuffle,
  BookOpen,
  Coins,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';

// Mapeador de iconos de Lucide
const iconMap = {
  LayoutDashboard,
  Users,
  UserCircle,
  Truck,
  Package,
  Store,
  FolderTree,
  ArrowLeftRight,
  Shuffle,
  BookOpen,
  Coins,
  BarChart3
};

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Cargar navegación autorizada según rol
  const menuItems = getAuthorizedMenu(user?.role_nombre);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-dark-950 text-slate-800 dark:text-dark-100 transition-colors duration-300">
      {/* ======= SIDEBAR ======= */}
      <aside
        className={`glass flex flex-col border-r border-slate-200 dark:border-dark-700/50 transition-all duration-300 ease-in-out ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {/* Logo / Header */}
        <div className="flex items-center h-16 px-4 border-b border-slate-200 dark:border-dark-700/50 bg-white/50 dark:bg-dark-900/10">
          {!collapsed && (
            <div className="flex items-center gap-3 animate-fade-in">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-650 to-violet-500 flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">ERP Multisucursal</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:text-dark-400 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-dark-700/50 transition-all"
            id="sidebar-toggle"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const IconComponent = iconMap[item.icon] || Package;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                    isActive
                      ? 'bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900 dark:text-dark-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-dark-700/40'
                  }`
                }
                id={`nav-${item.name.toLowerCase().replace(/ /g, '-')}`}
              >
                <IconComponent size={18} className="shrink-0" />
                {!collapsed && <span className="animate-fade-in">{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer (User Info & Logout) */}
        <div className="p-4 border-t border-slate-200 dark:border-dark-700/50 bg-white/40 dark:bg-dark-900/10">
          {!collapsed ? (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-700 flex items-center justify-center shadow-sm">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{user?.nombre}</p>
                  <p className="text-[10px] font-semibold text-slate-400 dark:text-dark-500 truncate leading-none mt-0.5">{user?.role_nombre}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition-colors"
              >
                <LogOut size={14} />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition-colors flex justify-center"
              title="Cerrar Sesión"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* ======= MAIN CONTENT ======= */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 glass border-b border-slate-200 dark:border-dark-700/50 flex items-center justify-between px-6 shadow-sm dark:shadow-none bg-white/80 dark:bg-dark-950/80">
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-slate-400 dark:text-dark-500">
              ERP Multisucursal
            </span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}


import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import LoginPage from './components/LoginPage';

// Vistas existentes
import UsersView from './views/UsersView';
import ClientsView from './views/ClientsView';
import SuppliersView from './views/SuppliersView';
import InventoryView from './views/InventoryView';

// Nuevas vistas multisucursal, kardex y contabilidad
import BranchesView from './views/BranchesView';
import CategoriesView from './views/CategoriesView';
import MovementsView from './views/MovementsView';
import TransfersView from './views/TransfersView';
import KardexView from './views/KardexView';
import AccountingView from './views/AccountingView';
import ReportsView from './views/ReportsView';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          {/* Ruta pública */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rutas protegidas bajo el Layout común */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Todos los roles autenticados acceden al dashboard y al catálogo */}
            <Route index element={<Dashboard />} />
            <Route path="inventario" element={<InventoryView />} />
            <Route path="movimientos" element={<MovementsView />} />
            <Route path="traslados" element={<TransfersView />} />

            {/* Rutas exclusivas para Administrador Global */}
            <Route 
              path="usuarios" 
              element={
                <ProtectedRoute allowedRoles={['Administrador Global']}>
                  <UsersView />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="clientes" 
              element={
                <ProtectedRoute allowedRoles={['Administrador Global']}>
                  <ClientsView />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="proveedores" 
              element={
                <ProtectedRoute allowedRoles={['Administrador Global']}>
                  <SuppliersView />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="sucursales" 
              element={
                <ProtectedRoute allowedRoles={['Administrador Global']}>
                  <BranchesView />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="categorias" 
              element={
                <ProtectedRoute allowedRoles={['Administrador Global']}>
                  <CategoriesView />
                </ProtectedRoute>
              } 
            />

            {/* Rutas compartidas por Admin y Contador */}
            <Route 
              path="kardex" 
              element={
                <ProtectedRoute allowedRoles={['Administrador Global', 'Contador']}>
                  <KardexView />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="contabilidad" 
              element={
                <ProtectedRoute allowedRoles={['Administrador Global', 'Contador']}>
                  <AccountingView />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="reportes" 
              element={
                <ProtectedRoute allowedRoles={['Administrador Global', 'Contador']}>
                  <ReportsView />
                </ProtectedRoute>
              } 
            />
          </Route>
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;


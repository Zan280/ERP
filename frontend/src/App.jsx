import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './components/Dashboard'
import UsersView from './views/UsersView'
import ClientsView from './views/ClientsView'
import SuppliersView from './views/SuppliersView'
import InventoryView from './views/InventoryView'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="usuarios" element={<UsersView />} />
        <Route path="clientes" element={<ClientsView />} />
        <Route path="proveedores" element={<SuppliersView />} />
        <Route path="inventario" element={<InventoryView />} />
      </Route>
    </Routes>
  )
}

export default App

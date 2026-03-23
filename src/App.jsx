import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout';
import Dashboard from './features/dashboard/Dashboard';
import VentasPage from './features/ventas/VentasPage';
import InventarioPage from './features/inventario/InventarioPage';
import InventarioCompletoPage from './features/inventario/InventarioCompletoPage';
import ContabilidadPage from './features/contabilidad/ContabilidadPage';
import PagosPage from './features/pagos/PagosPage';
import ClientesPage from './features/clientes/ClientesPage';
import VendedoresPage from './features/vendedores/VendedoresPage';
import RemesasPage from './features/remesas/RemesasPage';
import CombosPage from './features/combos/CombosPage';
import { useAuthStore } from './stores';

function App() {
  const { isAuthenticated, login } = useAuthStore();

  // Auto-login for demo purposes
  useEffect(() => {
    if (!isAuthenticated) {
      login({
        id: 1,
        name: 'Admin User',
        email: 'admin@deliveryhome.com',
        role: 'admin',
      });
    }
  }, [isAuthenticated, login]);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout><Dashboard /></MainLayout>} />
        <Route path="/dashboard" element={<MainLayout><Dashboard /></MainLayout>} />
        <Route path="/ventas" element={<MainLayout><VentasPage /></MainLayout>} />
        <Route path="/inventario" element={<MainLayout><InventarioPage /></MainLayout>} />
        <Route path="/inventario-completo" element={<MainLayout><InventarioCompletoPage /></MainLayout>} />
        <Route path="/contabilidad" element={<MainLayout><ContabilidadPage /></MainLayout>} />
        <Route path="/pagos" element={<MainLayout><PagosPage /></MainLayout>} />
        <Route path="/clientes" element={<MainLayout><ClientesPage /></MainLayout>} />
        <Route path="/vendedores" element={<MainLayout><VendedoresPage /></MainLayout>} />
        <Route path="/remesas" element={<MainLayout><RemesasPage /></MainLayout>} />
        <Route path="/combos" element={<MainLayout><CombosPage /></MainLayout>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '../components/layout';
import Dashboard from '../features/dashboard/Dashboard';
import VentasPage from '../features/ventas/VentasPage';
import InventarioPage from '../features/inventario/InventarioPage';
import ContabilidadPage from '../features/contabilidad/ContabilidadPage';
import PagosPage from '../features/pagos/PagosPage';
import ClientesPage from '../features/clientes/ClientesPage';
import { useAuthStore } from '../stores';

export const AppRouter = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <Router>
      <Routes>
        {isAuthenticated ? (
          <Route element={<MainLayout><Dashboard /></MainLayout>}>
            {/* Dashboard */}
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Ventas */}
            <Route path="/ventas" element={<MainLayout><VentasPage /></MainLayout>} />

            {/* Inventario */}
            <Route path="/inventario" element={<MainLayout><InventarioPage /></MainLayout>} />

            {/* Contabilidad */}
            <Route path="/contabilidad" element={<MainLayout><ContabilidadPage /></MainLayout>} />

            {/* Pagos */}
            <Route path="/pagos" element={<MainLayout><PagosPage /></MainLayout>} />

            {/* Clientes */}
            <Route path="/clientes" element={<MainLayout><ClientesPage /></MainLayout>} />
          </Route>
        ) : (
          <>
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </Router>
  );
};

export default AppRouter;

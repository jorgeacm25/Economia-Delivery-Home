import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Package,
  ShoppingCart,
  DollarSign,
  Users,
  Home,
  Truck,
  Boxes,
  UserRound,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { useUIStore } from '../../stores';

const menuItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: Home,
    path: '/dashboard',
  },
  {
    id: 'ventas',
    label: 'Ventas',
    icon: ShoppingCart,
    path: '/ventas',
  },
  {
    id: 'inventario',
    label: 'Inventario',
    icon: Package,
    path: '/inventario',
  },
  {
    id: 'inventario-completo',
    label: 'Inventario Completo',
    icon: Boxes,
    path: '/inventario-completo',
  },
  {
    id: 'contabilidad',
    label: 'Contabilidad',
    icon: BarChart3,
    path: '/contabilidad',
  },
  {
    id: 'pagos',
    label: 'Pagos',
    icon: DollarSign,
    path: '/pagos',
  },
  {
    id: 'clientes',
    label: 'Clientes',
    icon: Users,
    path: '/clientes',
  },
  {
    id: 'vendedores',
    label: 'Vendedores',
    icon: UserRound,
    path: '/vendedores',
  },
  {
    id: 'remesas',
    label: 'Remesas',
    icon: Truck,
    path: '/remesas',
  },
  {
    id: 'combos',
    label: 'Estructura Combos',
    icon: Boxes,
    path: '/combos',
  },
];

export const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { setActiveModule, sidebarCollapsed, toggleSidebarCollapsed } = useUIStore();

  const handleNavClick = (id) => {
    setActiveModule(id);
    onClose?.();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-30"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static top-16 bottom-0 left-0 ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'} w-64 bg-white/95 backdrop-blur-sm border-r-2 border-orange-200 text-gray-900 transform transition-all duration-300 ease-in-out z-40 overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="hidden lg:flex items-center justify-end p-2 border-b border-orange-100">
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            className="p-2 rounded-lg hover:bg-orange-100 text-orange-700"
            title={sidebarCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
          >
            {sidebarCollapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => handleNavClick(item.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-colors ${
                  isActive
                      ? 'bg-green-600 text-white'
                      : 'text-gray-800 hover:bg-orange-100 hover:text-orange-800'
                }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon size={20} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;

import { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import fondo from '../../assets/fondo.png';
import logoFondo from '../../assets/LogoFondo.png';
import { useUIStore } from '../../stores';

export const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { sidebarCollapsed } = useUIStore();

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <div
        className="fixed inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${fondo})` }}
      />

      <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
        <img
          src={logoFondo}
          alt="Logo Fondo"
          className="w-3/4 sm:w-2/3 md:w-1/2 lg:w-2/5 xl:w-1/3 object-contain opacity-15"
        />
      </div>

      <div className="relative z-10 flex min-h-screen">
        <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />

        <div className={`flex flex-col flex-1 overflow-hidden transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-0' : 'lg:ml-0'}`}>
          <Header onSidebarToggle={handleSidebarToggle} />

          <main className="flex-1 overflow-y-auto">
            <div className="p-4 sm:p-6 max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;

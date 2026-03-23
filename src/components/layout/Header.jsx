import { Menu, LogOut } from 'lucide-react';
import { useAuthStore } from '../../stores';
import logo from '../../assets/Group 6.jpg';

export const Header = ({ onSidebarToggle }) => {
  const { user, logout } = useAuthStore();
  
  return (
    <header className="bg-white shadow-lg py-2 w-full sticky top-0 z-40">
      <div className="flex items-center justify-between w-full px-2 sm:px-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onSidebarToggle}
            className="p-2 rounded-lg hover:bg-orange-100 text-orange-700 lg:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu size={22} />
          </button>

          <button
            type="button"
            className="flex items-center rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
            title="Delivery Home"
            aria-label="Delivery Home"
          >
            <img src={logo} alt="Delivery Home" className="h-12 sm:h-14 md:h-16 w-auto" />
          </button>
        </div>

        <h1 className="font-black text-xl sm:text-2xl md:text-3xl text-center">
          <span className="text-green-600">Economía</span>{' '}
          <span className="text-orange-500">Delivery Home</span>
        </h1>

        <div className="flex items-center gap-2 sm:gap-4">
          {user ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-bold text-gray-800">{user.name}</p>
                <p className="text-xs text-gray-600">{user.email}</p>
              </div>
              <button
                onClick={logout}
                className="px-4 py-2 border-2 border-red-700 bg-white text-red-800 font-extrabold rounded-lg hover:bg-red-100 text-sm"
                title="Logout"
              >
                <span className="hidden sm:inline">Cerrar Sesion</span>
                <span className="sm:hidden"><LogOut size={18} /></span>
              </button>
            </div>
          ) : (
            <span className="text-sm text-gray-600">No user</span>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

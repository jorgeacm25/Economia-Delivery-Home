import { create } from 'zustand';

export const useUIStore = create((set) => ({
  sidebarOpen: true,
  sidebarCollapsed: false,
  activeModule: 'dashboard',
  
  toggleSidebar: () => set((state) => ({
    sidebarOpen: !state.sidebarOpen,
  })),

  toggleSidebarCollapsed: () => set((state) => ({
    sidebarCollapsed: !state.sidebarCollapsed,
  })),
  
  setActiveModule: (module) => set({
    activeModule: module,
  }),
}));

export default useUIStore;

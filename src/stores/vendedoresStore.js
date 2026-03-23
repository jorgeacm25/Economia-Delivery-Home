import { create } from 'zustand';

const vendedoresIniciales = [
  { id: 1, nombre: 'Vendedor 1', telefono: '+53 5555-7001', activo: true, cliente_id: null },
  { id: 2, nombre: 'Vendedor 2', telefono: '+53 5555-7002', activo: true, cliente_id: null },
  { id: 3, nombre: 'Vendedor 3', telefono: '+53 5555-7003', activo: true, cliente_id: null },
];

export const useVendedoresStore = create((set) => ({
  vendedores: vendedoresIniciales,

  agregarVendedor: ({ nombre, telefono }) => {
    const nombreLimpio = (nombre || '').trim();
    if (!nombreLimpio) return { ok: false, error: 'El nombre del vendedor es obligatorio.' };

    let nuevoVendedor = null;
    set((state) => {
      const existe = state.vendedores.some((v) => v.nombre.toLowerCase() === nombreLimpio.toLowerCase());
      if (existe) return state;

      nuevoVendedor = {
        id: Math.max(...state.vendedores.map((v) => v.id), 0) + 1,
        nombre: nombreLimpio,
        telefono: (telefono || '').trim(),
        activo: true,
        cliente_id: null,
      };
      return { vendedores: [nuevoVendedor, ...state.vendedores] };
    });

    if (!nuevoVendedor) return { ok: false, error: 'Ya existe un vendedor con ese nombre.' };
    return { ok: true, vendedor: nuevoVendedor };
  },

  vincularClienteVendedor: (vendedorId, clienteId) => {
    set((state) => ({
      vendedores: state.vendedores.map((vendedor) =>
        vendedor.id === Number(vendedorId)
          ? { ...vendedor, cliente_id: Number(clienteId) }
          : vendedor
      ),
    }));
  },

  toggleActivo: (vendedorId) => {
    set((state) => ({
      vendedores: state.vendedores.map((vendedor) =>
        vendedor.id === Number(vendedorId)
          ? { ...vendedor, activo: !vendedor.activo }
          : vendedor
      ),
    }));
  },
}));

export default useVendedoresStore;

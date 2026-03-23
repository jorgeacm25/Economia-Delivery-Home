import { create } from 'zustand';

// Datos iniciales de demo
const clientesDemoInicial = [
  {
    id: 1,
    nombre: 'Juan Pérez',
    telefono: '+53 5555-1234',
    deuda_actual: 150.50,
    email: 'juan@example.com',
    direccion: 'Calle 1, Apto 101',
    fecha_registro: '2025-01-15',
    historial_compras: [
      { id: 1, fecha: '2025-03-20', monto: 45.00, estado: 'pagado' },
      { id: 2, fecha: '2025-03-18', monto: 78.50, estado: 'pagado' },
      { id: 3, fecha: '2025-03-15', monto: 150.50, estado: 'pendiente' },
    ]
  },
  {
    id: 2,
    nombre: 'María García',
    telefono: '+53 5555-2345',
    deuda_actual: 0,
    email: 'maria@example.com',
    direccion: 'Calle 2, Apto 202',
    fecha_registro: '2025-02-10',
    historial_compras: [
      { id: 4, fecha: '2025-03-19', monto: 62.75, estado: 'pagado' },
      { id: 5, fecha: '2025-03-10', monto: 88.00, estado: 'pagado' },
    ]
  },
  {
    id: 3,
    nombre: 'Carlos López',
    telefono: '+53 5555-3456',
    deuda_actual: 320.25,
    email: 'carlos@example.com',
    direccion: 'Calle 3, Apto 303',
    fecha_registro: '2025-01-20',
    historial_compras: [
      { id: 6, fecha: '2025-03-17', monto: 120.00, estado: 'pendiente' },
      { id: 7, fecha: '2025-03-12', monto: 200.25, estado: 'pendiente' },
      { id: 8, fecha: '2025-02-28', monto: 95.50, estado: 'pagado' },
    ]
  },
];

export const useClientesStore = create((set, get) => ({
  clientes: clientesDemoInicial,
  clienteSeleccionado: null,
  filtro: '',

  // Obtener todos los clientes
  getClientes: () => {
    // Retorna desde el state
  },

  // Buscar clientes por nombre o teléfono
  buscarClientes: (termino) => set(() => ({
    filtro: termino,
  })),

  // Obtener clientes filtrados
  getClientesFiltrados: () => {
    // Se maneja en el componente
  },

  // Agregar nuevo cliente
  agregarCliente: (cliente) => set((state) => {
    const nuevoCliente = {
      ...cliente,
      id: Math.max(...state.clientes.map(c => c.id), 0) + 1,
      fecha_registro: new Date().toISOString().split('T')[0],
      historial_compras: [],
    };
    return {
      clientes: [...state.clientes, nuevoCliente],
    };
  }),

  getOrCreateClientePorNombre: (nombre, extra = {}) => {
    const nombreLimpio = (nombre || '').trim();
    if (!nombreLimpio) return null;

    const existente = get().clientes.find(
      (cliente) => cliente.nombre.toLowerCase() === nombreLimpio.toLowerCase()
    );
    if (existente) return existente.id;

    const state = get();
    const nuevoId = Math.max(...state.clientes.map((c) => c.id), 0) + 1;
    const nuevoCliente = {
      id: nuevoId,
      nombre: nombreLimpio,
      telefono: extra.telefono || '',
      deuda_actual: 0,
      email: extra.email || '',
      direccion: extra.direccion || 'Creado desde vendedor',
      fecha_registro: new Date().toISOString().split('T')[0],
      historial_compras: [],
      tipo_origen: extra.tipo_origen || 'vendedor',
    };

    set((prev) => ({
      clientes: [...prev.clientes, nuevoCliente],
    }));

    return nuevoId;
  },

  // Actualizar cliente
  actualizarCliente: (id, datosActualizados) => set((state) => ({
    clientes: state.clientes.map(cliente =>
      cliente.id === id ? { ...cliente, ...datosActualizados } : cliente
    ),
  })),

  // Eliminar cliente
  eliminarCliente: (id) => set((state) => ({
    clientes: state.clientes.filter(cliente => cliente.id !== id),
  })),

  // Seleccionar cliente para ver detalle
  seleccionarCliente: (id) => set((state) => ({
    clienteSeleccionado: state.clientes.find(c => c.id === id),
  })),

  // Deseleccionar cliente
  deseleccionarCliente: () => set({
    clienteSeleccionado: null,
  }),

  // Agregar compra al historial
  agregarCompra: (clienteId, compra) => set((state) => ({
    clientes: state.clientes.map(cliente => {
      if (cliente.id === clienteId) {
        return {
          ...cliente,
          historial_compras: [
            ...cliente.historial_compras,
            { id: Date.now() + Math.floor(Math.random() * 1000), ...compra }
          ],
        };
      }
      return cliente;
    }),
  })),

  // Eliminar compra de historial por referencia de venta
  removerCompraPorVenta: (clienteId, ventaId) => set((state) => ({
    clientes: state.clientes.map((cliente) => {
      if (cliente.id !== clienteId) return cliente;
      return {
        ...cliente,
        historial_compras: cliente.historial_compras.filter(
          (compra) => compra.referencia_venta !== ventaId
        ),
      };
    }),
  })),

  // Ajustar deuda incrementalmente (delta puede ser positivo o negativo)
  ajustarDeuda: (clienteId, delta) => set((state) => ({
    clientes: state.clientes.map((cliente) => {
      if (cliente.id !== clienteId) return cliente;
      const deudaNueva = Number((cliente.deuda_actual + delta).toFixed(2));
      return {
        ...cliente,
        deuda_actual: deudaNueva < 0 ? 0 : deudaNueva,
      };
    }),
  })),

  // Actualizar deuda
  actualizarDeuda: (clienteId, nuevoMonto) => set((state) => ({
    clientes: state.clientes.map(cliente =>
      cliente.id === clienteId
        ? { ...cliente, deuda_actual: nuevoMonto }
        : cliente
    ),
  })),
}));

export default useClientesStore;

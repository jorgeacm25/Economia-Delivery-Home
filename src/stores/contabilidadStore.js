import { create } from 'zustand';

const movimientosIniciales = [];

const inicioDelDia = (fecha) => {
  const d = new Date(fecha);
  d.setHours(0, 0, 0, 0);
  return d;
};

const inicioDeSemana = (fecha) => {
  const d = inicioDelDia(fecha);
  const diaSemana = d.getDay();
  const offset = diaSemana === 0 ? 6 : diaSemana - 1;
  d.setDate(d.getDate() - offset);
  return d;
};

const inicioDeMes = (fecha) => {
  const d = inicioDelDia(fecha);
  d.setDate(1);
  return d;
};

const resumenDesde = (movimientos, desde) => {
  let ingresos = 0;
  let egresos = 0;

  movimientos.forEach((m) => {
    const fechaMov = inicioDelDia(m.fecha);
    if (fechaMov < desde) return;

    if (m.tipo === 'ingreso') ingresos += m.monto;
    if (m.tipo === 'egreso') egresos += m.monto;
  });

  return {
    ingresos,
    egresos,
    utilidad: ingresos - egresos,
  };
};

export const useContabilidadStore = create((set, get) => ({
  movimientos: movimientosIniciales,

  registrarMovimiento: ({ tipo, monto, referencia, fecha, detalle }) => {
    const { movimientos } = get();
    const tipoNormalizado = tipo === 'egreso' ? 'egreso' : 'ingreso';
    const nuevo = {
      id: Math.max(...movimientos.map((m) => m.id), 0) + 1,
      tipo: tipoNormalizado,
      monto: Number(monto),
      referencia: referencia || `${tipoNormalizado}:manual`,
      fecha: fecha || new Date().toISOString().split('T')[0],
      detalle: detalle || null,
    };

    set({ movimientos: [nuevo, ...movimientos] });
    return nuevo;
  },

  registrarIngreso: ({ fecha, monto, referencia, detalle }) => {
    return get().registrarMovimiento({
      tipo: 'ingreso',
      monto,
      referencia,
      fecha,
      detalle,
    });
  },

  registrarEgreso: ({ fecha, monto, referencia, detalle }) => {
    return get().registrarMovimiento({
      tipo: 'egreso',
      monto,
      referencia,
      fecha,
      detalle,
    });
  },

  eliminarMovimientosPorReferenciaVenta: (ventaId) => {
    set((state) => ({
      movimientos: state.movimientos.filter((m) => m.referencia !== `venta:${ventaId}`),
    }));
  },

  eliminarMovimientosPorReferenciaPago: (pagoId) => {
    set((state) => ({
      movimientos: state.movimientos.filter((m) => !m.referencia.startsWith(`pago:${pagoId}`)),
    }));
  },

  getResumenDiario: () => {
    const { movimientos } = get();
    return resumenDesde(movimientos, inicioDelDia(new Date()));
  },

  getResumenSemanal: () => {
    const { movimientos } = get();
    return resumenDesde(movimientos, inicioDeSemana(new Date()));
  },

  getResumenMensual: () => {
    const { movimientos } = get();
    return resumenDesde(movimientos, inicioDeMes(new Date()));
  },

  getUtilidadTotal: () => {
    const { movimientos } = get();
    const resumen = resumenDesde(movimientos, new Date('2000-01-01'));
    return resumen.utilidad;
  },

  getBalance: () => {
    const { movimientos } = get();
    return movimientos.reduce((acc, m) => {
      if (m.tipo === 'ingreso') return acc + m.monto;
      return acc - m.monto;
    }, 0);
  },
}));

export default useContabilidadStore;

import { create } from 'zustand';
import { useContabilidadStore } from './contabilidadStore';
import { useInventarioStore } from './inventarioStore';
import { useVentasStore } from './ventasStore';
import { calcularDistribucionGananciaVenta } from '../utils/distribucionGanancias';

const pagosIniciales = [];

const normalizarTipoPago = (tipo) =>
  tipo === 'pago a vendedores' ? 'pago a vendedores' : 'pago a trabajadores';

export const usePagosStore = create((set, get) => ({
  pagos: pagosIniciales,

  calcularMontoObjetivoPorVenta: (venta, tipo) => {
    if (!venta || venta.estado === 'cancelado') return 0;
    const inventarioStore = useInventarioStore.getState();
    const dist = calcularDistribucionGananciaVenta(venta, inventarioStore.productos);

    if (normalizarTipoPago(tipo) === 'pago a vendedores') {
      return Number(dist.vendedores.toFixed(2));
    }

    return Number(dist.trabajadores.toFixed(2));
  },

  getPagadoPorVentaYTipo: (ventaId, tipo) => {
    const tipoNormalizado = normalizarTipoPago(tipo);
    const ventaNum = Number(ventaId);
    return get().pagos
      .filter((p) => Number(p.referencia) === ventaNum && p.tipo === tipoNormalizado)
      .reduce((acc, p) => acc + (Number(p.monto) || 0), 0);
  },

  getPendientePorVentaYTipo: (ventaId, tipo) => {
    const ventasStore = useVentasStore.getState();
    const venta = ventasStore.ventas.find((v) => v.id === Number(ventaId));
    if (!venta || venta.estado === 'cancelado') return 0;

    const objetivo = get().calcularMontoObjetivoPorVenta(venta, tipo);
    const pagado = get().getPagadoPorVentaYTipo(ventaId, tipo);
    return Math.max(0, Number((objetivo - pagado).toFixed(2)));
  },

  crearPago: ({ fecha, tipo, persona, monto, referencia }) => {
    const { pagos } = get();
    const contabilidadStore = useContabilidadStore.getState();
    const ventasStore = useVentasStore.getState();
    const tipoNormalizado = normalizarTipoPago(tipo);
    const personaLimpia = (persona || '').trim();

    if (!personaLimpia) {
      return { ok: false, error: 'Debe indicar la persona del pago.' };
    }

    if (!monto || Number(monto) <= 0) {
      return { ok: false, error: 'El monto debe ser mayor que 0.' };
    }

    const referenciaVenta = referencia ? Number(referencia) : null;
    let montoSugerido = null;
    let montoPendiente = null;

    if (referenciaVenta) {
      const venta = ventasStore.ventas.find((v) => v.id === referenciaVenta);
      if (!venta) {
        return { ok: false, error: 'La venta de referencia no existe.' };
      }

      if (venta.estado === 'cancelado') {
        return { ok: false, error: 'No se puede registrar pago sobre una venta cancelada.' };
      }

      montoSugerido = get().calcularMontoObjetivoPorVenta(venta, tipoNormalizado);
      montoPendiente = get().getPendientePorVentaYTipo(referenciaVenta, tipoNormalizado);

      if (montoPendiente <= 0) {
        return { ok: false, error: 'Esta venta ya no tiene pendiente para este tipo de pago.' };
      }

      if (Number(monto) > montoPendiente) {
        return {
          ok: false,
          error: `El monto excede el pendiente (${montoPendiente.toFixed(2)}).`,
        };
      }
    }

    const nuevoPago = {
      id: Math.max(...pagos.map((p) => p.id), 0) + 1,
      tipo: tipoNormalizado,
      persona: personaLimpia,
      monto: Number(monto),
      referencia: referenciaVenta,
      fecha: fecha || new Date().toISOString().split('T')[0],
      monto_sugerido: montoSugerido,
      pendiente_antes: montoPendiente,
      pendiente_despues:
        montoPendiente === null ? null : Number(Math.max(0, montoPendiente - Number(monto)).toFixed(2)),
    };

    contabilidadStore.registrarEgreso({
      fecha: nuevoPago.fecha,
      monto: nuevoPago.monto,
      referencia: nuevoPago.referencia
        ? `pago:${nuevoPago.id}:venta:${nuevoPago.referencia}`
        : `pago:${nuevoPago.id}`,
    });

    set({ pagos: [nuevoPago, ...pagos] });
    return { ok: true, pago: nuevoPago };
  },
}));

export default usePagosStore;

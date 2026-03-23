import { create } from 'zustand';
import { useInventarioStore } from './inventarioStore';
import { useContabilidadStore } from './contabilidadStore';
import { useClientesStore } from './clientesStore';

const ventasIniciales = [];

export const useVentasStore = create((set, get) => ({
  ventas: ventasIniciales,

  crearVenta: ({ fecha, cliente_id, productos, estado, pagada, tipo_salida, combo_id, combo_nombre, combo_cantidad, descuento_porcentaje, gestionado_por_tipo, vendedor_id, vendedor_nombre }) => {
    const inventarioStore = useInventarioStore.getState();
    const clientesStore = useClientesStore.getState();
    const contabilidadStore = useContabilidadStore.getState();

    if (!cliente_id) {
      return { ok: false, error: 'Debe seleccionar un cliente.' };
    }

    const productosValidos = productos
      .filter((p) => p.producto_id && p.cantidad > 0)
      .map((p) => ({
        producto_id: Number(p.producto_id),
        cantidad: Number(p.cantidad),
        precio: Number(p.precio),
      }));

    if (productosValidos.length === 0) {
      return { ok: false, error: 'Debe agregar al menos un producto valido.' };
    }

    const subtotal = productosValidos.reduce((sum, item) => sum + (item.cantidad * item.precio), 0);
    const descuentoPorcentaje = Math.max(0, Math.min(100, Number(descuento_porcentaje) || 0));
    const descuentoMonto = (subtotal * descuentoPorcentaje) / 100;
    const total = Math.max(0, Number((subtotal - descuentoMonto).toFixed(2)));

    const tipoSalidaNormalizado = tipo_salida === 'combos' ? 'combos' : 'productos';

    const { ventas } = get();
    const nuevaVenta = {
      id: Math.max(...ventas.map((v) => v.id), 0) + 1,
      fecha,
      cliente_id: Number(cliente_id),
      productos: productosValidos,
      subtotal: Number(subtotal.toFixed(2)),
      descuento_porcentaje: descuentoPorcentaje,
      descuento_monto: Number(descuentoMonto.toFixed(2)),
      total,
      estado,
      pagada,
      tipo_salida: tipoSalidaNormalizado,
      combo_id: tipoSalidaNormalizado === 'combos' ? Number(combo_id) || null : null,
      combo_nombre: tipoSalidaNormalizado === 'combos' ? (combo_nombre || '').trim() || null : null,
      combo_cantidad: tipoSalidaNormalizado === 'combos' ? Math.max(1, Number(combo_cantidad) || 1) : null,
      gestionado_por_tipo: gestionado_por_tipo === 'vendedor' ? 'vendedor' : 'cliente',
      vendedor_id: gestionado_por_tipo === 'vendedor' ? Number(vendedor_id) || null : null,
      vendedor_nombre: gestionado_por_tipo === 'vendedor' ? (vendedor_nombre || '').trim() || null : null,
      validacion_estado: 'pendiente',
      validado_por: null,
      validado_en: null,
    };

    const impactaOperacion = nuevaVenta.estado !== 'cancelado';

    if (impactaOperacion) {
      const stockCheck = inventarioStore.validarStockVenta(productosValidos);
      if (!stockCheck.ok) {
        return { ok: false, error: `Stock insuficiente: ${stockCheck.faltantes.join('; ')}` };
      }

      inventarioStore.reducirStockPorVenta(productosValidos, tipoSalidaNormalizado);

      contabilidadStore.registrarIngreso({
        fecha,
        monto: total,
        referencia: `venta:${nuevaVenta.id}`,
      });

      clientesStore.agregarCompra(Number(cliente_id), {
        fecha,
        monto: total,
        estado: pagada ? 'pagado' : 'pendiente',
        referencia_venta: nuevaVenta.id,
      });

      if (!pagada) {
        clientesStore.ajustarDeuda(Number(cliente_id), total);
      }
    }

    set({ ventas: [nuevaVenta, ...ventas] });
    return { ok: true, venta: nuevaVenta };
  },

  editarVenta: (ventaId, { fecha, cliente_id, productos, estado, pagada, tipo_salida, combo_id, combo_nombre, combo_cantidad, descuento_porcentaje, gestionado_por_tipo, vendedor_id, vendedor_nombre }) => {
    const inventarioStore = useInventarioStore.getState();
    const clientesStore = useClientesStore.getState();
    const contabilidadStore = useContabilidadStore.getState();
    const { ventas } = get();

    const ventaAnterior = ventas.find((v) => v.id === ventaId);
    if (!ventaAnterior) {
      return { ok: false, error: 'Venta no encontrada.' };
    }

    if (!cliente_id) {
      return { ok: false, error: 'Debe seleccionar un cliente.' };
    }

    const productosValidos = productos
      .filter((p) => p.producto_id && p.cantidad > 0)
      .map((p) => ({
        producto_id: Number(p.producto_id),
        cantidad: Number(p.cantidad),
        precio: Number(p.precio),
      }));

    if (productosValidos.length === 0) {
      return { ok: false, error: 'Debe agregar al menos un producto valido.' };
    }

    const tipoSalidaNormalizado = tipo_salida === 'combos' ? 'combos' : 'productos';

    const subtotalNuevo = productosValidos.reduce((sum, item) => sum + (item.cantidad * item.precio), 0);
    const descuentoPorcentaje = Math.max(0, Math.min(100, Number(descuento_porcentaje) || 0));
    const descuentoMonto = (subtotalNuevo * descuentoPorcentaje) / 100;
    const totalNuevo = Math.max(0, Number((subtotalNuevo - descuentoMonto).toFixed(2)));
    const ventaActualizada = {
      ...ventaAnterior,
      fecha,
      cliente_id: Number(cliente_id),
      productos: productosValidos,
      subtotal: Number(subtotalNuevo.toFixed(2)),
      descuento_porcentaje: descuentoPorcentaje,
      descuento_monto: Number(descuentoMonto.toFixed(2)),
      total: totalNuevo,
      estado,
      pagada,
      tipo_salida: tipoSalidaNormalizado,
      combo_id: tipoSalidaNormalizado === 'combos' ? Number(combo_id) || null : null,
      combo_nombre: tipoSalidaNormalizado === 'combos' ? (combo_nombre || '').trim() || null : null,
      combo_cantidad: tipoSalidaNormalizado === 'combos' ? Math.max(1, Number(combo_cantidad) || 1) : null,
      gestionado_por_tipo: gestionado_por_tipo === 'vendedor' ? 'vendedor' : 'cliente',
      vendedor_id: gestionado_por_tipo === 'vendedor' ? Number(vendedor_id) || null : null,
      vendedor_nombre: gestionado_por_tipo === 'vendedor' ? (vendedor_nombre || '').trim() || null : null,
    };

    const impactoAnterior = ventaAnterior.estado !== 'cancelado';
    const impactoNuevo = ventaActualizada.estado !== 'cancelado';
    const tipoSalidaAnterior = ventaAnterior.tipo_salida === 'combos' ? 'combos' : 'productos';
    const tipoSalidaNuevo = ventaActualizada.tipo_salida === 'combos' ? 'combos' : 'productos';

    if (impactoAnterior) {
      inventarioStore.reponerStockPorVenta(ventaAnterior.productos, tipoSalidaAnterior);
    }

    if (impactoNuevo) {
      const stockCheck = inventarioStore.validarStockVenta(ventaActualizada.productos);
      if (!stockCheck.ok) {
        if (impactoAnterior) {
          inventarioStore.reducirStockPorVenta(ventaAnterior.productos, tipoSalidaAnterior);
        }
        return { ok: false, error: `Stock insuficiente: ${stockCheck.faltantes.join('; ')}` };
      }
    }

    if (impactoAnterior) {
      contabilidadStore.eliminarMovimientosPorReferenciaVenta(ventaId);
      clientesStore.removerCompraPorVenta(ventaAnterior.cliente_id, ventaId);

      if (!ventaAnterior.pagada) {
        clientesStore.ajustarDeuda(ventaAnterior.cliente_id, -ventaAnterior.total);
      }
    }

    if (impactoNuevo) {
      inventarioStore.reducirStockPorVenta(ventaActualizada.productos, tipoSalidaNuevo);

      contabilidadStore.registrarIngreso({
        fecha: ventaActualizada.fecha,
        monto: ventaActualizada.total,
        referencia: `venta:${ventaId}`,
      });

      clientesStore.agregarCompra(ventaActualizada.cliente_id, {
        fecha: ventaActualizada.fecha,
        monto: ventaActualizada.total,
        estado: ventaActualizada.pagada ? 'pagado' : 'pendiente',
        referencia_venta: ventaId,
      });

      if (!ventaActualizada.pagada) {
        clientesStore.ajustarDeuda(ventaActualizada.cliente_id, ventaActualizada.total);
      }
    }

    set((state) => ({
      ventas: state.ventas.map((v) => (v.id === ventaId ? ventaActualizada : v)),
    }));

    return { ok: true, venta: ventaActualizada };
  },

  cambiarEstadoVenta: (ventaId, nuevoEstado) => {
    const venta = get().ventas.find((v) => v.id === ventaId);
    if (!venta) {
      return { ok: false, error: 'Venta no encontrada.' };
    }

    return get().editarVenta(ventaId, {
      fecha: venta.fecha,
      cliente_id: venta.cliente_id,
      productos: venta.productos,
      estado: nuevoEstado,
      pagada: venta.pagada,
      tipo_salida: venta.tipo_salida || 'productos',
      combo_id: venta.combo_id,
      combo_nombre: venta.combo_nombre,
      combo_cantidad: venta.combo_cantidad || 1,
      descuento_porcentaje: venta.descuento_porcentaje || 0,
      gestionado_por_tipo: venta.gestionado_por_tipo || 'cliente',
      vendedor_id: venta.vendedor_id,
      vendedor_nombre: venta.vendedor_nombre,
    });
  },

  validarVenta: (ventaId, rol) => {
    const rolNormalizado = rol === 'gerente' ? 'gerente' : rol === 'informatico' ? 'informatico' : null;
    if (!rolNormalizado) {
      return { ok: false, error: 'Rol de validacion invalido.' };
    }

    const venta = get().ventas.find((v) => v.id === ventaId);
    if (!venta) {
      return { ok: false, error: 'Venta no encontrada.' };
    }

    const nuevoEstado = rolNormalizado === 'gerente' ? 'validado_gerente' : 'validado_informatico';

    set((state) => ({
      ventas: state.ventas.map((v) =>
        v.id === ventaId
          ? {
              ...v,
              validacion_estado: nuevoEstado,
              validado_por: rolNormalizado,
              validado_en: new Date().toISOString(),
            }
          : v
      ),
    }));

    return { ok: true };
  },
}));

export default useVentasStore;

import { create } from 'zustand';
import { almacenProductosDb } from '../data/almacenProductosDb';
import { useContabilidadStore } from './contabilidadStore';

const productosIniciales = almacenProductosDb.map((item) => ({
  ...item,
  existencia_almacen_general: Math.max(1, Math.abs(Number(item.existencia_almacen_general) || 0)),
  existencia: Math.max(1, Math.abs(Number(item.existencia) || 0)),
  nombre: item.producto,
  stock_actual: Math.max(1, Math.abs(Number(item.existencia) || 0)),
  costo: item.costo_usd,
  precio: item.precio_cliente,
  dinero_almacen:
    Math.max(1, Math.abs(Number(item.existencia) || 0)) * (Number(item.costo_usd) || 0),
}));

export const useInventarioStore = create((set, get) => ({
  productos: productosIniciales,
  entradasContabilidad: [],
  umbralStockBajo: 20,

  actualizarPreciosProducto: (productoId, { valor_usd, costo_usd, costo_cup, venta_usd, venta_cup }) => {
    const idNum = Number(productoId);
    if (!idNum) return { ok: false, error: 'Producto invalido.' };

    let actualizado = null;

    set((state) => ({
      productos: state.productos.map((producto) => {
        if (producto.id !== idNum) return producto;

        const tasaExistente = Number(producto.valor_usd) || 1;
        const tasaNueva = Number(valor_usd) > 0 ? Number(valor_usd) : tasaExistente;

        let costoUsdNuevo = Number(costo_usd);
        let costoCupNuevo = Number(costo_cup);

        if (!(costoUsdNuevo > 0) && costoCupNuevo > 0) {
          costoUsdNuevo = costoCupNuevo / tasaNueva;
        }
        if (!(costoCupNuevo > 0) && costoUsdNuevo > 0) {
          costoCupNuevo = costoUsdNuevo * tasaNueva;
        }

        if (!(costoUsdNuevo > 0)) {
          costoUsdNuevo = Number(producto.costo_usd ?? producto.costo) || 0;
        }
        if (!(costoCupNuevo > 0)) {
          costoCupNuevo = costoUsdNuevo * tasaNueva;
        }

        let ventaUsdNuevo = Number(venta_usd);
        let ventaCupNuevo = Number(venta_cup);

        if (!(ventaUsdNuevo > 0) && ventaCupNuevo > 0) {
          ventaUsdNuevo = ventaCupNuevo / tasaNueva;
        }
        if (!(ventaCupNuevo > 0) && ventaUsdNuevo > 0) {
          ventaCupNuevo = ventaUsdNuevo * tasaNueva;
        }

        if (!(ventaUsdNuevo > 0)) {
          ventaUsdNuevo = Number(producto.precio_cliente ?? producto.precio) || 0;
        }
        if (!(ventaCupNuevo > 0)) {
          ventaCupNuevo = ventaUsdNuevo * tasaNueva;
        }

        const stock = Number(producto.stock_actual ?? producto.existencia) || 0;
        const factorUsd = costoUsdNuevo > 0 ? ventaUsdNuevo / costoUsdNuevo : 0;

        actualizado = {
          ...producto,
          valor_usd: Number(tasaNueva.toFixed(4)),
          costo_usd: Number(costoUsdNuevo.toFixed(4)),
          costo: Number(costoUsdNuevo.toFixed(4)),
          costo_cup: Number(costoCupNuevo.toFixed(2)),
          precio_cliente: Number(ventaUsdNuevo.toFixed(4)),
          precio: Number(ventaUsdNuevo.toFixed(4)),
          precio_cup: Number(ventaCupNuevo.toFixed(2)),
          factor_usd: Number(factorUsd.toFixed(4)),
          dinero_almacen: Number((Math.max(0, stock) * costoUsdNuevo).toFixed(4)),
        };

        return actualizado;
      }),
    }));

    if (!actualizado) return { ok: false, error: 'Producto no encontrado.' };
    return { ok: true, producto: actualizado };
  },

  agregarProducto: ({ nombre, stock_actual, costo, precio }) => {
    const { productos } = get();
    const nombreLimpio = (nombre || '').trim();

    if (!nombreLimpio) {
      return { ok: false, error: 'El nombre del producto es requerido.' };
    }

    if (Number(stock_actual) < 0 || Number(costo) < 0 || Number(precio) < 0) {
      return { ok: false, error: 'Stock, costo y precio deben ser valores positivos.' };
    }

    const nuevoProducto = {
      id: Math.max(...productos.map((p) => p.id), 0) + 1,
      seccion: 'A',
      producto: nombreLimpio,
      nombre: nombreLimpio,
      existencia_almacen_general: Number(stock_actual),
      entradas: Number(stock_actual),
      salidas_productos: 0,
      salidas_combos: 0,
      ventas_almacen: 0,
      existencia: Number(stock_actual),
      precio_cup: 0,
      costo_usd: Number(costo),
      precio_cliente: Number(precio),
      dinero_almacen: Number(stock_actual) * Number(costo),
      valor_usd: 0,
      factor_usd: 0,
      stock_actual: Number(stock_actual),
      costo: Number(costo),
      precio: Number(precio),
    };

    set({ productos: [nuevoProducto, ...productos] });
    return { ok: true, producto: nuevoProducto };
  },

  registrarEntradaInventario: ({ producto_id, cantidad, costo, precio, fecha }) => {
    const { productos, entradasContabilidad } = get();
    const contabilidadStore = useContabilidadStore.getState();
    const id = Number(producto_id);
    const cantidadNum = Number(cantidad);

    if (!id) {
      return { ok: false, error: 'Debe seleccionar un producto.' };
    }

    if (!cantidadNum || cantidadNum <= 0) {
      return { ok: false, error: 'La cantidad de entrada debe ser mayor que 0.' };
    }

    const producto = productos.find((p) => p.id === id);
    if (!producto) {
      return { ok: false, error: 'Producto no encontrado.' };
    }

    const precioCosto =
      costo !== '' && costo !== null && costo !== undefined ? Number(costo) : Number(producto.costo || producto.costo_usd || 0);
    const montoEntrada = cantidadNum * precioCosto;

    const nuevoRegistroContable = {
      id: Math.max(...entradasContabilidad.map((r) => r.id), 0) + 1,
      fecha: fecha || new Date().toISOString().split('T')[0],
      cliente: producto.nombre,
      gastos: 'Entrada a almacen',
      cantidad: cantidadNum,
      precio: precioCosto,
      salidas: 0,
      entradas: montoEntrada,
      contabilidadCup: montoEntrada,
    };

    contabilidadStore.registrarIngreso({
      fecha: nuevoRegistroContable.fecha,
      monto: montoEntrada,
      referencia: `entrada_almacen:${id}:${Date.now()}`,
      detalle: {
        cliente: producto.nombre,
        gastos: 'Entrada a almacen',
        cantidad: cantidadNum,
        precio: precioCosto,
      },
    });

    set((state) => ({
      productos: state.productos.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          entradas: p.entradas + cantidadNum,
          existencia: p.existencia + cantidadNum,
          stock_actual: p.stock_actual + cantidadNum,
          costo: costo !== '' && costo !== null && costo !== undefined ? Number(costo) : p.costo,
          costo_usd: costo !== '' && costo !== null && costo !== undefined ? Number(costo) : p.costo_usd,
          precio: precio !== '' && precio !== null && precio !== undefined ? Number(precio) : p.precio,
          precio_cliente: precio !== '' && precio !== null && precio !== undefined ? Number(precio) : p.precio_cliente,
        };
      }),
      entradasContabilidad: [nuevoRegistroContable, ...state.entradasContabilidad],
    }));

    return { ok: true };
  },

  getStockBajo: () => {
    const { productos, umbralStockBajo } = get();
    return productos.filter((p) => p.stock_actual <= umbralStockBajo);
  },

  validarStockVenta: (items) => {
    const { productos } = get();
    const faltantes = [];

    items.forEach((item) => {
      const producto = productos.find((p) => p.id === item.producto_id);
      if (!producto) {
        faltantes.push(`Producto no encontrado (ID: ${item.producto_id})`);
        return;
      }

      if (item.cantidad <= 0) {
        faltantes.push(`${producto.nombre}: cantidad invalida`);
        return;
      }

      if (producto.stock_actual < item.cantidad) {
        faltantes.push(`${producto.nombre}: stock ${producto.stock_actual}, solicitado ${item.cantidad}`);
      }
    });

    return {
      ok: faltantes.length === 0,
      faltantes,
    };
  },

  reducirStockPorVenta: (items, tipoSalida = 'productos') => {
    const campoSalida = tipoSalida === 'combos' ? 'salidas_combos' : 'salidas_productos';
    set((state) => ({
      productos: state.productos.map((producto) => {
        const item = items.find((i) => i.producto_id === producto.id);
        if (!item) return producto;

        return {
          ...producto,
          [campoSalida]: producto[campoSalida] + item.cantidad,
          existencia: Math.max(0, producto.existencia - item.cantidad),
          stock_actual: Math.max(0, producto.stock_actual - item.cantidad),
        };
      }),
    }));
  },

  reponerStockPorVenta: (items, tipoSalida = 'productos') => {
    const campoSalida = tipoSalida === 'combos' ? 'salidas_combos' : 'salidas_productos';
    set((state) => ({
      productos: state.productos.map((producto) => {
        const item = items.find((i) => i.producto_id === producto.id);
        if (!item) return producto;

        return {
          ...producto,
          [campoSalida]: Math.max(0, producto[campoSalida] - item.cantidad),
          existencia: producto.existencia + item.cantidad,
          stock_actual: producto.stock_actual + item.cantidad,
        };
      }),
    }));
  },
}));

export default useInventarioStore;

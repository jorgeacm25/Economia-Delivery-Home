const PORCENTAJE_VENDEDOR_PRODUCTO = 0.30;
const PAGO_VENDEDOR_COMBO_USD = 10;

const PORCENTAJE_TRABAJADORES = 0.25;
const PORCENTAJE_ALMACEN = 0.10;
const PORCENTAJE_GASTOS_AGENCIA = 0.10;
const PORCENTAJE_INFORMATICO = 0.025;
const PORCENTAJE_CUSTOMER = 0.025;
const PORCENTAJE_GERENTE = 0.50;

const toNumber = (value) => Number(value) || 0;

const getCostoProducto = (productoInventario) => {
  if (!productoInventario) return 0;
  return toNumber(productoInventario.costo ?? productoInventario.costo_usd);
};

export const getCantidadCombosVendidos = (venta) => {
  if (!venta || venta.tipo_salida !== 'combos') return 0;
  const cantidadExplicita = toNumber(venta.combo_cantidad);
  if (cantidadExplicita > 0) return cantidadExplicita;

  const cantidadPorItems = (venta.productos || []).reduce((minCantidad, item) => {
    const cantidad = toNumber(item.cantidad);
    if (cantidad <= 0) return minCantidad;
    if (minCantidad === 0) return cantidad;
    return Math.min(minCantidad, cantidad);
  }, 0);

  return cantidadPorItems > 0 ? cantidadPorItems : 1;
};

export const calcularGananciaVenta = (venta, productosInventario = []) => {
  if (!venta || venta.estado === 'cancelado') {
    return {
      costoTotal: 0,
      ingresoTotal: 0,
      gananciaBruta: 0,
      gananciaBrutaPositiva: 0,
      gananciaLineasPositiva: 0,
    };
  }

  const productosMap = new Map(productosInventario.map((p) => [Number(p.id), p]));

  const acumulado = (venta.productos || []).reduce(
    (acc, item) => {
      const cantidad = toNumber(item.cantidad);
      const precio = toNumber(item.precio);
      const producto = productosMap.get(Number(item.producto_id));
      const costo = getCostoProducto(producto);

      const ingresoLinea = cantidad * precio;
      const costoLinea = cantidad * costo;
      const gananciaLinea = ingresoLinea - costoLinea;

      acc.costoTotal += costoLinea;
      acc.ingresoTotal += ingresoLinea;
      acc.gananciaLineasPositiva += Math.max(0, gananciaLinea);
      return acc;
    },
    {
      costoTotal: 0,
      ingresoTotal: 0,
      gananciaLineasPositiva: 0,
    }
  );

  const gananciaBruta = acumulado.ingresoTotal - acumulado.costoTotal;

  return {
    costoTotal: Number(acumulado.costoTotal.toFixed(2)),
    ingresoTotal: Number(acumulado.ingresoTotal.toFixed(2)),
    gananciaBruta: Number(gananciaBruta.toFixed(2)),
    gananciaBrutaPositiva: Number(Math.max(0, gananciaBruta).toFixed(2)),
    gananciaLineasPositiva: Number(acumulado.gananciaLineasPositiva.toFixed(2)),
  };
};

export const calcularDistribucionGananciaVenta = (venta, productosInventario = []) => {
  const base = calcularGananciaVenta(venta, productosInventario);

  let gananciaVendedores = 0;
  if (venta && venta.tipo_salida === 'combos') {
    gananciaVendedores = getCantidadCombosVendidos(venta) * PAGO_VENDEDOR_COMBO_USD;
  } else {
    gananciaVendedores = base.gananciaLineasPositiva * PORCENTAJE_VENDEDOR_PRODUCTO;
  }

  gananciaVendedores = Number(Math.max(0, gananciaVendedores).toFixed(2));

  const gananciaRestante = Number(Math.max(0, base.gananciaBrutaPositiva - gananciaVendedores).toFixed(2));

  const trabajadores = Number((gananciaRestante * PORCENTAJE_TRABAJADORES).toFixed(2));
  const almacen = Number((gananciaRestante * PORCENTAJE_ALMACEN).toFixed(2));
  const gastosAgencia = Number((gananciaRestante * PORCENTAJE_GASTOS_AGENCIA).toFixed(2));
  const informatico = Number((gananciaRestante * PORCENTAJE_INFORMATICO).toFixed(2));
  const customerService = Number((gananciaRestante * PORCENTAJE_CUSTOMER).toFixed(2));
  const gerente = Number((gananciaRestante * PORCENTAJE_GERENTE).toFixed(2));

  return {
    ...base,
    vendedores: gananciaVendedores,
    restanteDespuesVendedores: gananciaRestante,
    trabajadores,
    almacen,
    gastosAgencia,
    informatico,
    customerService,
    gerente,
  };
};

export default calcularDistribucionGananciaVenta;

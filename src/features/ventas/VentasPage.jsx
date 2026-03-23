import { useMemo, useState } from 'react';
import { Card, Button } from '../../components/ui';
import { useClientesStore, useInventarioStore, useVendedoresStore, useVentasStore } from '../../stores';
import { excelSchemas } from '../../data/excelSchemas';
import { combosPredefinidos } from '../../data/combosPredefinidos';
import { calcularDistribucionGananciaVenta } from '../../utils/distribucionGanancias';

export const VentasPage = () => {
  const { clientes, getOrCreateClientePorNombre } = useClientesStore();
  const { vendedores, vincularClienteVendedor } = useVendedoresStore();
  const { productos, umbralStockBajo } = useInventarioStore();
  const { ventas, crearVenta, editarVenta, cambiarEstadoVenta, validarVenta } = useVentasStore();
  const [ventaEnEdicion, setVentaEnEdicion] = useState(null);

  const [form, setForm] = useState({
    fecha: new Date().toISOString().split('T')[0],
    gestionado_por_tipo: 'cliente',
    cliente_id: '',
    vendedor_id: '',
    tipo_salida: 'productos',
    combo_id: '',
    combo_cantidad: 1,
    descuento_porcentaje: 0,
    estado: 'pendiente',
    pagada: true,
    productos: [{ producto_id: '', cantidad: 1, precio: 0 }],
  });
  const [error, setError] = useState('');

  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroFechaDesde, setFiltroFechaDesde] = useState('');
  const [filtroFechaHasta, setFiltroFechaHasta] = useState('');
  const [hojaVentas, setHojaVentas] = useState('SALIDAS_PRODUCTOS');

  const subtotalForm = useMemo(
    () => {
      const factorCombo = form.tipo_salida === 'combos' ? Math.max(1, Number(form.combo_cantidad) || 1) : 1;
      return form.productos.reduce(
        (sum, item) => sum + (Number(item.cantidad) * factorCombo * Number(item.precio || 0)),
        0
      );
    },
    [form.productos, form.tipo_salida, form.combo_cantidad]
  );

  const descuentoMontoForm = useMemo(
    () => (subtotalForm * (Math.max(0, Math.min(100, Number(form.descuento_porcentaje) || 0)) / 100)),
    [subtotalForm, form.descuento_porcentaje]
  );

  const totalForm = useMemo(
    () => Math.max(0, subtotalForm - descuentoMontoForm),
    [subtotalForm, descuentoMontoForm]
  );

  const comboSeleccionado = useMemo(
    () => combosPredefinidos.find((combo) => String(combo.id) === String(form.combo_id)) || null,
    [form.combo_id]
  );

  const ventasFiltradas = useMemo(() => {
    return ventas.filter((venta) => {
      const pasaEstado = filtroEstado === 'todos' || venta.estado === filtroEstado;
      const pasaDesde = !filtroFechaDesde || venta.fecha >= filtroFechaDesde;
      const pasaHasta = !filtroFechaHasta || venta.fecha <= filtroFechaHasta;
      return pasaEstado && pasaDesde && pasaHasta;
    });
  }, [ventas, filtroEstado, filtroFechaDesde, filtroFechaHasta]);

  const handleProductoChange = (index, field, value) => {
    setForm((prev) => {
      const next = [...prev.productos];
      next[index] = { ...next[index], [field]: value };

      if (field === 'producto_id') {
        const seleccionado = productos.find((p) => p.id === Number(value));
        next[index].precio = seleccionado ? seleccionado.precio : 0;
      }

      if (field === 'cantidad') {
        next[index].cantidad = Math.max(1, Number(value) || 1);
      }

      return { ...prev, productos: next };
    });
  };

  const agregarLineaProducto = () => {
    setForm((prev) => ({
      ...prev,
      productos: [...prev.productos, { producto_id: '', cantidad: 1, precio: 0 }],
    }));
  };

  const eliminarLineaProducto = (index) => {
    setForm((prev) => {
      if (prev.productos.length === 1) return prev;
      return {
        ...prev,
        productos: prev.productos.filter((_, i) => i !== index),
      };
    });
  };

  const resetFormulario = () => {
    setForm({
      fecha: new Date().toISOString().split('T')[0],
      gestionado_por_tipo: 'cliente',
      cliente_id: '',
      vendedor_id: '',
      tipo_salida: 'productos',
      combo_id: '',
      combo_cantidad: 1,
      descuento_porcentaje: 0,
      estado: 'pendiente',
      pagada: true,
      productos: [{ producto_id: '', cantidad: 1, precio: 0 }],
    });
  };

  const aplicarComboPredefinido = (comboId) => {
    const combo = combosPredefinidos.find((item) => String(item.id) === String(comboId));
    if (!combo) {
      setForm((prev) => ({
        ...prev,
        combo_id: '',
        productos: [{ producto_id: '', cantidad: 1, precio: 0 }],
      }));
      return;
    }

    const normalizar = (valor) =>
      (valor || '')
        .toString()
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');

    const productosMap = new Map(productos.map((producto) => [normalizar(producto.nombre), producto]));
    const faltantes = [];

    const productosCombo = combo.items
      .map((item) => {
        const productoInventario = productosMap.get(normalizar(item.producto));
        if (!productoInventario) {
          faltantes.push(item.producto);
          return null;
        }
        return {
          producto_id: String(productoInventario.id),
          cantidad: Number(item.cantidad) || 1,
          precio: Number(item.precio_cliente) || Number(productoInventario.precio) || 0,
        };
      })
      .filter(Boolean);

    if (faltantes.length > 0) {
      setError(`Faltan productos del combo en ALMACEN: ${faltantes.join(', ')}`);
    } else {
      setError('');
    }

    setForm((prev) => ({
      ...prev,
      combo_id: String(combo.id),
      productos: productosCombo.length > 0 ? productosCombo : [{ producto_id: '', cantidad: 1, precio: 0 }],
    }));
  };

  const handleGuardarVenta = (e) => {
    e.preventDefault();
    setError('');

    let clienteIdFinal = Number(form.cliente_id);
    let vendedorNombre = null;

    if (form.gestionado_por_tipo === 'vendedor') {
      const vendedorSeleccionado = vendedores.find((v) => v.id === Number(form.vendedor_id));
      if (!vendedorSeleccionado) {
        setError('Debe seleccionar un vendedor para esta venta.');
        return;
      }

      const clienteVendedorId = getOrCreateClientePorNombre(vendedorSeleccionado.nombre, {
        telefono: vendedorSeleccionado.telefono,
        tipo_origen: 'vendedor',
      });

      if (!clienteVendedorId) {
        setError('No se pudo crear o localizar el cliente del vendedor.');
        return;
      }

      clienteIdFinal = clienteVendedorId;
      vendedorNombre = vendedorSeleccionado.nombre;
      vincularClienteVendedor(vendedorSeleccionado.id, clienteVendedorId);
    }

    if (!clienteIdFinal) {
      setError('Debe seleccionar un cliente o un vendedor.');
      return;
    }

    const factorCombo = form.tipo_salida === 'combos' ? Math.max(1, Number(form.combo_cantidad) || 1) : 1;
    const productosPayload = form.productos.map((item) => ({
      ...item,
      cantidad: Number(item.cantidad) * factorCombo,
    }));

    const payload = {
      fecha: form.fecha,
      cliente_id: clienteIdFinal,
      productos: productosPayload,
      tipo_salida: form.tipo_salida,
      combo_id: form.tipo_salida === 'combos' ? form.combo_id : null,
      combo_nombre: form.tipo_salida === 'combos' ? comboSeleccionado?.nombre : null,
      combo_cantidad: form.tipo_salida === 'combos' ? factorCombo : null,
      gestionado_por_tipo: form.gestionado_por_tipo,
      vendedor_id: form.gestionado_por_tipo === 'vendedor' ? Number(form.vendedor_id) : null,
      vendedor_nombre: vendedorNombre,
      descuento_porcentaje: Math.max(0, Math.min(100, Number(form.descuento_porcentaje) || 0)),
      estado: form.estado,
      pagada: form.pagada,
    };

    if (form.tipo_salida === 'combos' && !form.combo_id) {
      setError('Debe seleccionar un combo predefinido para la salida de combos.');
      return;
    }

    const resultado = ventaEnEdicion
      ? editarVenta(ventaEnEdicion.id, payload)
      : crearVenta(payload);

    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }

    setVentaEnEdicion(null);
    resetFormulario();
  };

  const handleEditarVenta = (venta) => {
    setVentaEnEdicion(venta);
    setError('');
    const comboCantidad = Math.max(1, Number(venta.combo_cantidad) || 1);
    setForm({
      fecha: venta.fecha,
      gestionado_por_tipo: venta.gestionado_por_tipo || 'cliente',
      cliente_id: String(venta.cliente_id),
      vendedor_id: venta.vendedor_id ? String(venta.vendedor_id) : '',
      tipo_salida: venta.tipo_salida || 'productos',
      combo_id: venta.combo_id ? String(venta.combo_id) : '',
      combo_cantidad: comboCantidad,
      descuento_porcentaje: Number(venta.descuento_porcentaje) || 0,
      estado: venta.estado,
      pagada: venta.pagada,
      productos: venta.productos.map((item) => ({
        producto_id: String(item.producto_id),
        cantidad: venta.tipo_salida === 'combos' ? Number((item.cantidad / comboCantidad).toFixed(4)) : item.cantidad,
        precio: item.precio,
      })),
    });
  };

  const handleCancelarEdicion = () => {
    setVentaEnEdicion(null);
    setError('');
    resetFormulario();
  };

  const obtenerNombreCliente = (clienteId) => {
    return clientes.find((c) => c.id === clienteId)?.nombre || 'Cliente no encontrado';
  };

  const getEstadoClass = (estado) => {
    if (estado === 'entregado') return 'bg-green-100 text-green-800';
    if (estado === 'cancelado') return 'bg-red-100 text-red-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  const getStockEtiqueta = (stock) => {
    if (stock <= 0) return 'CRITICO';
    if (stock <= umbralStockBajo) return 'BAJO';
    return 'OK';
  };

  const getStockCardClass = (stock) => {
    if (stock <= 0) return 'border-red-300 bg-red-50/70';
    if (stock <= umbralStockBajo) return 'border-yellow-300 bg-yellow-50/80';
    return 'border-orange-200 bg-white/90';
  };

  const getStockTextoClass = (stock) => {
    if (stock <= 0) return 'text-red-700';
    if (stock <= umbralStockBajo) return 'text-yellow-800';
    return 'text-gray-600';
  };

  const getValidacionBadgeClass = (estado) => {
    if (estado === 'validado_gerente') return 'bg-green-100 text-green-800';
    if (estado === 'validado_informatico') return 'bg-blue-100 text-blue-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  const getValidacionLabel = (estado) => {
    if (estado === 'validado_gerente') return 'Validado gerente';
    if (estado === 'validado_informatico') return 'Validado informatico';
    return 'Pendiente validacion';
  };

  const distribucionPorVenta = useMemo(
    () => new Map(ventasFiltradas.map((venta) => [venta.id, calcularDistribucionGananciaVenta(venta, productos)])),
    [ventasFiltradas, productos]
  );

  const getRowsByHoja = () => {
    const ventasDeHoja =
      hojaVentas === 'SALIDAS_COMBOS'
        ? ventasFiltradas.filter((venta) => (venta.tipo_salida || 'productos') === 'combos')
        : ventasFiltradas.filter((venta) => (venta.tipo_salida || 'productos') !== 'combos');

    if (hojaVentas === 'SALIDAS_COMBOS') {
      return ventasDeHoja.map((venta) => {
        const dist = distribucionPorVenta.get(venta.id) || calcularDistribucionGananciaVenta(venta, productos);
        return {
          __ventaId: venta.id,
          Fecha: venta.fecha,
          Estado: venta.estado,
          Vendedores: 'Sistema',
          'Ganacia Vendedores': dist.vendedores.toFixed(2),
          'Estado del pago': venta.pagada ? 'Acreditado' : 'Pendiente',
          Valor: venta.total.toFixed(2),
          Cliente: obtenerNombreCliente(venta.cliente_id),
          Combo: venta.combo_nombre || `COMBO #${venta.id}`,
          'Pago del Cliente': venta.total.toFixed(2),
          Salidas: venta.productos.reduce((acc, p) => acc + p.cantidad, 0),
          Producto: venta.productos[0]?.producto_id ? `Producto #${venta.productos[0].producto_id}` : '-',
          'Precio del Cliente': venta.productos[0]?.precio?.toFixed(2) || '0.00',
          'Valor a pagar cliente': venta.total.toFixed(2),
          'Precio Real': dist.ingresoTotal.toFixed(2),
          'Costo Real': dist.costoTotal.toFixed(2),
          Ganancia: dist.gananciaBrutaPositiva.toFixed(2),
        };
      });
    }

    if (hojaVentas === 'SALIDAS_PRODUCTOS_HABANA') {
      return ventasDeHoja.map((venta) => {
        const dist = distribucionPorVenta.get(venta.id) || calcularDistribucionGananciaVenta(venta, productos);
        return {
          __ventaId: venta.id,
          Fecha: venta.fecha,
          'Estado Entrega': venta.estado,
          Vendedores: 'Sistema',
          'Ganancia Vendedores': dist.vendedores.toFixed(2),
          'Estado del pago': venta.pagada ? 'Acreditado' : 'Pendiente',
          Valor: venta.total.toFixed(2),
          Cliente: obtenerNombreCliente(venta.cliente_id),
          Cantidad: venta.productos.reduce((acc, p) => acc + p.cantidad, 0),
          Producto: venta.productos[0]?.producto_id ? `Producto #${venta.productos[0].producto_id}` : '-',
          'Precio del Cliente': venta.productos[0]?.precio?.toFixed(2) || '0.00',
          'Precio Real Mlc': dist.costoTotal.toFixed(2),
          'Valor en usd': dist.ingresoTotal.toFixed(2),
          'Ganancia General': dist.gananciaBrutaPositiva.toFixed(2),
          Trabajadores: dist.trabajadores.toFixed(2),
          Gastos: dist.gastosAgencia.toFixed(2),
          Gerente: dist.gerente.toFixed(2),
        };
      });
    }

    return ventasDeHoja.map((venta) => ({
      __ventaId: venta.id,
      Fecha: venta.fecha,
      'Estado Entrega': venta.estado,
      Vendedores: 'Sistema',
      'Estado del pago': venta.pagada ? 'Acreditado' : 'Pendiente',
      Cliente: obtenerNombreCliente(venta.cliente_id),
      Cantidad: venta.productos.reduce((acc, p) => acc + p.cantidad, 0),
      Producto: venta.productos[0]?.producto_id ? `Producto #${venta.productos[0].producto_id}` : '-',
      'Precio del Cliente': venta.productos[0]?.precio?.toFixed(2) || '0.00',
      Valor: venta.total.toFixed(2),
    }));
  };

  const columns = excelSchemas[hojaVentas] || excelSchemas.SALIDAS_PRODUCTOS;
  const rows = getRowsByHoja();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ventas</h1>
          <p className="text-gray-600 mt-2">POS de ventas con impacto en inventario, contabilidad y deuda</p>
        </div>
        <div className="bg-white border-2 border-orange-300 rounded-lg px-4 py-2">
          <p className="text-xs text-gray-500">Total de ventas</p>
          <p className="text-xl font-extrabold text-green-700">{ventas.length}</p>
        </div>
      </div>

      <Card title={ventaEnEdicion ? `Editar Venta #${ventaEnEdicion.id}` : 'Nueva Venta (POS)'}>
        <form onSubmit={handleGuardarVenta} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Fecha</label>
              <input
                type="date"
                value={form.fecha}
                onChange={(e) => setForm((prev) => ({ ...prev, fecha: e.target.value }))}
                className="input-field"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Gestionado por</label>
              <select
                value={form.gestionado_por_tipo}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    gestionado_por_tipo: e.target.value,
                    cliente_id: e.target.value === 'cliente' ? prev.cliente_id : '',
                    vendedor_id: e.target.value === 'vendedor' ? prev.vendedor_id : '',
                  }))
                }
                className="input-field"
              >
                <option value="cliente">Cliente</option>
                <option value="vendedor">Vendedor</option>
              </select>
            </div>

            <div className="md:col-span-2">
              {form.gestionado_por_tipo === 'cliente' ? (
                <>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Cliente</label>
                  <select
                    value={form.cliente_id}
                    onChange={(e) => setForm((prev) => ({ ...prev, cliente_id: e.target.value }))}
                    className="input-field"
                    required
                  >
                    <option value="">Seleccionar cliente</option>
                    {clientes.map((cliente) => (
                      <option key={cliente.id} value={cliente.id}>
                        {cliente.nombre} - Deuda actual: ${cliente.deuda_actual.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Vendedor</label>
                  <select
                    value={form.vendedor_id}
                    onChange={(e) => setForm((prev) => ({ ...prev, vendedor_id: e.target.value }))}
                    className="input-field"
                    required
                  >
                    <option value="">Seleccionar vendedor</option>
                    {vendedores
                      .filter((v) => v.activo)
                      .map((vendedor) => (
                        <option key={vendedor.id} value={vendedor.id}>
                          {vendedor.nombre}
                        </option>
                      ))}
                  </select>
                </>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Tipo de salida</label>
              <select
                value={form.tipo_salida}
                onChange={(e) => {
                  const siguienteTipo = e.target.value;
                  setError('');
                  setForm((prev) => ({
                    ...prev,
                    tipo_salida: siguienteTipo,
                    combo_id: '',
                    combo_cantidad: 1,
                    descuento_porcentaje: 0,
                    productos: [{ producto_id: '', cantidad: 1, precio: 0 }],
                  }));
                }}
                className="input-field"
              >
                <option value="productos">SALIDAS PRODUCTOS</option>
                <option value="combos">SALIDAS COMBOS</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Estado</label>
              <select
                value={form.estado}
                onChange={(e) => setForm((prev) => ({ ...prev, estado: e.target.value }))}
                className="input-field"
              >
                <option value="pendiente">Pendiente</option>
                <option value="entregado">Entregado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          </div>

          {form.tipo_salida === 'combos' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 border border-orange-200 rounded-lg bg-orange-50/40">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Combo predefinido (Copia de COMBOS 1)</label>
                <select
                  className="input-field"
                  value={form.combo_id}
                  onChange={(e) => aplicarComboPredefinido(e.target.value)}
                  required
                >
                  <option value="">Seleccionar combo</option>
                  {combosPredefinidos.map((combo) => (
                    <option key={combo.id} value={combo.id}>
                      {combo.nombre} - ${combo.total_cliente.toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Cantidad de combos</label>
                <input
                  type="number"
                  min="1"
                  className="input-field"
                  value={form.combo_cantidad}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      combo_cantidad: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                />
              </div>
              <div className="text-sm text-gray-700">
                <p className="font-semibold">Resumen del combo</p>
                <p>Items: <span className="font-bold">{comboSeleccionado?.items.length || 0}</span></p>
                <p>Total cliente: <span className="font-bold text-green-700">${comboSeleccionado?.total_cliente?.toFixed(2) || '0.00'}</span></p>
                <p>Costo real: <span className="font-bold text-red-700">${comboSeleccionado?.total_costo?.toFixed(2) || '0.00'}</span></p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-3 border border-gray-200 rounded-lg bg-gray-50/60">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                % Descuento {form.tipo_salida === 'combos' ? 'por combo' : 'por lote'}
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                className="input-field"
                value={form.descuento_porcentaje}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    descuento_porcentaje: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  }))
                }
              />
            </div>
            <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div className="rounded-lg border border-gray-200 bg-white px-3 py-2">
                <p className="text-xs text-gray-500">Subtotal</p>
                <p className="text-lg font-bold text-gray-800">${subtotalForm.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2">
                <p className="text-xs text-red-600">Descuento</p>
                <p className="text-lg font-bold text-red-700">-${descuentoMontoForm.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2">
                <p className="text-xs text-green-700">Total neto</p>
                <p className="text-lg font-black text-green-800">${totalForm.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
          <div className={form.tipo_salida === 'combos' ? 'space-y-3 max-h-80 overflow-y-auto pr-1' : 'space-y-3'}>
            {form.productos.map((item, index) => {
              const productoSeleccionado = productos.find((p) => p.id === Number(item.producto_id));
              const stockSeleccionado = Number(productoSeleccionado?.stock_actual) || 0;
              return (
                <div key={`item-${index}`} className={`grid grid-cols-1 md:grid-cols-12 gap-3 p-3 border rounded-lg ${getStockCardClass(stockSeleccionado)}`}>
                  <div className="md:col-span-5">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Producto</label>
                    <select
                      value={item.producto_id}
                      onChange={(e) => handleProductoChange(index, 'producto_id', e.target.value)}
                      className="input-field"
                      required
                    >
                      <option value="">Seleccionar producto</option>
                      {productos.map((producto) => (
                        <option key={producto.id} value={producto.id}>
                          {producto.nombre} (stock: {producto.stock_actual}) [{getStockEtiqueta(Number(producto.stock_actual) || 0)}]
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Cantidad</label>
                    <input
                      type="number"
                      min="1"
                      value={item.cantidad}
                      onChange={(e) => handleProductoChange(index, 'cantidad', e.target.value)}
                      className="input-field"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Precio</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.precio}
                      onChange={(e) => handleProductoChange(index, 'precio', Number(e.target.value) || 0)}
                      className="input-field"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Subtotal</label>
                    <div className="h-10 flex items-center px-3 rounded-lg border border-gray-200 bg-gray-50 font-bold text-green-700">
                      ${(Number(item.cantidad) * Number(item.precio)).toFixed(2)}
                    </div>
                  </div>

                  <div className="md:col-span-1 flex items-end">
                    <button
                      type="button"
                      onClick={() => eliminarLineaProducto(index)}
                      className="w-full h-10 border-2 border-red-600 rounded-lg text-red-700 hover:bg-red-100 font-bold"
                    >
                      X
                    </button>
                  </div>

                  {productoSeleccionado && (
                    <div className={`md:col-span-12 text-xs font-semibold ${getStockTextoClass(stockSeleccionado)}`}>
                      Stock disponible: <span className="font-semibold">{productoSeleccionado.stock_actual}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-gray-200 pt-4">
            <div className="flex items-center gap-3">
              <Button type="button" variant="secondary" onClick={agregarLineaProducto}>
                + Agregar producto
              </Button>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={form.pagada}
                  onChange={(e) => setForm((prev) => ({ ...prev, pagada: e.target.checked }))}
                />
                Venta pagada
              </label>
            </div>

            <div className="text-right">
              <p className="text-sm text-gray-600">Total neto</p>
              <p className="text-3xl font-black text-green-700">${totalForm.toFixed(2)}</p>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg border-2 border-red-300 bg-red-50 text-red-700 font-semibold text-sm">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <div className="flex gap-3">
              {ventaEnEdicion && (
                <Button type="button" variant="outline" size="lg" onClick={handleCancelarEdicion}>
                  Cancelar edicion
                </Button>
              )}
              <Button type="submit" variant="success" size="lg">
                {ventaEnEdicion ? 'Guardar cambios' : 'Crear Venta'}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      <Card title={hojaVentas} subtitle="Estructura homologada al Excel">
        <div className="mb-4 max-w-sm">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Hoja de ventas</label>
          <select
            className="input-field"
            value={hojaVentas}
            onChange={(e) => setHojaVentas(e.target.value)}
          >
            <option value="SALIDAS_PRODUCTOS">SALIDAS_PRODUCTOS</option>
            <option value="SALIDAS_PRODUCTOS_HABANA">SALIDAS_PRODUCTOS_HABANA</option>
            <option value="SALIDAS_COMBOS">SALIDAS_COMBOS</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Desde</label>
            <input
              type="date"
              value={filtroFechaDesde}
              onChange={(e) => setFiltroFechaDesde(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Hasta</label>
            <input
              type="date"
              value={filtroFechaHasta}
              onChange={(e) => setFiltroFechaHasta(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Estado</label>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="input-field"
            >
              <option value="todos">Todos</option>
              <option value="pendiente">Pendiente</option>
              <option value="entregado">Entregado</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={() => {
                setFiltroEstado('todos');
                setFiltroFechaDesde('');
                setFiltroFechaHasta('');
              }}
              className="w-full"
            >
              Limpiar filtros
            </Button>
          </div>
        </div>

        <div className="overflow-auto max-h-[34rem] rounded-lg border border-gray-200 bg-white">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {columns.map((col, idx) => (
                  <th key={`${col}-${idx}`} className="px-4 py-3 text-left text-sm font-bold text-gray-700">{col}</th>
                ))}
                <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-gray-500" colSpan={columns.length + 1}>
                    No hay ventas para los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const venta = ventas.find((v) => v.id === row.__ventaId);
                  if (!venta) return null;
                  return (
                  <tr key={venta.id} className="border-b border-gray-100 hover:bg-gray-50">
                    {columns.map((col, cidx) => (
                        <td key={`${venta.id}-${cidx}`} className="px-4 py-3 text-gray-700">
                        {row[col] ?? '-'}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditarVenta(venta)}
                          className="px-3 py-1 border-2 border-orange-700 bg-white text-orange-800 rounded-lg hover:bg-orange-100 text-xs font-bold"
                        >
                          Editar
                        </button>
                        <select
                          value={venta.estado}
                          onChange={(e) => cambiarEstadoVenta(venta.id, e.target.value)}
                          className="border border-gray-300 rounded-lg px-2 py-1 text-sm"
                        >
                          <option value="pendiente">pendiente</option>
                          <option value="entregado">entregado</option>
                          <option value="cancelado">cancelado</option>
                        </select>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold text-center ${getValidacionBadgeClass(venta.validacion_estado)}`}>
                          {getValidacionLabel(venta.validacion_estado)}
                        </span>
                        <button
                          type="button"
                          onClick={() => validarVenta(venta.id, 'gerente')}
                          className="px-3 py-1 border border-green-600 text-green-700 rounded-lg hover:bg-green-50 text-xs font-semibold"
                        >
                          Validar gerente
                        </button>
                        <button
                          type="button"
                          onClick={() => validarVenta(venta.id, 'informatico')}
                          className="px-3 py-1 border border-blue-600 text-blue-700 rounded-lg hover:bg-blue-50 text-xs font-semibold"
                        >
                          Validar informatico
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default VentasPage;

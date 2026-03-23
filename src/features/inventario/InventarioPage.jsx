import { useMemo, useState } from 'react';
import { Card, Button } from '../../components/ui';
import { useInventarioStore } from '../../stores';
import { excelSchemas } from '../../data/excelSchemas';

export const InventarioPage = () => {
  const { productos, entradasContabilidad, umbralStockBajo, agregarProducto, registrarEntradaInventario } = useInventarioStore();

  const almacencolumnasMap = {
    A: 'seccion',
    Producto: 'producto',
    'Existencia Almacen General': 'existencia_almacen_general',
    Entradas: 'entradas',
    'SALIDAS PRODUCTOS': 'salidas_productos',
    'SALIDAS COMBOS': 'salidas_combos',
    'Ventas Almacen': 'ventas_almacen',
    EXISTENCIA: 'existencia',
    'PRECIO CUP': 'precio_cup',
    'Costo en Usd': 'costo_usd',
    'Precio del Cliente': 'precio_cliente',
    'Dinero Almacen': 'dinero_almacen',
    'Valor del Usd': 'valor_usd',
    'Factor USD': 'factor_usd',
  };

  const [error, setError] = useState('');
  const [nuevoProducto, setNuevoProducto] = useState({
    nombre: '',
    stock_actual: 0,
    costo: 0,
    precio: 0,
  });

  const [entrada, setEntrada] = useState({
    fecha: new Date().toISOString().split('T')[0],
    producto_id: '',
    cantidad: 1,
    costo: '',
    precio: '',
  });

  const stockBajoCount = useMemo(
    () => productos.filter((p) => p.stock_actual <= umbralStockBajo).length,
    [productos, umbralStockBajo]
  );

  const handleAgregarProducto = (e) => {
    e.preventDefault();
    setError('');

    const resultado = agregarProducto(nuevoProducto);
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }

    setNuevoProducto({
      nombre: '',
      stock_actual: 0,
      costo: 0,
      precio: 0,
    });
  };

  const handleRegistrarEntrada = (e) => {
    e.preventDefault();
    setError('');

    const resultado = registrarEntradaInventario(entrada);
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }

    setEntrada({
      fecha: new Date().toISOString().split('T')[0],
      producto_id: '',
      cantidad: 1,
      costo: '',
      precio: '',
    });
  };

  const getStockBadgeClass = (stock) => {
    if (stock <= 0) return 'bg-red-200 text-red-800';
    if (stock <= umbralStockBajo) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-700';
  };

  const getStockProductoClass = (stock) => {
    if (stock <= 0) return 'bg-red-50 text-red-800 border border-red-200 rounded-lg';
    if (stock <= umbralStockBajo) return 'bg-yellow-50 text-yellow-800 border border-yellow-300 rounded-lg';
    return 'text-gray-900 font-semibold';
  };

  const getStockEtiqueta = (stock) => {
    if (stock <= 0) return 'CRITICO';
    if (stock <= umbralStockBajo) return 'BAJO';
    return 'OK';
  };

  const formatValor = (columna, valor) => {
    if (valor === null || valor === undefined || valor === '') return '-';
    if (typeof valor !== 'number') return valor;

    if (columna.includes('PRECIO') || columna.includes('Costo') || columna.includes('Precio') || columna.includes('Dinero')) {
      return `$${valor.toFixed(2)}`;
    }

    if (columna.includes('USD') || columna.includes('Usd')) {
      return valor.toFixed(2);
    }

    return Number.isInteger(valor) ? valor : valor.toFixed(2);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventario</h1>
          <p className="text-gray-600 mt-2">Organizado según tablas: CONTABILIDAD_CUP y ALMACEN</p>
        </div>
        <div className="bg-white border-2 border-orange-300 rounded-lg px-4 py-2">
          <p className="text-xs text-gray-500">Alertas de stock bajo</p>
          <p className={`text-xl font-extrabold ${stockBajoCount > 0 ? 'text-red-700' : 'text-green-700'}`}>
            {stockBajoCount}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg border-2 border-red-300 bg-red-50 text-red-700 font-semibold text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card title="ENTRADAS_ALMACEN · Agregar producto">
          <form onSubmit={handleAgregarProducto} className="space-y-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre</label>
              <input
                type="text"
                className="input-field"
                value={nuevoProducto.nombre}
                onChange={(e) => setNuevoProducto((prev) => ({ ...prev, nombre: e.target.value }))}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Stock inicial</label>
                <input
                  type="number"
                  min="0"
                  className="input-field"
                  value={nuevoProducto.stock_actual}
                  onChange={(e) => setNuevoProducto((prev) => ({ ...prev, stock_actual: Number(e.target.value) || 0 }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Costo</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input-field"
                  value={nuevoProducto.costo}
                  onChange={(e) => setNuevoProducto((prev) => ({ ...prev, costo: Number(e.target.value) || 0 }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Precio</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input-field"
                  value={nuevoProducto.precio}
                  onChange={(e) => setNuevoProducto((prev) => ({ ...prev, precio: Number(e.target.value) || 0 }))}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="success">Agregar producto</Button>
            </div>
          </form>
        </Card>

        <Card title="CONTABILIDAD_CUP · Registrar entrada">
          <form onSubmit={handleRegistrarEntrada} className="space-y-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Fecha</label>
              <input
                type="date"
                className="input-field"
                value={entrada.fecha}
                onChange={(e) => setEntrada((prev) => ({ ...prev, fecha: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Producto</label>
              <select
                className="input-field"
                value={entrada.producto_id}
                onChange={(e) => setEntrada((prev) => ({ ...prev, producto_id: e.target.value }))}
                required
              >
                <option value="">Seleccionar producto</option>
                {productos.map((producto) => (
                  <option key={producto.id} value={producto.id}>
                    {producto.nombre} (actual: {producto.stock_actual}) [{getStockEtiqueta(Number(producto.stock_actual) || 0)}]
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Cantidad entrada</label>
                <input
                  type="number"
                  min="1"
                  className="input-field"
                  value={entrada.cantidad}
                  onChange={(e) => setEntrada((prev) => ({ ...prev, cantidad: Number(e.target.value) || 1 }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Costo (opcional)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input-field"
                  value={entrada.costo}
                  onChange={(e) => setEntrada((prev) => ({ ...prev, costo: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Precio (opcional)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input-field"
                  value={entrada.precio}
                  onChange={(e) => setEntrada((prev) => ({ ...prev, precio: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="secondary">Registrar entrada</Button>
            </div>
          </form>
        </Card>
      </div>

      <Card title="CONTABILIDAD_CUP" subtitle="Entradas de productos en almacen">
        <div className="overflow-auto max-h-[24rem]">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr>
                {excelSchemas.CONTABILIDAD_CUP.map((col) => (
                  <th key={col} className="text-left py-3 px-2 text-sm font-bold text-gray-700">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entradasContabilidad.map((registro) => (
                <tr key={registro.id} className="border-b border-gray-100">
                  <td className="py-3 px-2 text-gray-700">{registro.fecha}</td>
                  <td className="py-3 px-2 text-gray-900 font-semibold">{registro.cliente}</td>
                  <td className="py-3 px-2 text-gray-700">{registro.gastos}</td>
                  <td className="py-3 px-2 text-gray-700">{registro.cantidad}</td>
                  <td className="py-3 px-2 text-gray-700">${registro.precio.toFixed(2)}</td>
                  <td className="py-3 px-2 text-red-700">${registro.salidas.toFixed(2)}</td>
                  <td className="py-3 px-2 text-green-700 font-bold">${registro.entradas.toFixed(2)}</td>
                  <td className="py-3 px-2 text-blue-700 font-bold">+${registro.contabilidadCup.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="ALMACEN" subtitle="Columnas homologadas al Excel">
        <div className="overflow-auto max-h-[32rem]">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr>
                {excelSchemas.ALMACEN.map((col) => (
                  <th key={col} className="text-left py-3 px-2 text-sm font-bold text-gray-700">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {productos.map((producto) => (
                <tr key={producto.id} className="border-b border-gray-100">
                  {excelSchemas.ALMACEN.map((columna) => {
                    const campo = almacencolumnasMap[columna];
                    const valor = campo ? producto[campo] : '-';

                    if (columna === 'EXISTENCIA') {
                      return (
                        <td key={`${producto.id}-${columna}`} className="py-3 px-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStockBadgeClass(Number(producto.existencia) || 0)}`}>
                            {formatValor(columna, valor)}
                          </span>
                        </td>
                      );
                    }

                    const esProducto = columna === 'Producto';
                    return (
                      <td
                        key={`${producto.id}-${columna}`}
                        className={`py-3 px-2 ${esProducto ? getStockProductoClass(Number(producto.existencia) || 0) : 'text-gray-700'}`}
                      >
                        {formatValor(columna, valor)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default InventarioPage;

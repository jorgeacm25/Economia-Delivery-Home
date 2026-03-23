import { useMemo, useState } from 'react';
import { Card } from '../../components/ui';
import { useInventarioStore } from '../../stores';

export const InventarioCompletoPage = () => {
  const { productos, actualizarPreciosProducto } = useInventarioStore();
  const [ediciones, setEdiciones] = useState({});

  const getFilaEditable = (producto) => {
    const edit = ediciones[producto.id] || {};
    const tasa = Number(edit.valor_usd ?? producto.valor_usd) || 1;

    const costoUsd = Number(edit.costo_usd ?? producto.costo_usd ?? producto.costo) || 0;
    const costoCup = Number(edit.costo_cup ?? (costoUsd * tasa));

    const ventaUsd = Number(edit.venta_usd ?? producto.precio_cliente ?? producto.precio) || 0;
    const ventaCup = Number(edit.venta_cup ?? producto.precio_cup ?? (ventaUsd * tasa));

    return {
      valor_usd: tasa,
      costo_usd: costoUsd,
      costo_cup: costoCup,
      venta_usd: ventaUsd,
      venta_cup: ventaCup,
    };
  };

  const actualizarCampo = (productoId, campo, valor) => {
    setEdiciones((prev) => ({
      ...prev,
      [productoId]: {
        ...(prev[productoId] || {}),
        [campo]: Number(valor) || 0,
      },
    }));
  };

  const guardarFila = (productoId) => {
    const edit = ediciones[productoId];
    if (!edit) return;

    const res = actualizarPreciosProducto(productoId, edit);
    if (!res.ok) return;

    setEdiciones((prev) => {
      const next = { ...prev };
      delete next[productoId];
      return next;
    });
  };

  const getGananciaUnidad = (fila) => {
    const usd = Number((fila.venta_usd - fila.costo_usd).toFixed(4));
    const cup = Number((fila.venta_cup - fila.costo_cup).toFixed(2));
    return { usd, cup };
  };

  const inversion = useMemo(
    () => productos.reduce((acc, p) => acc + Math.max(0, (Number(p.stock_actual) || 0) * (Number(p.costo) || 0)), 0),
    [productos]
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventario Completo</h1>
          <p className="text-gray-600 mt-2">Vista integral de todas las columnas del almacen</p>
        </div>
        <div className="bg-white border-2 border-orange-300 rounded-lg px-4 py-2">
          <p className="text-xs text-gray-500">Inversion en inventario</p>
          <p className="text-xl font-extrabold text-green-700">${inversion.toFixed(2)}</p>
        </div>
      </div>

      <Card title="ALMACEN completo" subtitle="Edite dolar, compra y venta en CUP/USD; la ganancia por producto se recalcula.">
        <div className="overflow-auto max-h-[42rem] rounded-lg border border-gray-200">
          <table className="w-full bg-white">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700 whitespace-nowrap">Producto</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700 whitespace-nowrap">Stock</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700 whitespace-nowrap">USD/CUP</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700 whitespace-nowrap">Compra USD</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700 whitespace-nowrap">Compra CUP</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700 whitespace-nowrap">Venta USD</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700 whitespace-nowrap">Venta CUP</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700 whitespace-nowrap">Ganancia USD</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700 whitespace-nowrap">Ganancia CUP</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700 whitespace-nowrap">Accion</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((producto) => {
                const fila = getFilaEditable(producto);
                const ganancia = getGananciaUnidad(fila);

                return (
                  <tr key={producto.id} className="border-b border-gray-100">
                    <td className="py-2 px-2 text-sm text-gray-900 font-semibold whitespace-nowrap">{producto.nombre}</td>
                    <td className="py-2 px-2 text-sm text-gray-700 whitespace-nowrap">{Number(producto.stock_actual || 0).toFixed(2)}</td>

                    <td className="py-2 px-2 whitespace-nowrap">
                      <input
                        type="number"
                        min="0.0001"
                        step="0.0001"
                        className="input-field min-w-[7rem]"
                        value={fila.valor_usd}
                        onChange={(e) => actualizarCampo(producto.id, 'valor_usd', e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-2 whitespace-nowrap">
                      <input
                        type="number"
                        min="0"
                        step="0.0001"
                        className="input-field min-w-[7rem]"
                        value={fila.costo_usd}
                        onChange={(e) => actualizarCampo(producto.id, 'costo_usd', e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-2 whitespace-nowrap">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="input-field min-w-[7rem]"
                        value={fila.costo_cup}
                        onChange={(e) => actualizarCampo(producto.id, 'costo_cup', e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-2 whitespace-nowrap">
                      <input
                        type="number"
                        min="0"
                        step="0.0001"
                        className="input-field min-w-[7rem]"
                        value={fila.venta_usd}
                        onChange={(e) => actualizarCampo(producto.id, 'venta_usd', e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-2 whitespace-nowrap">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="input-field min-w-[7rem]"
                        value={fila.venta_cup}
                        onChange={(e) => actualizarCampo(producto.id, 'venta_cup', e.target.value)}
                      />
                    </td>
                    <td className={`py-2 px-2 text-sm font-bold whitespace-nowrap ${ganancia.usd >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                      {ganancia.usd.toFixed(4)}
                    </td>
                    <td className={`py-2 px-2 text-sm font-bold whitespace-nowrap ${ganancia.cup >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                      {ganancia.cup.toFixed(2)}
                    </td>
                    <td className="py-2 px-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => guardarFila(producto.id)}
                        className="px-3 py-1 rounded-lg border border-orange-600 text-orange-700 hover:bg-orange-50 text-xs font-bold"
                      >
                        Guardar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default InventarioCompletoPage;

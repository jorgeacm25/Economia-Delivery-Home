import { useMemo, useState } from 'react';
import { Card } from '../../components/ui';
import { combosPredefinidos } from '../../data/combosPredefinidos';

export const CombosPage = () => {
  const [busqueda, setBusqueda] = useState('');

  const combosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return combosPredefinidos;
    return combosPredefinidos.filter((combo) => combo.nombre.toLowerCase().includes(q));
  }, [busqueda]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Estructura de Combos</h1>
        <p className="text-gray-600 mt-2">Vista completa de composicion y costos de combos</p>
      </div>

      <Card title="Combos predefinidos">
        <div className="mb-4 max-w-md">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Buscar combo</label>
          <input
            className="input-field"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Nombre del combo"
          />
        </div>

        <div className="space-y-3 max-h-[36rem] overflow-y-auto pr-1">
          {combosFiltrados.map((combo) => (
            <details key={combo.id} className="rounded-lg border border-orange-200 bg-white" open={combo.id <= 2}>
              <summary className="cursor-pointer list-none px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-900">{combo.nombre}</p>
                  <p className="text-xs text-gray-600">Items: {combo.items.length}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-green-700 font-bold">Cliente: ${Number(combo.total_cliente || 0).toFixed(2)}</p>
                  <p className="text-xs text-red-700 font-semibold">Costo: ${Number(combo.total_costo || 0).toFixed(2)}</p>
                </div>
              </summary>

              <div className="px-4 pb-4 overflow-auto">
                <table className="w-full">
                  <thead className="border-b border-gray-200">
                    <tr>
                      <th className="text-left py-2 px-1 text-xs font-bold text-gray-700">Producto</th>
                      <th className="text-left py-2 px-1 text-xs font-bold text-gray-700">Cantidad</th>
                      <th className="text-left py-2 px-1 text-xs font-bold text-gray-700">Precio cliente</th>
                      <th className="text-left py-2 px-1 text-xs font-bold text-gray-700">Costo real</th>
                    </tr>
                  </thead>
                  <tbody>
                    {combo.items.map((item, idx) => (
                      <tr key={`${combo.id}-${idx}`} className="border-b border-gray-100">
                        <td className="py-2 px-1 text-sm text-gray-900 font-semibold">{item.producto}</td>
                        <td className="py-2 px-1 text-sm text-gray-700">{item.cantidad}</td>
                        <td className="py-2 px-1 text-sm text-gray-700">${Number(item.precio_cliente || 0).toFixed(2)}</td>
                        <td className="py-2 px-1 text-sm text-gray-700">${Number(item.costo_real || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default CombosPage;

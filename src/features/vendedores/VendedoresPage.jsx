import { useMemo, useState } from 'react';
import { Card, Button } from '../../components/ui';
import { useVendedoresStore, useVentasStore } from '../../stores';
import { calcularDistribucionGananciaVenta } from '../../utils/distribucionGanancias';
import { useInventarioStore } from '../../stores';

export const VendedoresPage = () => {
  const { vendedores, agregarVendedor, toggleActivo } = useVendedoresStore();
  const { ventas } = useVentasStore();
  const { productos } = useInventarioStore();
  const [error, setError] = useState('');
  const [form, setForm] = useState({ nombre: '', telefono: '' });

  const resumenVendedores = useMemo(() => {
    const base = new Map(vendedores.map((v) => [v.id, { ventas: 0, ganancia: 0 }]));

    ventas
      .filter((venta) => venta.estado !== 'cancelado' && venta.vendedor_id)
      .forEach((venta) => {
        const actual = base.get(venta.vendedor_id) || { ventas: 0, ganancia: 0 };
        const dist = calcularDistribucionGananciaVenta(venta, productos);
        base.set(venta.vendedor_id, {
          ventas: actual.ventas + 1,
          ganancia: Number((actual.ganancia + dist.vendedores).toFixed(2)),
        });
      });

    return base;
  }, [vendedores, ventas, productos]);

  const handleAgregar = (e) => {
    e.preventDefault();
    setError('');
    const res = agregarVendedor(form);
    if (!res.ok) {
      setError(res.error);
      return;
    }

    setForm({ nombre: '', telefono: '' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Vendedores</h1>
        <p className="text-gray-600 mt-2">Gestion de vendedores y su rendimiento</p>
      </div>

      {error && (
        <div className="p-3 rounded-lg border-2 border-red-300 bg-red-50 text-red-700 font-semibold text-sm">
          {error}
        </div>
      )}

      <Card title="Agregar vendedor">
        <form onSubmit={handleAgregar} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre</label>
            <input
              className="input-field"
              value={form.nombre}
              onChange={(e) => setForm((prev) => ({ ...prev, nombre: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Telefono</label>
            <input
              className="input-field"
              value={form.telefono}
              onChange={(e) => setForm((prev) => ({ ...prev, telefono: e.target.value }))}
            />
          </div>
          <div className="flex items-end justify-end">
            <Button type="submit" variant="success">Guardar vendedor</Button>
          </div>
        </form>
      </Card>

      <Card title="Listado de vendedores">
        <div className="overflow-auto max-h-[32rem]">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Nombre</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Telefono</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Estado</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Ventas</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Ganancia vendedor</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {vendedores.map((vendedor) => {
                const resumen = resumenVendedores.get(vendedor.id) || { ventas: 0, ganancia: 0 };
                return (
                  <tr key={vendedor.id} className="border-b border-gray-100">
                    <td className="py-3 px-2 text-gray-900 font-semibold">{vendedor.nombre}</td>
                    <td className="py-3 px-2 text-gray-700">{vendedor.telefono || '-'}</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${vendedor.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {vendedor.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-gray-700">{resumen.ventas}</td>
                    <td className="py-3 px-2 text-orange-700 font-bold">${resumen.ganancia.toFixed(2)}</td>
                    <td className="py-3 px-2">
                      <button
                        type="button"
                        className="px-3 py-1 border border-orange-600 text-orange-700 rounded-lg hover:bg-orange-50 text-xs font-semibold"
                        onClick={() => toggleActivo(vendedor.id)}
                      >
                        {vendedor.activo ? 'Desactivar' : 'Activar'}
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

export default VendedoresPage;

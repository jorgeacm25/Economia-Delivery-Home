import { useMemo } from 'react';
import { Card } from '../../components/ui';
import { useVentasStore } from '../../stores';

export const RemesasPage = () => {
  const { ventas } = useVentasStore();

  const ventasActivas = useMemo(
    () => ventas.filter((venta) => venta.estado !== 'cancelado'),
    [ventas]
  );

  const resumen = useMemo(() => {
    const pendientes = ventasActivas.filter((venta) => !venta.pagada);
    const acreditadas = ventasActivas.filter((venta) => venta.pagada);

    const montoPendiente = pendientes.reduce((acc, venta) => acc + (Number(venta.total) || 0), 0);
    const montoAcreditado = acreditadas.reduce((acc, venta) => acc + (Number(venta.total) || 0), 0);

    return {
      pendientes: pendientes.length,
      acreditadas: acreditadas.length,
      montoPendiente,
      montoAcreditado,
      montoTotal: Number((montoPendiente + montoAcreditado).toFixed(2)),
    };
  }, [ventasActivas]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Remesas</h1>
        <p className="text-gray-600 mt-2">Vista de remesas pendientes y acreditadas</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-orange-50 border border-orange-200">
          <p className="text-xs text-orange-700 font-bold">Pendientes</p>
          <p className="text-2xl font-black text-orange-800 mt-1">{resumen.pendientes}</p>
          <p className="text-sm text-orange-700">${resumen.montoPendiente.toFixed(2)}</p>
        </Card>
        <Card className="bg-green-50 border border-green-200">
          <p className="text-xs text-green-700 font-bold">Acreditadas</p>
          <p className="text-2xl font-black text-green-800 mt-1">{resumen.acreditadas}</p>
          <p className="text-sm text-green-700">${resumen.montoAcreditado.toFixed(2)}</p>
        </Card>
        <Card className="bg-blue-50 border border-blue-200 md:col-span-2">
          <p className="text-xs text-blue-700 font-bold">Total remesas activas</p>
          <p className="text-3xl font-black text-blue-800 mt-1">${resumen.montoTotal.toFixed(2)}</p>
        </Card>
      </div>

      <Card title="Listado de remesas">
        <div className="overflow-auto max-h-[34rem]">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Fecha</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Venta</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Cliente</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Estado pago</th>
                <th className="text-left py-3 px-2 text-sm font-bold text-gray-700">Monto</th>
              </tr>
            </thead>
            <tbody>
              {ventasActivas.map((venta) => (
                <tr key={venta.id} className="border-b border-gray-100">
                  <td className="py-3 px-2 text-gray-700">{venta.fecha}</td>
                  <td className="py-3 px-2 text-gray-900 font-semibold">#{venta.id}</td>
                  <td className="py-3 px-2 text-gray-700">{venta.cliente_id}</td>
                  <td className="py-3 px-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${venta.pagada ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {venta.pagada ? 'Acreditado' : 'Pendiente'}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-gray-900 font-bold">${Number(venta.total).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default RemesasPage;

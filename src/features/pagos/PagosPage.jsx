import { useEffect, useMemo, useState } from 'react';
import { Card, Button } from '../../components/ui';
import { useInventarioStore, usePagosStore, useVentasStore } from '../../stores';
import { excelSchemas } from '../../data/excelSchemas';
import { calcularDistribucionGananciaVenta } from '../../utils/distribucionGanancias';

const totalizarDistribuciones = (ventas, productos) => {
  return ventas.reduce(
    (acc, venta) => {
      const dist = calcularDistribucionGananciaVenta(venta, productos);
      acc.vendedores += dist.vendedores;
      acc.trabajadores += dist.trabajadores;
      acc.almacen += dist.almacen;
      acc.gastosAgencia += dist.gastosAgencia;
      acc.informatico += dist.informatico;
      acc.customerService += dist.customerService;
      acc.gerente += dist.gerente;
      acc.gananciaBruta += dist.gananciaBrutaPositiva;
      return acc;
    },
    {
      vendedores: 0,
      trabajadores: 0,
      almacen: 0,
      gastosAgencia: 0,
      informatico: 0,
      customerService: 0,
      gerente: 0,
      gananciaBruta: 0,
    }
  );
};

export const PagosPage = () => {
  const { pagos, crearPago, getPendientePorVentaYTipo } = usePagosStore();
  const { ventas } = useVentasStore();
  const { productos } = useInventarioStore();
  const [error, setError] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [form, setForm] = useState({
    fecha: new Date().toISOString().split('T')[0],
    tipo: 'pago a trabajadores',
    persona: '',
    monto: 0,
    referencia: '',
  });

  const ventaReferencia = useMemo(
    () => ventas.find((v) => v.id === Number(form.referencia)) || null,
    [ventas, form.referencia]
  );

  const montoPendiente = useMemo(() => {
    if (!form.referencia) return 0;
    return getPendientePorVentaYTipo(form.referencia, form.tipo);
  }, [form.referencia, form.tipo, pagos, getPendientePorVentaYTipo]);

  useEffect(() => {
    if (!form.referencia) return;
    setForm((prev) => ({
      ...prev,
      monto: montoPendiente,
    }));
  }, [form.referencia, form.tipo, montoPendiente]);

  const totalPagos = useMemo(
    () => pagos.reduce((acc, pago) => acc + pago.monto, 0),
    [pagos]
  );

  const pagosFiltrados = useMemo(() => {
    if (filtroTipo === 'todos') return pagos;
    return pagos.filter((pago) => pago.tipo === filtroTipo);
  }, [pagos, filtroTipo]);

  const ventasActivas = useMemo(
    () => ventas.filter((v) => v.estado !== 'cancelado'),
    [ventas]
  );

  const ventasAcreditadas = useMemo(
    () => ventasActivas.filter((v) => v.pagada),
    [ventasActivas]
  );

  const resumenGeneral = useMemo(
    () => totalizarDistribuciones(ventasActivas, productos),
    [ventasActivas, productos]
  );

  const resumenAcreditado = useMemo(
    () => totalizarDistribuciones(ventasAcreditadas, productos),
    [ventasAcreditadas, productos]
  );

  const handleCrearPago = (e) => {
    e.preventDefault();
    setError('');

    const result = crearPago(form);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setForm({
      fecha: new Date().toISOString().split('T')[0],
      tipo: 'pago a trabajadores',
      persona: '',
      monto: 0,
      referencia: '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pagos</h1>
          <p className="text-gray-600 mt-2">Pagos a trabajadores y vendedores</p>
        </div>
        <div className="bg-white border-2 border-orange-300 rounded-lg px-4 py-2">
          <p className="text-xs text-gray-500">Total pagos registrados</p>
          <p className="text-xl font-extrabold text-red-700">${totalPagos.toFixed(2)}</p>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg border-2 border-red-300 bg-red-50 text-red-700 font-semibold text-sm">
          {error}
        </div>
      )}

      <Card title="Nuevo pago (egreso)">
        <form onSubmit={handleCrearPago} className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Fecha</label>
            <input
              type="date"
              className="input-field"
              value={form.fecha}
              onChange={(e) => setForm((prev) => ({ ...prev, fecha: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Tipo</label>
            <select
              className="input-field"
              value={form.tipo}
              onChange={(e) => setForm((prev) => ({ ...prev, tipo: e.target.value }))}
              required
            >
              <option value="pago a trabajadores">pago a trabajadores</option>
              <option value="pago a vendedores">pago a vendedores</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Persona</label>
            <input
              type="text"
              className="input-field"
              value={form.persona}
              onChange={(e) => setForm((prev) => ({ ...prev, persona: e.target.value }))}
              placeholder="Nombre de la persona"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Monto</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              className="input-field"
              value={form.monto}
              onChange={(e) => setForm((prev) => ({ ...prev, monto: Number(e.target.value) || 0 }))}
              required
            />
            {form.referencia && (
              <p className="text-xs mt-1 text-gray-600">
                Pendiente para {form.tipo}: <span className="font-bold text-orange-700">${montoPendiente.toFixed(2)}</span>
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Referencia venta (opcional)</label>
            <select
              className="input-field"
              value={form.referencia}
              onChange={(e) => setForm((prev) => ({ ...prev, referencia: e.target.value }))}
            >
              <option value="">Sin referencia</option>
              {ventas.map((venta) => (
                <option key={venta.id} value={venta.id}>
                  Venta #{venta.id} - ${venta.total.toFixed(2)} ({venta.estado})
                </option>
              ))}
            </select>
            {ventaReferencia && (
              <p className="text-xs mt-1 text-gray-600">
                Cliente #{ventaReferencia.cliente_id} · Total venta: <span className="font-bold">${Number(ventaReferencia.total).toFixed(2)}</span>
              </p>
            )}
          </div>
          <div className="md:col-span-5 flex justify-end">
            <Button type="submit" variant="danger">Registrar pago</Button>
          </div>
        </form>
      </Card>

      <Card title="Ganancias por sectores" subtitle="Arriba: total generado (todos los pedidos). Abajo: solo pedidos con pago acreditado.">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg border border-orange-200 bg-orange-50/40">
            <p className="text-sm font-bold text-gray-800 mb-3">General (pendientes + acreditados)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <p>Vendedores: <span className="font-extrabold text-orange-700">${resumenGeneral.vendedores.toFixed(2)}</span></p>
              <p>Trabajadores: <span className="font-extrabold text-green-700">${resumenGeneral.trabajadores.toFixed(2)}</span></p>
              <p>Almacen: <span className="font-extrabold text-blue-700">${resumenGeneral.almacen.toFixed(2)}</span></p>
              <p>Gastos agencia: <span className="font-extrabold text-red-700">${resumenGeneral.gastosAgencia.toFixed(2)}</span></p>
              <p>Informatico: <span className="font-extrabold text-indigo-700">${resumenGeneral.informatico.toFixed(2)}</span></p>
              <p>Customer Service: <span className="font-extrabold text-purple-700">${resumenGeneral.customerService.toFixed(2)}</span></p>
              <p>Gerente: <span className="font-extrabold text-emerald-800">${resumenGeneral.gerente.toFixed(2)}</span></p>
              <p>Ganancia total: <span className="font-black text-gray-900">${resumenGeneral.gananciaBruta.toFixed(2)}</span></p>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-green-200 bg-green-50/40">
            <p className="text-sm font-bold text-gray-800 mb-3">Segun pagos acreditados</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <p>Vendedores: <span className="font-extrabold text-orange-700">${resumenAcreditado.vendedores.toFixed(2)}</span></p>
              <p>Trabajadores: <span className="font-extrabold text-green-700">${resumenAcreditado.trabajadores.toFixed(2)}</span></p>
              <p>Almacen: <span className="font-extrabold text-blue-700">${resumenAcreditado.almacen.toFixed(2)}</span></p>
              <p>Gastos agencia: <span className="font-extrabold text-red-700">${resumenAcreditado.gastosAgencia.toFixed(2)}</span></p>
              <p>Informatico: <span className="font-extrabold text-indigo-700">${resumenAcreditado.informatico.toFixed(2)}</span></p>
              <p>Customer Service: <span className="font-extrabold text-purple-700">${resumenAcreditado.customerService.toFixed(2)}</span></p>
              <p>Gerente: <span className="font-extrabold text-emerald-800">${resumenAcreditado.gerente.toFixed(2)}</span></p>
              <p>Ganancia acreditada: <span className="font-black text-gray-900">${resumenAcreditado.gananciaBruta.toFixed(2)}</span></p>
            </div>
          </div>
        </div>
      </Card>

      <Card title="PAGO_TRABAJADORES" subtitle="Homologado al Excel">
        <div className="overflow-auto max-h-[20rem] mb-6">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr>
                {excelSchemas.PAGO_TRABAJADORES.map((col) => (
                  <th key={col} className="text-left py-3 px-2 text-sm font-bold text-gray-700">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pagosFiltrados.filter((p) => p.tipo === 'pago a trabajadores').map((pago) => (
                <tr key={`t-${pago.id}`} className="border-b border-gray-100">
                  <td className="py-3 px-2 text-gray-900 font-semibold">{pago.persona}</td>
                  <td className="py-3 px-2 text-red-700 font-bold">${(pago.monto / 2).toFixed(2)}</td>
                  <td className="py-3 px-2 text-red-700 font-bold">${(pago.monto / 2).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mb-4 max-w-xs">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Filtrar por tipo</label>
          <select
            className="input-field"
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
          >
            <option value="todos">todos</option>
            <option value="pago a trabajadores">pago a trabajadores</option>
            <option value="pago a vendedores">pago a vendedores</option>
          </select>
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-2">PAGO_VENDEDORES</h3>
        <div className="mb-4 max-w-xs">
          <p className="text-xs text-gray-500">Columnas del Excel</p>
        </div>

        <div className="overflow-auto max-h-[24rem]">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr>
                {excelSchemas.PAGO_VENDEDORES.map((col) => (
                  <th key={col} className="text-left py-3 px-2 text-sm font-bold text-gray-700">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pagosFiltrados.filter((p) => p.tipo === 'pago a vendedores').map((pago) => (
                <tr key={pago.id} className="border-b border-gray-100">
                  <td className="py-3 px-2 text-gray-900 font-semibold">{pago.persona}</td>
                  <td className="py-3 px-2 text-gray-700">${pago.monto.toFixed(2)}</td>
                  <td className="py-3 px-2 text-gray-700">$0.00</td>
                  <td className="py-3 px-2 text-gray-700">$0.00</td>
                  <td className="py-3 px-2 text-gray-700">${pago.monto.toFixed(2)}</td>
                  <td className="py-3 px-2 text-gray-700">$0.00</td>
                  <td className="py-3 px-2 text-gray-700">$0.00</td>
                  <td className="py-3 px-2 text-gray-700">$0.00</td>
                  <td className="py-3 px-2 text-gray-700">$0.00</td>
                  <td className="py-3 px-2 text-gray-700">$0.00</td>
                  <td className="py-3 px-2 text-red-700 font-bold">-${pago.monto.toFixed(2)}</td>
                  <td className="py-3 px-2 text-gray-700">$0.00</td>
                  <td className="py-3 px-2 text-gray-900 font-semibold">{pago.persona}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default PagosPage;

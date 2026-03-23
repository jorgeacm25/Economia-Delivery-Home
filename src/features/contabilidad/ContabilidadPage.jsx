import { useEffect, useMemo, useState } from 'react';
import { Card } from '../../components/ui';
import { useContabilidadStore, useInventarioStore, useVentasStore } from '../../stores';
import { excelSchemas } from '../../data/excelSchemas';
import { calcularDistribucionGananciaVenta, calcularGananciaVenta } from '../../utils/distribucionGanancias';

const formatearMonto = (monto) => `$${Number(monto).toFixed(2)}`;

const inicioDelDia = (fecha) => {
  const d = new Date(fecha);
  d.setHours(0, 0, 0, 0);
  return d;
};

const inicioDeSemana = (fecha) => {
  const d = inicioDelDia(fecha);
  const diaSemana = d.getDay();
  const offset = diaSemana === 0 ? 6 : diaSemana - 1;
  d.setDate(d.getDate() - offset);
  return d;
};

const inicioDeMes = (fecha) => {
  const d = inicioDelDia(fecha);
  d.setDate(1);
  return d;
};

const parseFecha = (fecha) => {
  if (!fecha) return new Date(0);
  return new Date(`${fecha}T00:00:00`);
};

const calcularResumenDesde = (movimientos, desde) => {
  return movimientos.reduce(
    (acc, mov) => {
      const fechaMov = parseFecha(mov.fecha);
      if (fechaMov < desde) return acc;

      const monto = Number(mov.monto) || 0;
      if (mov.tipo === 'ingreso') acc.ingresos += monto;
      if (mov.tipo === 'egreso') acc.egresos += monto;
      return acc;
    },
    { ingresos: 0, egresos: 0 }
  );
};

const calcularUtilidadVentasDesde = (ventas, productos, desde) => {
  return ventas.reduce((acc, venta) => {
    if (venta.estado === 'cancelado') return acc;
    const fechaVenta = parseFecha(venta.fecha);
    if (fechaVenta < desde) return acc;
    return acc + calcularGananciaVenta(venta, productos).gananciaBruta;
  }, 0);
};

const MetricCard = ({ titulo, ingresos, egresos, utilidad }) => (
  <Card className="h-full">
    <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">{titulo}</p>
    <div className="mt-3 space-y-2 text-sm">
      <div className="flex items-center justify-between">
        <span className="text-gray-600">Ingresos</span>
        <span className="font-extrabold text-green-700">{formatearMonto(ingresos)}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-gray-600">Egresos</span>
        <span className="font-extrabold text-red-700">{formatearMonto(egresos)}</span>
      </div>
      <div className="pt-2 border-t border-gray-200 flex items-center justify-between">
        <span className="text-gray-700 font-semibold">Utilidad</span>
        <span className={`font-black ${utilidad >= 0 ? 'text-green-700' : 'text-red-700'}`}>
          {formatearMonto(utilidad)}
        </span>
      </div>
    </div>
  </Card>
);

export const ContabilidadPage = () => {
  const { movimientos } = useContabilidadStore();
  const { ventas } = useVentasStore();
  const { productos } = useInventarioStore();
  const [hojaContable, setHojaContable] = useState('CONTABILIDAD_CUP');
  const [ahora, setAhora] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setAhora(new Date());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const resumenDiario = useMemo(() => {
    const base = calcularResumenDesde(movimientos, inicioDelDia(ahora));
    const utilidadVentas = calcularUtilidadVentasDesde(ventas, productos, inicioDelDia(ahora));
    return {
      ...base,
      utilidad: utilidadVentas,
    };
  }, [movimientos, ventas, productos, ahora]);

  const resumenSemanal = useMemo(() => {
    const base = calcularResumenDesde(movimientos, inicioDeSemana(ahora));
    const utilidadVentas = calcularUtilidadVentasDesde(ventas, productos, inicioDeSemana(ahora));
    return {
      ...base,
      utilidad: utilidadVentas,
    };
  }, [movimientos, ventas, productos, ahora]);

  const resumenMensual = useMemo(() => {
    const base = calcularResumenDesde(movimientos, inicioDeMes(ahora));
    const utilidadVentas = calcularUtilidadVentasDesde(ventas, productos, inicioDeMes(ahora));
    return {
      ...base,
      utilidad: utilidadVentas,
    };
  }, [movimientos, ventas, productos, ahora]);

  const balanceTotal = useMemo(
    () => movimientos.reduce((acc, mov) => acc + (mov.tipo === 'ingreso' ? Number(mov.monto) || 0 : -(Number(mov.monto) || 0)), 0),
    [movimientos]
  );

  const utilidadTotal = useMemo(() => {
    return ventas.reduce((acc, venta) => {
      if (venta.estado === 'cancelado') return acc;
      return acc + calcularGananciaVenta(venta, productos).gananciaBruta;
    }, 0);
  }, [ventas, productos]);

  const distribucionPorVenta = useMemo(
    () => new Map(ventas.map((venta) => [venta.id, calcularDistribucionGananciaVenta(venta, productos)])),
    [ventas, productos]
  );

  const rowsContables = useMemo(() => {
    if (hojaContable === 'CONTABILIDAD_USD') {
      return ventas.map((venta) => {
        const dist = distribucionPorVenta.get(venta.id) || calcularDistribucionGananciaVenta(venta, productos);
        return {
          Fecha: venta.fecha,
          Vendedores: 'Sistema',
          'Ganancia Vendedores': dist.vendedores.toFixed(2),
          'Estado del pago': venta.pagada ? 'Acreditado' : 'Pendiente',
          CLIENTE: `Cliente #${venta.cliente_id}`,
          'OPERACIONES USD': 'efectivo',
          'PAGO CLIENTE': venta.total.toFixed(2),
          ENVIO: (venta.total - dist.vendedores).toFixed(2),
          ENTRADA: venta.pagada ? venta.total.toFixed(2) : '0.00',
          SALDO: venta.pagada ? '0.00' : venta.total.toFixed(2),
          'Ganancia por servicio': dist.almacen.toFixed(2),
          Trabajadores: dist.trabajadores.toFixed(2),
          'Gastos agencia': dist.gastosAgencia.toFixed(2),
          'Ganancia Economica': dist.gananciaBrutaPositiva.toFixed(2),
        };
      });
    }

    if (hojaContable === 'REMESAS_CUP') {
      return ventas.map((venta) => {
        const dist = distribucionPorVenta.get(venta.id) || calcularDistribucionGananciaVenta(venta, productos);
        return {
          Fecha: venta.fecha,
          Vendedor: 'Sistema',
          'Ganancia Vendedor': dist.vendedores.toFixed(2),
          'Estado del pago': venta.pagada ? 'Acreditado' : 'Pendiente',
          Valor: venta.total.toFixed(2),
          CLIENTE: `Cliente #${venta.cliente_id}`,
          Trabajadores: dist.trabajadores.toFixed(2),
          ENVIO: (venta.total - dist.vendedores).toFixed(2),
          'Ganancia de la Agencia': dist.almacen.toFixed(2),
          'Salarios Trabajadores': dist.trabajadores.toFixed(2),
          'Gastos Agencia': dist.gastosAgencia.toFixed(2),
          'GANANCIA Cintia': dist.gerente.toFixed(2),
          'Pago del Cliente en usd': venta.total.toFixed(2),
        };
      });
    }

    return movimientos.map((movimiento) => {
      const detalle = movimiento.detalle || {};
      return {
        Fecha: movimiento.fecha,
        CLIENTE: detalle.cliente || movimiento.referencia,
        GASTOS: detalle.gastos || movimiento.referencia,
        CANTIDAD: detalle.cantidad || 1,
        PRECIO: formatearMonto(detalle.precio ?? movimiento.monto),
        SALIDAS: movimiento.tipo === 'egreso' ? formatearMonto(movimiento.monto) : '$0.00',
        ENTRADAS: movimiento.tipo === 'ingreso' ? formatearMonto(movimiento.monto) : '$0.00',
        'CONTABILIDAD CUP': `${movimiento.tipo === 'ingreso' ? '+' : '-'}${formatearMonto(movimiento.monto)}`,
      };
    });
  }, [hojaContable, movimientos, ventas, productos, distribucionPorVenta]);

  const columnsContables = excelSchemas[hojaContable] || excelSchemas.CONTABILIDAD_CUP;

  return (
    <div className="space-y-6">
      <div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Contabilidad</h1>
          <p className="text-gray-600 mt-2">Dashboard financiero y movimientos</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          titulo="Resumen Diario"
          ingresos={resumenDiario.ingresos}
          egresos={resumenDiario.egresos}
          utilidad={resumenDiario.utilidad}
        />
        <MetricCard
          titulo="Resumen Semanal"
          ingresos={resumenSemanal.ingresos}
          egresos={resumenSemanal.egresos}
          utilidad={resumenSemanal.utilidad}
        />
        <MetricCard
          titulo="Resumen Mensual"
          ingresos={resumenMensual.ingresos}
          egresos={resumenMensual.egresos}
          utilidad={resumenMensual.utilidad}
        />

        <Card className="h-full">
          <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">Global</p>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Balance</span>
              <span className="font-extrabold text-blue-700">{formatearMonto(balanceTotal)}</span>
            </div>
            <div className="pt-2 border-t border-gray-200 flex items-center justify-between">
              <span className="text-gray-700 font-semibold">Utilidad total</span>
              <span className={`font-black ${utilidadTotal >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                {formatearMonto(utilidadTotal)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <Card title={hojaContable} subtitle="Estructura de columnas del Excel">
        <div className="mb-4 max-w-sm">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Hoja contable</label>
          <select
            className="input-field"
            value={hojaContable}
            onChange={(e) => setHojaContable(e.target.value)}
          >
            <option value="CONTABILIDAD_CUP">CONTABILIDAD_CUP</option>
            <option value="CONTABILIDAD_USD">CONTABILIDAD_USD</option>
            <option value="REMESAS_CUP">REMESAS_CUP</option>
          </select>
        </div>

        <div className="overflow-auto max-h-[32rem]">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr>
                {columnsContables.map((col) => (
                  <th key={col} className="text-left py-3 px-2 text-sm font-bold text-gray-700">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rowsContables.map((row, idx) => (
                <tr key={`${hojaContable}-${idx}`} className="border-b border-gray-100">
                  {columnsContables.map((col) => (
                    <td key={`${hojaContable}-${idx}-${col}`} className="py-3 px-2 text-gray-700">
                      {row[col] ?? '-'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default ContabilidadPage;

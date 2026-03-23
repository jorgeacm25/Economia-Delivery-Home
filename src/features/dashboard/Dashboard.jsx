import { useEffect, useMemo, useState } from 'react';
import { BarChart3, ShoppingCart, Package, DollarSign } from 'lucide-react';
import { Card } from '../../components/ui';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useClientesStore, useContabilidadStore, useInventarioStore, useVentasStore } from '../../stores';
import { calcularGananciaVenta } from '../../utils/distribucionGanancias';

const inicioDelDia = (fecha) => {
  const d = new Date(fecha);
  d.setHours(0, 0, 0, 0);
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
    const ganancia = calcularGananciaVenta(venta, productos).gananciaBruta;
    return acc + ganancia;
  }, 0);
};

const StatCard = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
    red: 'bg-red-50 text-red-600',
  };

  return (
    <Card className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-600">{title}</p>
        <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
      </div>
      <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
        <Icon size={24} />
      </div>
    </Card>
  );
};

export const Dashboard = () => {
  const { ventas } = useVentasStore();
  const { productos } = useInventarioStore();
  const { clientes } = useClientesStore();
  const { movimientos } = useContabilidadStore();
  const [ahora, setAhora] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setAhora(new Date());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const hoy = new Date().toISOString().split('T')[0];
  const ventasDelDia = ventas
    .filter((v) => v.fecha === hoy && v.estado !== 'cancelado')
    .reduce((sum, v) => sum + v.total, 0);

  const resumenDiario = useMemo(() => {
    const base = calcularResumenDesde(movimientos, inicioDelDia(ahora));
    const utilidadVentas = calcularUtilidadVentasDesde(ventas, productos, inicioDelDia(ahora));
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
  const inversionAlmacen = productos.reduce((acc, producto) => {
    const stock = Number(producto.stock_actual ?? producto.existencia ?? 0);
    const costo = Number(producto.costo ?? producto.costo_usd ?? 0);
    return acc + Math.max(0, stock * costo);
  }, 0);

  const productosMap = new Map(productos.map((p) => [p.id, p.nombre]));
  const ventasActivas = ventas.filter((v) => v.estado !== 'cancelado');

  const productosVendidosAgg = ventasActivas.reduce((acc, venta) => {
    venta.productos.forEach((item) => {
      const nombre = productosMap.get(item.producto_id) || `Producto #${item.producto_id}`;
      if (!acc[nombre]) {
        acc[nombre] = { producto: nombre, cantidad: 0 };
      }
      acc[nombre].cantidad += Number(item.cantidad || 0);
    });
    return acc;
  }, {});

  const productosMasVendidos = Object.values(productosVendidosAgg)
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 5);

  const clientesMayorDeuda = [...clientes]
    .filter((c) => c.deuda_actual > 0)
    .sort((a, b) => b.deuda_actual - a.deuda_actual)
    .slice(0, 5)
    .map((c) => ({
      cliente: c.nombre,
      deuda: Number(c.deuda_actual),
    }));

  const pieColors = ['#16a34a', '#f97316', '#0ea5e9', '#dc2626', '#a855f7'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Principal</h1>
        <p className="text-gray-600 mt-2">Resumen operativo en tiempo real</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard 
          title="Total ventas del día" 
          value={`$${ventasDelDia.toFixed(2)}`} 
          icon={ShoppingCart} 
          color="orange"
        />
        <StatCard 
          title="Ingresos" 
          value={`$${resumenDiario.ingresos.toFixed(2)}`} 
          icon={DollarSign} 
          color="green"
        />
        <StatCard 
          title="Egresos" 
          value={`$${resumenDiario.egresos.toFixed(2)}`} 
          icon={Package} 
          color="red"
        />
        <StatCard 
          title="Utilidad" 
          value={`$${resumenDiario.utilidad.toFixed(2)}`} 
          icon={BarChart3} 
          color={resumenDiario.utilidad >= 0 ? 'blue' : 'red'}
        />
        <StatCard
          title="Invertido en almacén"
          value={`$${inversionAlmacen.toFixed(2)}`}
          icon={Package}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card title="Productos más vendidos">
          {productosMasVendidos.length === 0 ? (
            <div className="text-center py-10 text-gray-500">Sin ventas registradas</div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productosMasVendidos} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="producto" tick={{ fontSize: 12 }} interval={0} angle={-12} textAnchor="end" height={55} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="cantidad" fill="#16a34a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card title="Clientes con mayor deuda">
          {clientesMayorDeuda.length === 0 ? (
            <div className="text-center py-10 text-gray-500">No hay deudas pendientes</div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={clientesMayorDeuda}
                    dataKey="deuda"
                    nameKey="cliente"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {clientesMayorDeuda.map((entry, index) => (
                      <Cell key={entry.cliente} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <Card title="Resumen mensual">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg border border-gray-200 bg-green-50">
            <p className="text-xs text-green-700 font-bold">Ingresos</p>
            <p className="text-xl font-black text-green-800">${resumenMensual.ingresos.toFixed(2)}</p>
          </div>
          <div className="p-3 rounded-lg border border-gray-200 bg-red-50">
            <p className="text-xs text-red-700 font-bold">Egresos</p>
            <p className="text-xl font-black text-red-800">${resumenMensual.egresos.toFixed(2)}</p>
          </div>
          <div className="p-3 rounded-lg border border-gray-200 bg-blue-50">
            <p className="text-xs text-blue-700 font-bold">Utilidad</p>
            <p className="text-xl font-black text-blue-800">${resumenMensual.utilidad.toFixed(2)}</p>
          </div>
          <div className="p-3 rounded-lg border border-gray-200 bg-orange-50">
            <p className="text-xs text-orange-700 font-bold">Clientes activos</p>
            <p className="text-xl font-black text-orange-800">{clientes.length}</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;

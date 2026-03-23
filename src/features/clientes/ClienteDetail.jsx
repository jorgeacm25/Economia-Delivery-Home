import { X, Phone, Mail, MapPin, ShoppingBag, AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui';

export const ClienteDetail = ({ 
  cliente, 
  isOpen, 
  onClose 
}) => {
  if (!isOpen || !cliente) return null;

  const totalCompras = cliente.historial_compras.reduce((sum, c) => sum + c.monto, 0);
  const comprasPagadas = cliente.historial_compras.filter(c => c.estado === 'pagado').length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 sticky top-0 bg-white">
          <h2 className="text-2xl font-bold text-gray-900">Detalle del Cliente</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6 space-y-6">
          {/* Info Principal */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Datos del cliente */}
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-600">Nombre</h3>
                <p className="text-lg font-bold text-gray-900">{cliente.nombre}</p>
              </div>

              <div className="flex items-center gap-2">
                <Phone size={18} className="text-blue-600" />
                <div>
                  <h3 className="text-sm font-medium text-gray-600">Teléfono</h3>
                  <p className="text-gray-900">{cliente.telefono}</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Mail size={18} className="text-blue-600 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-600">Email</h3>
                  <p className="text-gray-900">{cliente.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <MapPin size={18} className="text-blue-600 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-600">Dirección</h3>
                  <p className="text-gray-900">{cliente.direccion}</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-600">Registrado</h3>
                <p className="text-gray-900">
                  {new Date(cliente.fecha_registro).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            {/* Estado Financiero */}
            <div className="space-y-3">
              {/* Deuda Actual */}
              <div className={`p-4 rounded-lg border-2 ${
                cliente.deuda_actual > 0
                  ? 'border-red-300 bg-red-50'
                  : 'border-green-300 bg-green-50'
              }`}>
                <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  {cliente.deuda_actual > 0 && <AlertCircle size={18} className="text-red-600" />}
                  Deuda Actual
                </h3>
                <p className={`text-3xl font-bold ${
                  cliente.deuda_actual > 0 ? 'text-red-700' : 'text-green-700'
                }`}>
                  ${cliente.deuda_actual.toFixed(2)}
                </p>
                <p className="text-xs text-gray-600 mt-2">
                  {cliente.deuda_actual > 0
                    ? '⚠️ Cliente tiene deuda pendiente'
                    : '✓ Cliente al día'}
                </p>
              </div>

              {/* Estadísticas */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-xs text-green-600 font-medium">Total Compras</p>
                  <p className="text-xl font-bold text-green-900">${totalCompras.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <p className="text-xs text-orange-600 font-medium">Transacciones</p>
                  <p className="text-xl font-bold text-orange-900">{cliente.historial_compras.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Historial de Compras */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ShoppingBag size={20} />
              Historial de Compras
            </h3>

            {cliente.historial_compras.length > 0 ? (
              <div className="space-y-2">
                {cliente.historial_compras.map((compra) => (
                  <div
                    key={compra.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        ${compra.monto.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-600">
                        {new Date(compra.fecha).toLocaleDateString('es-ES')}
                      </p>
                    </div>

                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      compra.estado === 'pagado'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {compra.estado === 'pagado' ? '✓ Pagado' : '⏳ Pendiente'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>Sin historial de compras</p>
              </div>
            )}

            {/* Resumen Historial */}
            {cliente.historial_compras.length > 0 && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Compras pagadas: {comprasPagadas}</span>
                  <span>Compras pendientes: {cliente.historial_compras.length - comprasPagadas}</span>
                </div>
              </div>
            )}
          </div>

          {/* Botones de acción */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button
              variant="secondary"
              onClick={onClose}
              className="flex-1"
            >
              Cerrar
            </Button>
            <Button
              variant="primary"
              className="flex-1"
            >
              Editar Cliente
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClienteDetail;

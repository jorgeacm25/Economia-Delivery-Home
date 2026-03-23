import { useState, useMemo } from 'react';
import { Search, Edit2, Trash2, Eye } from 'lucide-react';
import useClientesStore from '../../stores/clientesStore';

export const ClientesList = ({ 
  onEditarCliente, 
  onVerDetalle, 
  onEliminarCliente 
}) => {
  const { clientes, buscarClientes } = useClientesStore();
  const [terminoBusqueda, setTerminoBusqueda] = useState('');

  // Filtrar clientes por nombre o teléfono
  const clientesFiltrados = useMemo(() => {
    if (!terminoBusqueda.trim()) return clientes;
    const termino = terminoBusqueda.toLowerCase();
    return clientes.filter(cliente =>
      cliente.nombre.toLowerCase().includes(termino) ||
      cliente.telefono.toLowerCase().includes(termino) ||
      cliente.email.toLowerCase().includes(termino)
    );
  }, [clientes, terminoBusqueda]);

  const handleBusqueda = (valor) => {
    setTerminoBusqueda(valor);
    buscarClientes(valor);
  };

  return (
    <div className="space-y-4">
      {/* Barra de búsqueda */}
      <div className="relative">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Buscar por nombre, teléfono o email..."
          value={terminoBusqueda}
          onChange={(e) => handleBusqueda(e.target.value)}
          className="input-field pl-10"
        />
      </div>

      {/* Tabla de clientes */}
      <div className="overflow-auto max-h-[28rem] rounded-lg border border-gray-200 bg-white">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Nombre</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Teléfono</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Deuda</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Estado</th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {clientesFiltrados.length > 0 ? (
              clientesFiltrados.map((cliente) => (
                <tr key={cliente.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                  {/* Nombre */}
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {cliente.nombre}
                  </td>

                  {/* Teléfono */}
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {cliente.telefono}
                  </td>

                  {/* Email */}
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {cliente.email}
                  </td>

                  {/* Deuda */}
                  <td className="px-6 py-4 text-sm font-semibold">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      cliente.deuda_actual > 0
                        ? 'bg-red-100 text-red-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      ${cliente.deuda_actual.toFixed(2)}
                    </span>
                  </td>

                  {/* Estado */}
                  <td className="px-6 py-4 text-sm">
                    {cliente.deuda_actual > 0 ? (
                      <span className="inline-block px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-semibold">
                        ⚠️ Debe
                      </span>
                    ) : (
                      <span className="inline-block px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-semibold">
                        ✓ Al día
                      </span>
                    )}
                  </td>

                  {/* Acciones */}
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => onVerDetalle(cliente.id)}
                        className="p-2 hover:bg-blue-100 rounded-lg text-blue-600 transition"
                        title="Ver detalle"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => onEditarCliente(cliente)}
                        className="p-2 hover:bg-amber-100 rounded-lg text-amber-600 transition"
                        title="Editar"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => onEliminarCliente(cliente.id)}
                        className="p-2 hover:bg-red-100 rounded-lg text-red-600 transition"
                        title="Eliminar"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                  <p>No se encontraron clientes</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-3 gap-4 pt-4">
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <p className="text-sm text-green-600 font-medium">Total Clientes</p>
          <p className="text-2xl font-bold text-green-900">{clientes.length}</p>
        </div>
        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <p className="text-sm text-red-600 font-medium">Con Deuda</p>
          <p className="text-2xl font-bold text-red-900">
            {clientes.filter(c => c.deuda_actual > 0).length}
          </p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <p className="text-sm text-green-600 font-medium">Deuda Total</p>
          <p className="text-2xl font-bold text-green-900">
            ${clientes.reduce((sum, c) => sum + c.deuda_actual, 0).toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ClientesList;

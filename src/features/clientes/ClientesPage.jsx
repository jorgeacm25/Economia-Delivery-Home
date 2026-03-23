import { useState } from 'react';
import { Button } from '../../components/ui';
import { Plus } from 'lucide-react';
import ClientesList from './ClientesList';
import ClienteForm from './ClienteForm';
import ClienteDetail from './ClienteDetail';
import ModalConfirmarEliminar from './ModalConfirmarEliminar';
import useClientesStore from '../../stores/clientesStore';
import { excelSchemas } from '../../data/excelSchemas';

export const ClientesPage = () => {
  const { eliminarCliente, seleccionarCliente, clienteSeleccionado, clientes } = useClientesStore();
  
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [clienteEditar, setClienteEditar] = useState(null);
  const [mostrarDetalle, setMostrarDetalle] = useState(false);
  const [clienteAEliminar, setClienteAEliminar] = useState(null);
  const [mostrarConfirmarEliminar, setMostrarConfirmarEliminar] = useState(false);

  // Crear nuevo cliente
  const handleNuevoCliente = () => {
    setClienteEditar(null);
    setMostrarFormulario(true);
  };

  // Editar cliente
  const handleEditarCliente = (cliente) => {
    setClienteEditar(cliente);
    setMostrarFormulario(true);
  };

  // Ver detalle del cliente
  const handleVerDetalle = (clienteId) => {
    seleccionarCliente(clienteId);
    setMostrarDetalle(true);
  };

  // Eliminar cliente
  const handleEliminarCliente = (clienteId) => {
    const cliente = clientes.find(c => c.id === clienteId);
    setClienteAEliminar(cliente);
    setMostrarConfirmarEliminar(true);
  };

  // Confirmar eliminación
  const handleConfirmarEliminar = () => {
    if (clienteAEliminar) {
      eliminarCliente(clienteAEliminar.id);
      setMostrarConfirmarEliminar(false);
      setClienteAEliminar(null);
    }
  };

  // Cerrar formulario
  const handleCerrarFormulario = () => {
    setMostrarFormulario(false);
    setClienteEditar(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-600 mt-2">Gestión de clientes y deudas</p>
        </div>
        <Button
          variant="primary"
          onClick={handleNuevoCliente}
          className="flex items-center gap-2"
        >
          <Plus size={20} />
          Nuevo Cliente
        </Button>
      </div>

      {/* Lista de Clientes */}
      <ClientesList
        onEditarCliente={handleEditarCliente}
        onVerDetalle={handleVerDetalle}
        onEliminarCliente={handleEliminarCliente}
      />

      {/* Tabla homologada al Excel */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h2 className="text-lg font-bold text-gray-900 mb-1">CLIENTES_DEUDAS</h2>
        <p className="text-sm text-gray-600 mb-4">Estructura de columnas del Excel</p>
        <div className="overflow-auto max-h-[24rem]">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr>
                {excelSchemas.CLIENTES_DEUDAS.map((col, idx) => (
                  <th key={`${col}-${idx}`} className="px-3 py-2 text-left text-sm font-bold text-gray-700">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => {
                const remesasCup = 0;
                const remesasUsd = 0;
                const productosMonto = cliente.historial_compras.reduce((acc, c) => acc + c.monto, 0);
                const propina = 0;
                const deudas = remesasCup + remesasUsd + productosMonto + propina;
                const diferencia = cliente.deuda_actual;
                const deuda = deudas - diferencia;
                const pagos = deudas - cliente.deuda_actual;

                return (
                  <tr key={cliente.id} className="border-b border-gray-100">
                    <td className="px-3 py-2 text-gray-900 font-semibold">{cliente.nombre}</td>
                    <td className="px-3 py-2 text-gray-700">{remesasCup.toFixed(2)}</td>
                    <td className="px-3 py-2 text-gray-700">{remesasUsd.toFixed(2)}</td>
                    <td className="px-3 py-2 text-gray-700">{productosMonto.toFixed(2)}</td>
                    <td className="px-3 py-2 text-gray-700">{propina.toFixed(2)}</td>
                    <td className="px-3 py-2 text-gray-700">{deudas.toFixed(2)}</td>
                    <td className="px-3 py-2 text-gray-700">{diferencia.toFixed(2)}</td>
                    <td className="px-3 py-2 text-red-700 font-bold">{deuda.toFixed(2)}</td>
                    <td className="px-3 py-2 text-green-700 font-bold">{pagos.toFixed(2)}</td>
                    <td className="px-3 py-2 text-red-700 font-bold">{cliente.deuda_actual.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Formulario */}
      <ClienteForm
        isOpen={mostrarFormulario}
        onClose={handleCerrarFormulario}
        clienteEditar={clienteEditar}
      />

      {/* Modal: Detalle */}
      <ClienteDetail
        isOpen={mostrarDetalle}
        onClose={() => {
          setMostrarDetalle(false);
          seleccionarCliente(null);
        }}
        cliente={clienteSeleccionado}
      />

      {/* Modal: Confirmar Eliminar */}
      <ModalConfirmarEliminar
        isOpen={mostrarConfirmarEliminar}
        onConfirmar={handleConfirmarEliminar}
        onCancelar={() => {
          setMostrarConfirmarEliminar(false);
          setClienteAEliminar(null);
        }}
        clienteNombre={clienteAEliminar?.nombre}
      />
    </div>
  );
};

export default ClientesPage;

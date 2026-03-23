import { AlertTriangle, X } from 'lucide-react';
import { Button } from '../../components/ui';

export const ModalConfirmarEliminar = ({ 
  isOpen, 
  onConfirmar, 
  onCancelar,
  clienteNombre 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-sm w-full">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <AlertTriangle size={24} className="text-red-600" />
            <h2 className="text-lg font-bold text-gray-900">Confirmar eliminación</h2>
          </div>
          <button
            onClick={onCancelar}
            className="p-1 hover:bg-gray-100 rounded-lg text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6">
          <p className="text-gray-700">
            ¿Estás seguro de que deseas eliminar a <strong>{clienteNombre}</strong>?
          </p>
          <p className="text-sm text-gray-600 mt-3">
            Esta acción no se puede deshacer. Todos los datos del cliente se eliminarán permanentemente.
          </p>
        </div>

        {/* Botones */}
        <div className="flex gap-3 border-t border-gray-200 px-6 py-4">
          <Button
            variant="secondary"
            onClick={onCancelar}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={onConfirmar}
            className="flex-1"
          >
            Eliminar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ModalConfirmarEliminar;

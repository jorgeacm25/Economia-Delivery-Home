import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button, Input } from '../../components/ui';
import useClientesStore from '../../stores/clientesStore';

export const ClienteForm = ({ 
  isOpen, 
  onClose, 
  clienteEditar = null 
}) => {
  const { agregarCliente, actualizarCliente } = useClientesStore();
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    email: '',
    direccion: '',
    deuda_actual: 0,
  });
  const [errores, setErrores] = useState({});

  const limpiarForm = () => {
    setFormData({
      nombre: '',
      telefono: '',
      email: '',
      direccion: '',
      deuda_actual: 0,
    });
    setErrores({});
  };

  // Llenar form si está editando
  useEffect(() => {
    if (clienteEditar) {
      setFormData({
        nombre: clienteEditar.nombre,
        telefono: clienteEditar.telefono,
        email: clienteEditar.email,
        direccion: clienteEditar.direccion,
        deuda_actual: clienteEditar.deuda_actual,
      });
    } else {
      limpiarForm();
    }
  }, [clienteEditar, isOpen]);

  const validarForm = () => {
    const nuevosErrores = {};

    if (!formData.nombre.trim()) {
      nuevosErrores.nombre = 'El nombre es requerido';
    }
    if (!formData.telefono.trim()) {
      nuevosErrores.telefono = 'El teléfono es requerido';
    }
    if (!formData.email.trim()) {
      nuevosErrores.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nuevosErrores.email = 'Email inválido';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validarForm()) return;

    if (clienteEditar) {
      actualizarCliente(clienteEditar.id, formData);
    } else {
      agregarCliente(formData);
    }

    limpiarForm();
    onClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'deuda_actual' ? parseFloat(value) || 0 : value,
    }));

    // Limpiar error del campo
    if (errores[name]) {
      setErrores(prev => {
        const nuevos = { ...prev };
        delete nuevos[name];
        return nuevos;
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-900">
            {clienteEditar ? 'Editar Cliente' : 'Nuevo Cliente'}
          </h2>
          <button
            onClick={() => {
              limpiarForm();
              onClose();
            }}
            className="p-1 hover:bg-gray-100 rounded-lg text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre Completo
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Ej: Juan Pérez"
              className={`input-field ${errores.nombre ? 'border-red-500' : ''}`}
            />
            {errores.nombre && (
              <p className="text-xs text-red-600 mt-1">{errores.nombre}</p>
            )}
          </div>

          {/* Teléfono */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono
            </label>
            <input
              type="tel"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="Ej: +53 5555-1234"
              className={`input-field ${errores.telefono ? 'border-red-500' : ''}`}
            />
            {errores.telefono && (
              <p className="text-xs text-red-600 mt-1">{errores.telefono}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Ej: juan@example.com"
              className={`input-field ${errores.email ? 'border-red-500' : ''}`}
            />
            {errores.email && (
              <p className="text-xs text-red-600 mt-1">{errores.email}</p>
            )}
          </div>

          {/* Dirección */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dirección
            </label>
            <input
              type="text"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              placeholder="Ej: Calle 1, Apto 101"
              className="input-field"
            />
          </div>

          {/* Deuda Actual */}
          {clienteEditar && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deuda Actual ($)
              </label>
              <input
                type="number"
                name="deuda_actual"
                value={formData.deuda_actual}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="input-field"
              />
              {formData.deuda_actual > 0 && (
                <p className="text-xs text-red-600 mt-1">
                  Cliente debe ${formData.deuda_actual.toFixed(2)}
                </p>
              )}
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                limpiarForm();
                onClose();
              }}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
            >
              {clienteEditar ? 'Actualizar' : 'Crear'} Cliente
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClienteForm;

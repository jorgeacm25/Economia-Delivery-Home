- ✅ Diseño tipo almacén-delivery-home
- ✅ Paleta de colores: Verde (#16a34a) + Naranja (#f97316)
- ✅ Header con gradiente verde y borde naranja
- ✅ Sidebar verde oscuro con items naranjas activos
# ERP Delivery Home - Instrucciones de Copilot

## Progreso de Setup ✅

- [x] Crear instrucciones del proyecto
- [x] Obtener información de configuración
- [x] Scaffolding del proyecto Vite
- [x] Instalar dependencias
- [x] Configurar TailwindCSS
- [x] Configurar Zustand y estado global
- [x] Crear estructura de carpetas con módulos
- [x] Crear componentes base (Layout, Header, Sidebar)
- [x] Configurar React Router
- [x] Crear módulos iniciales
- [x] Compilar y verificar proyecto
- [x] Actualizar documentación

## 📋 Información del Proyecto

### Tipo y Stack
- **Framework**: React 19+ con Vite 8
- **Estilos**: TailwindCSS 3
- **Estado Global**: Zustand
- **Routing**: React Router 6
- **Iconos**: Lucide React
- **Build Tool**: Vite

### Estructa del Proyecto

```
src/
├── features/              # Módulos por feature
│   ├── dashboard/
│   ├── ventas/
│   ├── inventario/
│   ├── contabilidad/
│   ├── pagos/
│   └── clientes/
├── components/
│   ├── layout/           # Header, Sidebar, MainLayout
│   ├── common/           # Componentes compartidos
│   └── ui/               # Componentes base UI
├── stores/               # Zustand stores
├── hooks/                # Custom hooks
├── utils/                # Funciones utils
├── styles/               # CSS global
└── router/               # Configuración rutas
```

### Acceso Rápido

- **Dev Server**: `npm run dev` → http://localhost:5173
- **Build**: `npm run build`
- **Preview**: `npm run preview`
- **Lint**: `npm run lint`

### Características Implementadas

✅ Layout responsivo (Header + Sidebar + Main)
✅ Sidebar colapsable en mobile
✅ Dashboard con estadísticas
✅ 5 módulos principales (Ventas, Inventario, Contabilidad, Pagos, Clientes)
✅ Componentes UI reutilizables (Button, Input, Card, Badge)
✅ Estado global con Zustand (Auth + UI)
✅ Routing con React Router
✅ Temas de TailwindCSS
✅ Auto-login para demo

### Próximos Pasos

- [ ] Implementar autenticación real
- [ ] Conectar con backend API
- [ ] Agregar validación de formularios
- [ ] Implementar modo oscuro
- [ ] Sistema de notificaciones
- [ ] Generación de reportes
- [ ] Tests unitarios
- [ ] TypeScript (opcional)

### Convenciones de Código

- **Componentes**: JSX con named exports
- **Estilos**: TailwindCSS classes inline
- **Estado**: Zustand hooks
- **Folders**: PascalCase para components, camelCase para utils
- **Props**: Desestructuración inline

### Pautas de Desarrollo

1. Mantener estructura de features por módulo
2. Reutilizar componentes de UI
3. Centralizar estado en Zustand
4. Usar React Router para navegación
5. Documentar features complejas

### Comandos Útiles

```bash
# Desarrollo
npm run dev

# Compilación producción
npm run build

# Preview compilación
npm run preview

# Linter
npm run lint
```

---

**Última actualización**: Marzo 21, 2026
**Estado**: ✅ Proyecto listo para desarrollo

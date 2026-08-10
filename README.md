# Gestión Operativa

Aplicación web para registrar y supervisar checklists operativos de material y equipamiento en el cuartel. Permite a los operadores completar listas de verificación y a los administradores revisar registros, plantillas y asignaciones.

## Características

- Interfaz para completar checklists móviles con estados de revisión por ítem.
- Panel de administración para visualizar registros recientes.
- Backend local con autenticación por usuario y almacenamiento persistente en SQLite.
- Configuración lista para ejecutarse con Docker Compose.

## Estructura del proyecto

- frontend: aplicación React + Vite.
- backend: API Express con base de datos SQLite.
- docker-compose.yml: orquestación para levantar frontend y backend.

## Requisitos

- Node.js 18 o superior.
- npm.
- Docker y Docker Compose (opcional, para ejecución contenerizada).

## Instalación

### Opción 1: ejecución local

1. Instala las dependencias del frontend:
   ```bash
   npm install
   ```

2. Instala las dependencias del backend:
   ```bash
   cd backend
   npm install
   cd ..
   ```

3. Inicia el backend:
   ```bash
   cd backend
   npm start
   ```

4. En otra terminal, inicia el frontend:
   ```bash
   npm run dev
   ```

La aplicación quedará disponible en:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

### Opción 2: ejecución con Docker

```bash
docker compose up --build
```

Luego puedes abrir:
- Frontend: http://localhost:8080
- Backend: http://localhost:3000

## Acceso inicial

El backend crea automáticamente un usuario administrador por defecto:

- Usuario: admin
- Contraseña: <CONFIGURAR_PASSWORD>

Se recomienda cambiar esta contraseña en un entorno real.

## Scripts disponibles

### Frontend

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

### Backend

```bash
cd backend
npm start
```

## Notas importantes

- Los datos se almacenan localmente en la base de datos SQLite del backend.
- Los archivos de entorno y bases de datos están excluidos del repositorio por seguridad.
- Para un uso real, conviene proteger el backend y reemplazar las credenciales iniciales.


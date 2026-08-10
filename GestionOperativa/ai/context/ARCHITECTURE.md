# Arquitectura

## Arquitectura actual
### Frontend
- React + Vite.
- Punto de entrada real: src/main.jsx.
- El frontend actual es monolítico.
- En main.jsx se concentran componentes, estado, lógica de negocio, autenticación y llamadas API.
- No existe una separación formal de componentes/pages/services en la implementación actual.
- La modularización es una mejora futura y no debe asumirse como implementada.

### Backend
- Node.js + Express.
- Backend activo: backend/server.js.
- El backend actual concentra rutas, middleware, autenticación, lógica de negocio y acceso a SQLite en un mismo archivo.
- No existe una separación formal de controllers/services/routes independiente en la implementación actual.
- La modularización gradual es una mejora futura.

### Infraestructura
- Docker Compose.
- Nginx.
- SQLite persistido en backend/data.

## Arquitectura objetivo (propuesta futura)
- Separar frontend en módulos más pequeños de componentes y vistas.
- Separar backend en rutas, middlewares, servicios y acceso a datos.
- Reducir la duplicación de archivos alternativos.
- Mantener la implementación actual como base estable mientras se avanza de forma gradual.

## Observaciones de arquitectura
- La arquitectura actual funciona como MVP local.
- Hay duplicación de archivos alternativos y versiones de respaldo.
- La UI y la lógica de negocio están muy juntas en el frontend actual.
- La documentación debe distinguir siempre entre arquitectura actual y arquitectura objetivo.

## Principio de mantenimiento para esta fase
No reescribir la arquitectura completa. Priorizar limpieza, estabilización y documentación sin cambiar el comportamiento esencial.

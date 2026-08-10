# Arquitectura

## Frontend
- React + Vite.
- Punto de entrada real: src/main.jsx.
- El frontend actual es monolítico.
- En src/main.jsx se concentran componentes, estado, lógica de negocio, autenticación y llamadas API.
- La modularización es una mejora futura y no debe asumirse como implementada.
- La comunicación con el backend se realiza mediante fetch a las rutas /auth y /api.

## Backend
- Node.js + Express.
- Backend activo: backend/server.js.
- El backend actual concentra rutas, middleware, autenticación, lógica de negocio y acceso a SQLite en un mismo archivo.
- No existe una separación formal de controllers/services/routes independiente en la implementación actual.
- La modularización gradual es una mejora futura.

## Infraestructura
- Docker Compose.
- Nginx.
- SQLite en backend/data.

## Observación importante
- La arquitectura actual debe distinguirse de la arquitectura objetivo.
- La arquitectura objetivo es la modularización posterior; la actual sigue siendo una implementación funcional y monolítica.

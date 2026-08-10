# Integraciones y dependencias

## Frontend
- React
- Vite
- lucide-react
- Tailwind CSS

## Backend
- express
- cors
- better-sqlite3
- crypto

## Infraestructura
- Docker Compose
- Nginx
- SQLite

## Integración actual
- El frontend consume el backend mediante fetch.
- El backend expone endpoints REST protegidos por autenticación.
- La base de datos queda en backend/data/cuartel.db.

## Riesgos conocidos
- El proxy de Vite apunta a un puerto que no coincide con la configuración real del backend en esta etapa.
- La comunicación frontend/backend debe verificarse antes de cualquier cambio.

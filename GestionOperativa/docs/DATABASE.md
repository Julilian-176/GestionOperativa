# Base de datos

## Motor
- SQLite.

## Base real
- La base de datos actual existe en backend/data y contiene datos reales.
- La verificación del estado actual reportó registros en las tablas users, sessions, templates, submissions y assignments.

## Tablas principales verificadas
- users
- sessions
- templates
- submissions
- assignments

## Observaciones de implementación
- backend/server.js contiene lógica de creación de tablas.
- backend/server.js contiene una adaptación mediante ALTER TABLE para submissions.
- Por lo tanto, el esquema no debe describirse como completamente inmutable.
- Cualquier modificación futura del esquema debe realizarse mediante una migración controlada y compatible con los datos existentes.

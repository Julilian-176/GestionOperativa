# Reglas de base de datos

## Principios
- La base de datos actual es SQLite.
- La base contiene datos existentes.
- Las tablas principales verificadas son users, sessions, templates, submissions y assignments.
- El backend actual crea tablas si no existen y también ejecuta una adaptación para submissions mediante ALTER TABLE.
- El esquema no debe describirse como completamente inmutable.

## Reglas operativas
- No ejecutar ALTER TABLE, DROP TABLE ni migraciones sin plan previo.
- No cambiar nombres de columnas ni tipos sin justificarlo.
- No asumir que los datos existentes ya están limpios o normalizados.
- Mantener la persistencia en SQLite como prioridad durante la fase actual.
- Cualquier modificación futura del esquema debe hacerse mediante una migración controlada y compatible con los datos existentes.

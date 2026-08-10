# Estado actual

## Frontend
- Implementación activa en src/main.jsx.
- La UI funciona y está conectada al backend real.
- El frontend actual es monolítico y concentra lógica de negocio y estado en main.jsx.

## Backend
- Backend funcional con Express y SQLite.
- Autenticación, sesiones, roles y persistencia están implementadas en backend/server.js.
- El backend actual es monolítico y concentra rutas, middleware y acceso a datos en un solo archivo.

## Seguridad
- Riesgo de seguridad: alto, pero la implementación verificada de las fases 1A–1E mantiene el comportamiento funcional y responde con JSON seguro en los errores.
- El bootstrap ya no crea un administrador por defecto si no se habilita explícitamente con variables de entorno.
- CORS quedó restringido al allowlist local y no permite orígenes arbitrarios.
- El rate limiting de login y rutas sensibles responde 429 en el sexto intento inválido.
- Los errores 401/403/404/409/429/500 se entregan en formato seguro con el campo error.
- La interfaz de login no expone credenciales administrativas por defecto en la versión activa.

## Arquitectura
- El proyecto tiene una implementación funcional real, pero aún requiere estabilización, seguridad, limpieza y documentación más precisa.
- La modularización gradual es una mejora futura.
- Los archivos duplicados deben revisarse con cuidado antes de cualquier eliminación.

## Estado general
- El proyecto no debe describirse como terminado.
- La prioridad actual es estabilizar y documentar el estado real, no reescribirlo.
- Fase 1: seguridad y estabilización completada con observaciones pendientes.
- Observaciones futuras: validación de la cuenta admin existente, manejo de sesión/Logout con revocación SQLite, recuperación de contraseña y evolución del almacenamiento de sesión actual.

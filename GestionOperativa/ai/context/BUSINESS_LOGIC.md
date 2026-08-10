# LÃ³gica de negocio

## Flujos principales
### Login y autenticaciÃ³n
- El usuario ingresa usuario y contraseÃ±a.
- El backend valida credenciales mediante hash y salt almacenados en SQLite.
- Se crea una sesiÃ³n en SQLite y se devuelve un token Bearer.

### GestiÃ³n de usuarios
- El backend permite crear usuarios desde la ruta /api/users, restringida a admin.
- Los roles verificados son operator, supervisor y admin.

### Plantillas
- Las plantillas almacenan categorÃ­as e Ã­tems.
- Se consultan y guardan desde el backend.
- El backend puede crear una plantilla por defecto si no existe ninguna.

### Asignaciones
- Los administradores y supervisores pueden asignar checklists a operadores.
- Las asignaciones se almacenan en SQLite.
- Un operador solo puede completar checklists que le hayan sido asignados.

### Submissions
- Los operadores, supervisores y administradores pueden registrar submissions.
- Se guardan resultados, observaciones, firma textual y fecha.
- El backend valida que cada resultado tenga estado SI o NO.

### Historial
- Cada operador puede ver sus registros.
- Los administradores y supervisores pueden revisar el historial global.

## Permisos reales observados
- operator: puede iniciar sesiÃ³n, consultar sus asignaciones, registrar submissions y ver sus propios registros.
- supervisor: puede asignar checklists, gestionar plantillas, ver operadores y registrar submissions.
- admin: puede gestionar usuarios, plantillas, asignaciones y revisar el historial general.

## Riesgo de negocio y seguridad
- Existe un usuario admin creado por defecto con contraseÃ±a [CREDENCIAL_LEGACY_NO_DOCUMENTADA].
- La interfaz de login expone estas credenciales en la pantalla actual.
- Este punto debe considerarse un riesgo de seguridad real y prioritario.

## Notas importantes
- La lÃ³gica actual es vÃ¡lida para un MVP local.
- No se deben agregar nuevas funciones en esta fase.
- Las mejoras futuras deberÃ­an centrarse en modularizar los flujos existentes y fortalecer seguridad.


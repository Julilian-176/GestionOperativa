# API

## Nota de alcance
La API documentada aquí corresponde al backend real implementado en backend/server.js. La documentación se limita a lo que puede verificarse directamente en el código actual.

## Convenciones generales
- La API usa JSON.
- La autenticación se realiza mediante Bearer token.
- Los errores se devuelven como JSON con un campo error.
- Los códigos de estado HTTP son la referencia principal para el contrato actual.

## Endpoints verificados

### POST /auth/login
- Propósito: autenticar un usuario y devolver un token de sesión.
- Autenticación: no requiere token.
- Roles permitidos: [NO VERIFICADO] para el endpoint; la lógica valida usuario y contraseña.
- Parámetros: body JSON con username y password.
- Body: { "username": string, "password": string }
- Campos obligatorios: username, password.
- Validaciones: requiere username y password no vacíos.
- Respuestas:
  - 200: devuelve { token, user }
  - 400: si faltan username o password.
  - 401: si las credenciales son inválidas.
- Errores: credenciales inválidas.

### GET /auth/me
- Propósito: devolver el usuario autenticado a partir del token.
- Autenticación: sí, Bearer token.
- Roles permitidos: cualquier usuario autenticado.
- Parámetros: ninguno.
- Body: ninguno.
- Campos obligatorios: [NO VERIFICADO]
- Validaciones: el token debe ser válido y no expirado.
- Respuestas:
  - 200: devuelve { user }
  - 401: si falta el token o es inválido.

### GET /api/users
- Propósito: listar usuarios.
- Autenticación: sí, Bearer token.
- Roles permitidos: admin.
- Parámetros: ninguno.
- Body: ninguno.
- Campos obligatorios: [NO VERIFICADO]
- Validaciones: solo admin puede acceder.
- Respuestas:
  - 200: devuelve un array de usuarios.
  - 403: acceso denegado.

### GET /api/operators
- Propósito: listar operadores y usuarios con nombre y rol.
- Autenticación: sí, Bearer token.
- Roles permitidos: admin, supervisor.
- Parámetros: ninguno.
- Body: ninguno.
- Respuestas:
  - 200: devuelve un array de usuarios.
  - 403: acceso denegado.

### GET /api/assignments
- Propósito: listar asignaciones.
- Autenticación: sí, Bearer token.
- Roles permitidos: cualquier usuario autenticado.
- Parámetros: ninguno.
- Body: ninguno.
- Validaciones: si el usuario es operator, solo ve sus asignaciones; si no, ve todas.
- Respuestas:
  - 200: devuelve un array de asignaciones.

### POST /api/assignments
- Propósito: asignar un checklist a un operador.
- Autenticación: sí, Bearer token.
- Roles permitidos: admin, supervisor.
- Parámetros: ninguno.
- Body: { "templateId": string, "operatorId": number }
- Campos obligatorios: templateId, operatorId.
- Validaciones:
  - templateId y operatorId son obligatorios.
  - el operador debe existir.
  - la plantilla debe existir.
  - no se permite asignar un checklist ya activo para ese operador y plantilla.
- Respuestas:
  - 201: mensaje de éxito.
  - 400: datos incompletos o usuario/plantilla inválidos.
  - 409: conflicto si ya existe una asignación activa.
  - 403: acceso denegado.

### DELETE /api/assignments/:id
- Propósito: desasignar una plantilla a un operador.
- Autenticación: sí, Bearer token.
- Roles permitidos: admin, supervisor.
- Parámetros: id de la asignación en la ruta.
- Body: ninguno.
- Validaciones: la asignación debe existir.
- Respuestas:
  - 200: mensaje de éxito.
  - 404: asignación no encontrada.
  - 403: acceso denegado.

### POST /api/users
- Propósito: crear un usuario nuevo.
- Autenticación: sí, Bearer token.
- Roles permitidos: admin.
- Body: { "username": string, "name": string, "password": string, "role": string }
- Campos obligatorios: username, password, role.
- Validaciones:
  - username, password y role son obligatorios.
  - el nombre de usuario debe ser único.
- Respuestas:
  - 201: usuario creado correctamente.
  - 400: datos incompletos o usuario ya existente.
  - 403: acceso denegado.

### GET /api/templates
- Propósito: listar plantillas.
- Autenticación: sí, Bearer token.
- Roles permitidos: cualquier usuario autenticado.
- Parámetros: ninguno.
- Body: ninguno.
- Validaciones: si no hay plantillas, el backend crea una plantilla por defecto y la devuelve.
- Respuestas:
  - 200: devuelve un array de plantillas.

### POST /api/templates
- Propósito: crear o actualizar una plantilla.
- Autenticación: sí, Bearer token.
- Roles permitidos: admin, supervisor.
- Body: { "id": string, "name": string, "categories": array }
- Campos obligatorios: name, categories.
- Validaciones:
  - name es obligatorio.
  - categories debe ser un array.
- Respuestas:
  - 201: plantilla guardada correctamente.
  - 400: si faltan datos obligatorios.
  - 403: acceso denegado.

### DELETE /api/templates/:id
- Propósito: eliminar una plantilla.
- Autenticación: sí, Bearer token.
- Roles permitidos: admin.
- Parámetros: id de la plantilla en la ruta.
- Body: ninguno.
- Validaciones: [NO VERIFICADO] para existencia previa; el código elimina directamente por id.
- Respuestas:
  - 200: mensaje de éxito.
  - 403: acceso denegado.

### GET /api/submissions
- Propósito: listar submissions guardadas.
- Autenticación: sí, Bearer token.
- Roles permitidos: cualquier usuario autenticado.
- Parámetros: ninguno.
- Body: ninguno.
- Validaciones:
  - si el usuario es operator, solo ve sus submissions.
  - si el usuario es supervisor o admin, ve todas.
- Respuestas:
  - 200: devuelve un array de submissions.

### POST /api/submissions
- Propósito: guardar un control completado.
- Autenticación: sí, Bearer token.
- Roles permitidos: operator, supervisor, admin.
- Body: {
    "templateId": string,
    "templateName": string,
    "operatorName": string,
    "results": array,
    "date": string,
    "signature": string
  }
- Campos obligatorios:
  - templateId
  - templateName
  - operatorName
  - results
  - date
  - signature
- Validaciones reales verificadas:
  - templateId, templateName, operatorName, date, signature y results son obligatorios.
  - results debe ser un array.
  - cada elemento de results debe tener un estado de SI o NO.
  - si el usuario tiene rol operator, debe existir una asignación previa para el templateId.
- Parámetros: ninguno.
- Respuestas:
  - 201: devuelve un mensaje de éxito, el submission guardado y la asignación actualizada si corresponde.
  - 400: si faltan datos obligatorios o si algún resultado tiene un estado distinto de SI/NO.
  - 403: si el usuario operator no tiene el checklist asignado.
- Errores:
  - "templateId, templateName, operatorName, date, signature y results son obligatorios"
  - "Todos los ítems deben estar completos con SI o NO"
  - "Checklist no asignado"

### GET /api/health
- Propósito: comprobar que el backend responde.
- Autenticación: no requiere token.
- Roles permitidos: [NO VERIFICADO]
- Parámetros: ninguno.
- Body: ninguno.
- Respuestas:
  - 200: devuelve { status: 'ok' }

## Roles documentados desde el código real
- operator: puede autenticarse, ver sus asignaciones, registrar submissions y ver sus propios registros.
- supervisor: puede asignar checklists, gestionar plantillas, ver operadores y registrar submissions.
- admin: puede gestionar usuarios, plantillas, asignaciones y revisar el historial general.

## Observaciones
- La API actual es la referencia principal para el comportamiento real del sistema.
- No se introducirán cambios de contrato durante esta fase inicial.
- Cualquier mejora futura de API debe documentarse con su contrato y validaciones reales.

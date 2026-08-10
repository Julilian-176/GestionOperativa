# AI_CONTEXT

## PropÃ³sito
Este documento es la fuente principal de contexto para futuras sesiones de IA que trabajen en GestiÃ³n Operativa.

## Fuente de verdad
La fuente de verdad para esta fase es:
1. El cÃ³digo real del proyecto.
2. La configuraciÃ³n real del proyecto.
3. La base de datos real.
4. La documentaciÃ³n del proyecto.

La documentaciÃ³n no puede contradecir al cÃ³digo. Si aparece una contradicciÃ³n, la sesiÃ³n debe detenerse, informar del problema y no asumir una implementaciÃ³n inexistente.

## Regla fundamental para futuras IAs
No asumir que una estructura documentada como objetivo ya existe en el cÃ³digo.

Siempre distinguir entre:
- Arquitectura actual: lo que el proyecto ejecuta realmente hoy.
- Arquitectura objetivo: lo que se propone como mejora futura.

## Resumen ejecutivo
GestiÃ³n Operativa es una aplicaciÃ³n web local orientada a la gestiÃ³n operativa de materiales y equipamiento en un cuartel. Permite:
- completar checklists operativos
- asignar plantillas a operadores
- gestionar usuarios y roles
- guardar submissions histÃ³ricas
- revisar registros y exportar reportes bÃ¡sicos en PDF

## Estado verificado del proyecto
- El frontend activo es src/main.jsx y es el punto de entrada real del navegador.
- El backend activo es backend/server.js y es el servicio que procesa las rutas reales.
- El frontend actual es monolÃ­tico: concentra componentes, estado, lÃ³gica de negocio, autenticaciÃ³n y llamadas API dentro de main.jsx.
- El backend actual tambiÃ©n es monolÃ­tico: concentra rutas, middleware, autenticaciÃ³n, lÃ³gica de negocio y acceso a SQLite dentro de server.js.
- La modularizaciÃ³n es una mejora futura y no debe asumirse como ya implementada.
- Existe una base de datos SQLite real con datos existentes.
- La verificaciÃ³n realizada sobre la base actual reportÃ³: users = 4, sessions = 2, templates = 4, submissions = 14, assignments = 3.
- VerificaciÃ³n final de seguridad y estabilidad ejecutada tras las fases 1Aâ€“1E: build del frontend correcto, backend arrancÃ³ en http://localhost:3000, /api/health respondiÃ³ 200, autenticaciÃ³n por rol respondiÃ³ correctamente, CORS permitiÃ³ el origen local y bloqueÃ³ un origen externo, rate limiting alcanzÃ³ 429 en el sexto intento invÃ¡lido, y los errores devolvieron JSON seguro con el campo error.

## Arquitectura actual
### Frontend
- React + Vite.
- Punto de entrada real: src/main.jsx.
- El frontend actual es monolÃ­tico.
- Existe una concentraciÃ³n importante de componentes, estado, lÃ³gica de negocio, autenticaciÃ³n y llamadas API dentro de main.jsx.
- La modularizaciÃ³n no estÃ¡ implementada en la estructura actual.
- El archivo src/App.jsx es un prototipo anterior basado en LocalStorage y no debe tratarse como la implementaciÃ³n principal.

### Backend
- Node.js + Express.
- Backend activo: backend/server.js.
- El backend actual concentra rutas, middleware, autenticaciÃ³n, lÃ³gica de negocio y acceso a SQLite en un mismo archivo.
- No existe una separaciÃ³n formal de controllers/services/routes independiente en la implementaciÃ³n actual.
- La modularizaciÃ³n gradual es una mejora futura.

### Infraestructura
- Docker Compose.
- Nginx para servir frontend y proxy a backend.
- SQLite persistido en backend/data.

## Estructura relevante del proyecto
- src/main.jsx: frontend activo y punto de entrada real.
- src/App.jsx: prototipo anterior, no usar como referencia principal.
- src/main.new.jsx: archivo alternativo duplicado, no estÃ¡ activo ni es el punto de entrada real.
- backend/server.js: backend activo.
- backend/server.new.js: alternativa duplicada, no estÃ¡ activa en el flujo real.
- backend/data: almacenamiento SQLite local con datos existentes.
- docker-compose.yml: orquestaciÃ³n de contenedores.
- nginx.conf: configuraciÃ³n de proxy para el frontend/backend.
- vite.config.js: configuraciÃ³n real de Vite para el entorno actual.
- vite.config.new.js: archivo alternativo, requiere comparaciÃ³n antes de cualquier decisiÃ³n de reemplazo.
- package.new.json: archivo alternativo, requiere comparaciÃ³n antes de cualquier decisiÃ³n de reemplazo.

## Riesgos documentados como reales
- Riesgo de seguridad: alto.
- Existe un usuario admin creado por defecto.
- La contraseÃ±a por defecto es [CREDENCIAL_LEGACY_NO_DOCUMENTADA].
- La interfaz de login muestra esas credenciales.
- Este problema debe registrarse como un riesgo real y prioritario, sin corregirlo en esta etapa.

## Puntos de entrada recomendados
Antes de modificar cÃ³digo, leer en este orden:
1. AI_CONTEXT.md
2. ai/context/PROJECT.md
3. ai/context/ARCHITECTURE.md
4. ai/context/BUSINESS_LOGIC.md
5. ai/context/INTEGRATIONS.md
6. backend/server.js
7. src/main.jsx
8. docker-compose.yml
9. README.md

## Reglas maestras para futuras sesiones
1. No modificar la arquitectura sin justificar el cambio.
2. No eliminar funcionalidades sin autorizaciÃ³n explÃ­cita.
3. No inventar nuevas funcionalidades durante la fase de estabilizaciÃ³n.
4. No asumir que una estructura modular ya existe cuando en el cÃ³digo real sigue siendo monolÃ­tica.
5. No duplicar lÃ³gica entre frontend y backend.
6. No agregar dependencias innecesarias.
7. No modificar la base de datos sin migraciÃ³n y sin documentar el impacto.
8. No almacenar informaciÃ³n crÃ­tica solo en LocalStorage si debe persistir en el sistema.
9. No introducir secretos ni credenciales en el cÃ³digo.
10. Si aparece una contradicciÃ³n entre documentaciÃ³n y cÃ³digo, detenerse, informar y no asumir.
11. Ejecutar verificaciÃ³n luego de cualquier cambio.

## Estado actual y riesgos conocidos
- Hay duplicaciÃ³n de archivos alternativos.
- Existe un usuario administrativo por defecto en desarrollo.
- Hay diferencias entre archivos antiguos y la implementaciÃ³n real.
- La UI necesita mejoras futuras de UX, pero no forman parte de la fase actual.
- El esquema SQLite no debe describirse como completamente inmutable, porque el backend ya contiene una adaptaciÃ³n mediante ALTER TABLE para submissions.
- Fase 1 cerrada con observaciones pendientes: la cuenta admin existente no quedÃ³ validada en la Ãºltima prueba, LocalStorage sigue siendo el mecanismo actual, logout no revoca la sesiÃ³n SQLite y no existe recuperaciÃ³n de contraseÃ±a.
- La siguiente fase debe prepararse con inspecciÃ³n documental y configuraciÃ³n, sin modificar cÃ³digo ni afectar la seguridad ya implementada.

## Objetivo de la fase actual
Priorizar:
- estabilizaciÃ³n
- seguridad
- limpieza
- documentaciÃ³n precisa
- eliminaciÃ³n controlada de duplicados
- modularizaciÃ³n gradual
- correcta comunicaciÃ³n frontend/backend

## Notas importantes
- No modificar el esquema de SQLite en esta fase.
- No eliminar archivos todavÃ­a.
- No instalar dependencias nuevas.
- No introducir cambios visuales significativos.
- Mantener compatibilidad con Docker y SQLite.


# Reglas de seguridad

## Riesgo de seguridad: alto
- Existe un usuario admin creado por defecto.
- La contraseÃ±a por defecto es [CREDENCIAL_LEGACY_NO_DOCUMENTADA].
- La interfaz de login muestra esas credenciales en la pantalla actual.
- Este problema debe documentarse como un riesgo real y prioritario.

## Requisitos
- No introducir secretos ni credenciales en el cÃ³digo fuente.
- No dejar credenciales por defecto sin una estrategia segura futura.
- No exponer informaciÃ³n sensible en la interfaz.
- Mantener autenticaciÃ³n y roles del backend como referencia principal.

## Prioridades de seguridad para esta etapa
- Registrar y revisar el uso de cuentas administrativas por defecto.
- No publicar credenciales reales en documentaciÃ³n ni en ejemplos.
- Mantener el manejo de sesiones y tokens controlado.
- Evitar cambios que amplÃ­en el ataque de superficie del sistema.
- Respetar el principio de mÃ­nimo privilegio.
- No corregir el problema en esta etapa; documentarlo y priorizarlo para una fase posterior.


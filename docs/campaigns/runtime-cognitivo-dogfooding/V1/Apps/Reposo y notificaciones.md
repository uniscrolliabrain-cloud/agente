# Apps · Reposo y notificaciones

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Reloj, cabecera de empresa fija y notificaciones demo con navegación.
Fuente: apps/web/src/workspaces/apps-launcher/ (RestScreen.tsx; launcher-catalog.ts). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Interfaz · Fundador de AgntiaPro / Tres decisiones esperan tu criterio. El resto del día está en marcha. / El cierre de caja está al 80 % / Comité de operaciones a las 09:30.

## Qué proponemos que diga al inicio
AgntiaPro · sesión actual. WhatsApp: salida pendiente. Próximo trabajo propuesto: lectura Gmail y Drive. Notificaciones solo de eventos o decisiones registradas; sin horas ni contadores ficticios.

## Runtime futuro
Resolver tenant y sesión, feed autorizado y reloj local; diferenciar bloqueo visual de autenticación.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.

# Centro de mando · Actividad y cambios recientes

Estado: preparación documental; propuesta pendiente de validación.

## Qué hace actualmente
Hasta seis tareas de estados queued/scheduled/paused/cancelled ordenadas por updatedAt; se oculta si vacío.
Fuente: apps/web/src/workspaces/command-center-editorial/ (EditorialFeed.tsx; CommandCenterEditorial.tsx; referencias components/ y api/ relativas a apps/web/src).

## Qué dice ahora
Lo que te has perdido / N registros · orden por última actualización.

## Qué proponemos que diga al inicio
Cuando se hayan importado evidencias: WhatsApp recibió un mensaje de prueba; Google OAuth/API probado; salida WhatsApp pendiente. No presentarlos como cambios desde última visita sin fecha y evento. Si no existen novedades registradas, ocultar.

## Runtime futuro
Feed de cambios significativos con evento, fecha, entidad y origen; distinguir antecedente importado de evento nuevo; cursor por usuario si se implementa.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. No afirmar ejecución por texto.

## Aceptación
Conservar finalidad, navegación, permisos y accesibilidad; estados y evidencia verificables; no introducir datos demo en tenant real. Wiring y pruebas pendientes.

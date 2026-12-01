# Comunicaciones · Audio y transcripción

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Vista de transcripción ficticia y reproducción visual sin audio.
Fuente: apps/web/src/workspaces/comunicaciones/ (telefono/TelefonoWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Audio no disponible · Solo transcripción sintética / Transcripción / Vista previa de audio.

## Qué proponemos que diga al inicio
Sin grabaciones disponibles. Cuando exista una llamada autorizada, mostrar transcripción, fuente, fecha y acceso al audio si existe.

## Runtime futuro
Vincular grabación y transcripción al ID de llamada, procedencia, permisos y política de tratamiento; no generar diálogo como si fuera grabado.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.

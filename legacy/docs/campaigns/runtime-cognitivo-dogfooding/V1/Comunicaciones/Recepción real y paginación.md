# Comunicaciones · Recepción real y paginación

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Consulta bandeja real, agrupa proveedor/remitente, ordena por receivedAt, carga anteriores y actualiza conexión; no escribe ni marca leído.
Fuente: apps/web/src/workspaces/comunicaciones/ (RealWhatsAppInbox.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
BANDEJA REAL / Conversaciones / Consultando mensajes… / Cargar anteriores / Todavía no hay mensajes reales recibidos.

## 3. Qué mostrará al iniciar AgntiaPro

**Bandeja de entrada**

WhatsApp · cuenta de prueba.

Última situación conocida: recepción comprobada.

Actualizar mensajes · Buscar conversación · Cargar anteriores.

Contenido de la bandeja: pendiente de incorporar a la fotografía.

## 4. Cómo evolucionará

Se mostrará el historial conforme se reciban mensajes. La selección y búsqueda permitirán continuar el trabajo sin perder contexto.

---

Referencia técnica anterior (fuera de la fase estática):


Conservar piloto read-only y paginación deduplicada; distinguir cuenta provisionada, salud de conexión y evidencia de recepción.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.

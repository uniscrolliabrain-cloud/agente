# Comunicaciones · Bandeja

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Bandeja simulada o piloto real read-only, filtros y búsqueda.

Fuente inspeccionada: apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx + RealWhatsAppInbox.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Elena Martín / Taller Bruma; Clara Ruiz / Estudio Caliza; WhatsApp real · solo lectura.

## 3. Qué proponemos que diga al inicio
WhatsApp Business · número de prueba · mensajes reales recibidos. Gmail/Slack: mostrar disponibilidad comprobada, no conversaciones ficticias.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Ingesta y paginación tenant-scoped; agrupar por proveedor/remitente, no fingir thread ID.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.

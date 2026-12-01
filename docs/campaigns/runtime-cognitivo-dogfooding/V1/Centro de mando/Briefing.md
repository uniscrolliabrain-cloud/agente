# Centro de mando · Briefing

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Resume /api/company mediante contadores, no LLM.

Fuente inspeccionada: apps/web/src/workspaces/command-center-editorial/components/EditorialBriefing.tsx + components/command-center/BriefingCard.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Briefing de LAIA. «Todavía no hay actividad registrada en ...» o N tareas en marcha, N esperando autorización, N fallidas, N cerradas y número de agentes/personas.

## 3. Qué proponemos que diga al inicio
Hoy: dejar Gmail listo para leer desde AgntiaPro y recuperar los primeros documentos de Drive. WhatsApp ya recibe; la salida sigue pendiente del circuito de autorización. Antes de abrir captación, cerrar la oferta de auditoría y preparar los criterios de búsqueda. [Abrir trabajo de hoy]

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Briefing generado sobre tareas elegibles, estado de conexiones, dependencias y decisiones; LLM redacta con referencias a entidades, no calcula estados.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.

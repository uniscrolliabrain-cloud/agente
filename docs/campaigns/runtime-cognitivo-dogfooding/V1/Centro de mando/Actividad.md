# Centro de mando · Actividad

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Muestra queued, scheduled, paused, cancelled recientes.

Fuente inspeccionada: apps/web/src/workspaces/command-center-editorial/components/EditorialFeed.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Lo que te has perdido.

## 3. Qué proponemos que diga al inicio
WhatsApp: recepción de prueba verificada. Google: APIs probadas; falta recorrido empresarial en la interfaz. Mostrar fecha y evidencia si están disponibles.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Feed de cambios significativos desde eventos; agrupar por entidad y última visita.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.

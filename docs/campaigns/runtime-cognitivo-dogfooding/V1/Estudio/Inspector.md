# Estudio · Inspector

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Inspector y edición local Game Master/Observar.

Fuente inspeccionada: apps/web/src/workspaces/business-command-studio/BusinessCommandStudio.tsx (Inspector importado). Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Modo Game Master / Modo Observar; Nueva actividad.

## 3. Qué proponemos que diga al inicio
Consultar entidad seleccionada: objetivo, dependencias, trabajo pendiente, evidencia. Edición solo autorizada.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Comandos reales por kernel/runtime; simulación aislada, no mutación por modo visual.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.

# Centro de mando · Equipo

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Muestra miembros y agentes activos/en pausa.

Fuente inspeccionada: apps/web/src/workspaces/command-center-editorial/components/EditorialPanels.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Sin personas todavía / Sin agentes todavía / Activo / En pausa.

## 3. Qué proponemos que diga al inicio
Dirección, venta y gestión · un titular. LAIA, Marcos, Pedro, Antonio y Juan · perfiles previstos, asignaciones pendientes de confirmar.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Resolver miembros, roles, persona y asignación reales; no activar por aparecer en ficha.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.

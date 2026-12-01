# Analítica · Áreas y detalle

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Selector de áreas, métricas y explicación de cálculo.

Fuente inspeccionada: apps/web/src/workspaces/analytics-v1/AnalyticsWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Finanzas, Comercial, Marketing, Operaciones, Equipo, Dirección; Leads · 620; Oportunidades · 148.

## 3. Qué proponemos que diga al inicio
Comercial: leads cualificados, auditorías revisadas, respuestas, reuniones y cierres. Operaciones: éxito de recorridos, bloqueos y coste por ejecución. Finanzas: gasto real, cobros y margen.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Medir desde eventos y registros, fórmula versionada, drill-down a evidencias; excluir fixtures.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.

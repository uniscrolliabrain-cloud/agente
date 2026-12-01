# Analítica · Visión general

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
KPIs y gráficas fijas de escenario local.

Fuente inspeccionada: apps/web/src/workspaces/analytics-v1/AnalyticsWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
1–30 noviembre 2026 · escenario sintético fijo; Nov · 52.450 €; Automatizado · 78 %.

## 3. Qué proponemos que diga al inicio
Periodo: desde inicio de dogfooding. Ingresos/cobros: sin datos registrados. Coste de APIs: pendiente de medición. Captación: aún sin piloto medido.

Copy candidato para revisión del owner. No inventar resultados, métricas, fechas ni asignaciones. Si la condición no está verificada, mostrar pendiente.

## 4. Cómo funcionaría en runtime
Consultas agregadas con periodo, unidad, origen y cobertura; cero distinto de desconocido.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.

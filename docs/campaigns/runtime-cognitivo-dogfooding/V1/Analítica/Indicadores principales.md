# Analítica · Indicadores principales

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Cuatro KPIs fijos y detalle por clic.
Fuente: apps/web/src/workspaces/analytics-v1/ (AnalyticsWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Ingresos 52.450 € · +12,8 % / Rentabilidad 24,6 % / Automatización 78 % / Tareas completadas 1.842.

## Qué proponemos que diga al inicio
Ingresos, margen y tareas completadas: sin dato operativo hasta consultar fuentes. Automatización: no calculable sin ejecuciones clasificadas. Mostrar periodo real y cobertura.

## Runtime futuro
Métricas con fórmula, fuente, periodo, denominador y cobertura; sin deltas si no hay periodo comparable.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.

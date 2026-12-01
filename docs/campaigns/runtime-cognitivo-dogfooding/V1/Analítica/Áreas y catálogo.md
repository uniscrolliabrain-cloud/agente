# Analítica · Áreas y catálogo

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Ocho áreas con indicadores y valores demo/ausentes.
Fuente: apps/web/src/workspaces/analytics-v1/ (AnalyticsWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Finanzas / Comercial / Marketing / Clientes / Operaciones / Equipo / Agentes IA / Dirección; Sin dato demo validado.

## Qué proponemos que diga al inicio
Finanzas: costes, ingresos y cobros. Comercial: calidad y conversión. Marketing: producción y resultados. Operaciones: recorridos, bloqueos y coste. Equipo: carga real. IA: latencia, escalaciones y coste. Clientes y dirección: activar indicadores cuando haya cobertura.

## Runtime futuro
Mantener catálogo; mapear indicadores a fuentes reales, definir unidades y permisos; no rellenar todos por obligación.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.

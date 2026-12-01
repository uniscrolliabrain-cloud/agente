# Analítica · Ingresos y distribución operativa

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Tarjetas con etiquetas fijas de meses y reparto.
Fuente: apps/web/src/workspaces/analytics-v1/ (AnalyticsWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Jun · 24.000 € … Nov · 52.450 € / Automatizado 78 % · Con agentes 16 % · Manual 6 %.

## Qué proponemos que diga al inicio
Ingresos: serie desde facturación registrada; cobros en indicador separado. Distribución: trabajo humano, ejecución runtime y trabajo mixto, clasificación pendiente de acordar; sin porcentajes ficticios.

## Runtime futuro
Definir clasificación mutuamente excluyente sobre unidades comparables; no confundir personaje con ejecutor; distinguir falta de datos de cero.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.

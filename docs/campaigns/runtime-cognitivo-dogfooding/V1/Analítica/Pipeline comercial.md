# Analítica · Pipeline comercial

Estado: preparación documental; copy candidato no validado ni ejecutado.

## Qué hace actualmente
Embudo fijo y detalle.
Fuente: apps/web/src/workspaces/analytics-v1/ (AnalyticsWorkspace.tsx). Los ejemplos actuales proceden del código, no de una sesión real.

## Qué dice ahora
Leads 620 / Oportunidades 148 / Propuestas 48 / Cierres 21.

## Qué proponemos que diga al inicio
Piloto de captación: medir empresas examinadas, cualificadas, auditorías revisadas, contactos autorizados, respuestas, reuniones, propuestas y cierres. Sin valores hasta registrar el piloto.

## Runtime futuro
Cohortes con IDs deduplicados y eventos; conversiones por etapa/periodo, coste por lead y auditoría; denominador cero no calculable.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto; conservar estado único y separación tenant/demo.

## Aceptación
Verificar fuente, disponibilidad, permisos, estado y coherencia con otras vistas; sin fixtures como realidad. Wiring y pruebas pendientes de convergencia.

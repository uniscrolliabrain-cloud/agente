# Plan del próximo mes: cierre productivo

> v1 · 2026-12-08 · Estado: draft (lo decide el founder)
>
> Parte de la valoración externa del 2026-12-08 (madurez arquitectónica 9/10, madurez productiva integral 5,5/10) y de la campaña core-20. Sirve para que un agente sepa **por qué** hace lo que hace y **qué no debe empezar**.
>
> **Relación con [`/ROADMAP_ACTUAL_DEC8.md`](../../ROADMAP_ACTUAL_DEC8.md):** ese es el roadmap general del founder: dogfooding productivo V3, tres empresas IA-native y 30 macrorecorridos que mezclan negocio y producto. Este fichero es solo la **pista técnica** que lo sostiene. Si chocan, manda el roadmap general: la actividad real decide qué se desarrolla, se simplifica o se elimina.

## Principio

No abrir campañas de funcionalidades nuevas: **cerrar y certificar** lo que existe. El riesgo principal no es la falta de capacidad para construir, sino ampliar el perímetro del producto más deprisa de lo que se estabiliza.

## Objetivos por horizonte

| Horizonte | Objetivo | Qué significa terminado |
|---|---|---|
| 1–3 semanas | Las tres empresas del founder operativas para dogfooding | Chat con los 15 profesionales; tareas y SOPs prioritarios ejecutándose; documentos y primeras integraciones reales |
| 3–6 semanas | Primeros clientes de pago con despliegues aislados | Catálogo acotado, aprovisionamiento repetible, recuperación y soporte |
| 2–4 meses | SaaS multitenant compartido | Quitar `COGNITION_V2_SHARED_RLS_NOT_CERTIFIED` con RLS certificada en todas las fronteras |

## Macroturnos y su relación con core-20

| Macroturno | Objetivo | Aspectos core-20 |
|---|---|---|
| 01–02 | Reconciliar auditorías y patchsets con `main` actual | Integrador sobre 01–09 |
| 03–04 | Cerrar kernel, identidad y autoridad | 01, 02 (E/F/G pendientes), 13 |
| 05–06 | Certificar el aislamiento multitenant en Postgres real (RLS) | 02 + fronteras de 08, 09, 11 y 16 |
| 07–08 | Cerrar runtime, concurrencia y recuperación | 03, 04, 05 (residuales P0) |
| 09–10 | Certificar Cognition V2, memoria y RAG | 06, 07, 09, 10, 11 |
| 11–12 | Aprovisionamiento empresarial reproducible | 12, 13, 14 |
| 13–14 | Conectar interfaces con operaciones reales | 17 (y code-run UI) |
| 15–16 | Certificar proveedores y efectos externos | 16, 15 |
| 17–18 | Observabilidad, backups, restauración y carga | 19 (+ carga de 50 tenants en el release-gate) |
| 19–20 | Dogfooding integral y regresión transversal | 20 |

Cada macroturno abarca varios sprints, no una sola respuesta de un agente.

## Prioridad inmediata (en este orden)

1. **Certificar 06, 07 y 08.** Tienen patchsets sin validación ejecutable (ver `ESTADO.md`).
2. **Terminar el aspecto 09 (memorias)** con el método completo.
3. **Desplegar y medir `main`:** la latencia del Fast (`cognition_turn_timing`) y los runs del coder (`code_run_timing`) en los logs de Fly.
4. **Activar `code-run`** para la empresa `agntia` cuando el founder lo decida. Es la herramienta para que el propio agente de código avance este plan.

## Qué no hacer este mes

- Workspaces o megaapps nuevos, verticales nuevos o rediseños visuales grandes.
- Un segundo mecanismo para algo que ya existe (cola, store, bus, motor de prompts, memoria).
- Activar V2 completo (`COGNITION_V2_TENANTS`) o `MULTI_TENANT_SHARED` en producción antes de certificar RLS.

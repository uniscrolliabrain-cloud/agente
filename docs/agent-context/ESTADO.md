# Estado del repo para agentes

> v1 · 2026-12-08 · Estado: current
>
> Escrito sobre `main` @ `ffe920a7` y las ramas remotas a esa fecha. **Actualízalo cuando cambie lo que describe**: rama nueva, merge o activación en producción. La topología verificada está en [`../00-EMPIEZA-AQUI.md`](../00-EMPIEZA-AQUI.md), de fecha 2026-11-10; donde este fichero sea más reciente, manda este.

## `main` (lo que corre en producción)

- Tres empresas del founder instaladas desde sus carpetas, cada una con 5 profesionales digitales (15 en total): `clientes/agntia`, `clientes/agntia-iadev` y `clientes/agntia-sevende` (`f4df84f1`, PR #45 `618fb8f8`).
- Las personas gobernadas hablan en el chat web por Cognition V2 en modo **híbrido**. `COGNITION_V2_PERSONA_TENANTS` activa V2 solo para la persona elegida; sin persona, el chat sigue en V1 (`4dcaa5b5`, `3d2d1bf1`). El Fast usa un perfil de Gemini (`259092d7`).
- Web: selector de profesional por empresa activa, carril de acceso y estilo Agntia Code (`fb3dd268`…`ffe920a7`).
- Agntia Code: bridge, adjuntos compartidos (#44), historial de chat y bucles/sprints acotados.
- **Barrera explícita:** `COGNITION_V2_SHARED_RLS_NOT_CERTIFIED`. Con `MULTI_TENANT_SHARED=true`, V2 completo no arranca y las personas híbridas se desactivan. Producción no define `MULTI_TENANT_SHARED`, así que el aislamiento es de aplicación (`TenantScopedStore`) y no de RLS.
- CI verde en su cobertura. `scripts/release-check.ts` deja la carga de 50 tenants como no bloqueante y faltan E2E de equipos y aislamiento. Un CI verde no certifica el producto entero.

## Campaña core-20 (cierre del core; **ninguna rama fusionada**)

Auditoría de partida: rama `audit/product-completion-20` (`docs/audit-product-completion-20/NN.md`). Las auditorías 16, 18, 19 y 20 solo tienen el documento inicial.

Cada aspecto es una rama **encadenada sobre la anterior**. Nada se fusiona a `main` hasta cerrar los 20, y entonces habrá que reconciliar con `main` (ver modo Integrador).

| Aspecto | Rama | Estado |
|---|---|---|
| 01 Kernel y autoridad | `campaign/core-01-kernel-autoridad` | 10/10 patchsets, validado (Claude Code) |
| 02 Identidad y aislamiento | `campaign/core-02-identidad` | 4 PS validados; E/F/G pendientes |
| 03 Runtime durable | `campaign/core-03-runtime` | 4 PS validados |
| 04 Capacidades | `campaign/core-04-capacidades` | 4 PS validados |
| 05 SOPs y flujos | `campaign/core-05-sops` | 6 PS validados (suite 1511/0 fail) |
| 06 Cognición Slow | `campaign/core-06-cognicion` | 3 PS **sin validación ejecutable** |
| 07 Fast y LAIA | `campaign/core-07-fast` | 4 PS parciales **sin validación ejecutable** |
| 08 Bus y eventos | `campaign/core-08-eventos` | 3 PS parciales **sin validación ejecutable** |
| 09 Memorias | `campaign/core-09-memorias` | en curso |
| 10–20 | — | pendientes |

"Sin validación ejecutable" significa que el agente que lo hizo no pudo correr los tests. Antes de construir encima, un certificador tiene que ejecutarlos.

## Campaña code-run (agente de código gobernado; sobre core-05)

`docs/campaigns/code-run/README.md` en la rama `campaign/code-run-ui`. Cadena: `campaign/code-run` → `-decide` → `-fast` → `-ui`.

- **`code_run` / `code_await`:** capacidades gobernadas. El coder se lanza por CapabilityRunner con claim y recibo, y la espera reprograma la tarea sin ocupar el lease.
- **Aprobaciones:** las del coder pasan a `waiting_input` de la tarea y se contestan desde el chat.
- **Fast:** narra los trabajos de código con lo que consta en los registros, sin herramientas.
- **UI:** botón «Encargar al agente de código» y tarjetas con Sí/No.
- **Sin activar en producción.** Hace falta publicar el dominio con las dos capacidades, crear el rol coder y el SOP, y poner `CODE_RUN_ENABLED=1` y `CODE_WORK_DEFAULT_CHECKOUT`.

## Rama `code-pmv/fluidez` (sobre `main` actual, lista para revisar)

- **Watchdog del bridge:** `CODE_RUN_IDLE_MS` (5 min sin salida) y `CODE_RUN_MAX_MS` (30 min). Un corte se registra como fallo con su causa, no como cancelación. Cada run mide `spawnMs`, `firstOutputMs` y `totalMs`.
- **Arranque de OpenCode** sin comprobar actualizaciones.
- **Latencia del Fast:** la vigencia de la persona ya no se reverifica antes de cada token. Se comprueba el primer token y luego como mucho una vez por segundo: en el test, 120 tokens pasan de 128 comprobaciones a 7. Añade el log `cognition_turn_timing`.

## Conflictos previsibles al integrar

- `apps/server/src/engine/cognition/v2/runtime.ts` lo tocan core-07 (Fast), code-run-fast (sección de trabajos de código en el prompt) y `code-pmv/fluidez` (stream).
- `apps/server/src/app.ts` lo tocan core-02, code-run y PR #45.
- `apps/web/src/components/ChatPanel*` y `SidebarChat` los tocan code-run-ui y el selector de personas de `main`.

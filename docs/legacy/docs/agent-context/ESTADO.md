# Estado del repo para agentes

> v1 · 2026-12-08 · Estado: current
>
> Escrito sobre `main` tras integrar core-20 01–05 (`15521cdf`), la campaña code-run, `code-pmv/fluidez` y este contexto (2026-12-08). **Actualízalo cuando cambie lo que describe**: rama nueva, merge o activación en producción. La topología verificada está en [`../00-EMPIEZA-AQUI.md`](../00-EMPIEZA-AQUI.md), de fecha 2026-11-10; donde este fichero sea más reciente, manda este.

## `main` (lo que corre en producción)

- Tres empresas del founder instaladas desde sus carpetas, cada una con 5 profesionales digitales (15 en total): `clientes/agntia`, `clientes/agntia-iadev` y `clientes/agntia-sevende` (`f4df84f1`, PR #45 `618fb8f8`).
- Las personas gobernadas hablan en el chat web por Cognition V2 en modo **híbrido**. `COGNITION_V2_PERSONA_TENANTS` activa V2 solo para la persona elegida; sin persona, el chat sigue en V1 (`4dcaa5b5`, `3d2d1bf1`). El Fast usa un perfil de Gemini (`259092d7`).
- Web: selector de profesional por empresa activa, carril de acceso y estilo Agntia Code (`fb3dd268`…`ffe920a7`).
- Agntia Code: bridge, adjuntos compartidos (#44), historial de chat y bucles/sprints acotados.
- **Barrera explícita:** `COGNITION_V2_SHARED_RLS_NOT_CERTIFIED`. Con `MULTI_TENANT_SHARED=true`, V2 completo no arranca y las personas híbridas se desactivan. Producción no define `MULTI_TENANT_SHARED`, así que el aislamiento es de aplicación (`TenantScopedStore`) y no de RLS.
- CI verde en su cobertura. `scripts/release-check.ts` deja la carga de 50 tenants como no bloqueante y faltan E2E de equipos y aislamiento. Un CI verde no certifica el producto entero.

## Campaña core-20 (cierre del core)

Auditoría de partida: rama `audit/product-completion-20` (`docs/audit-product-completion-20/NN.md`). Las auditorías 16, 18, 19 y 20 solo tienen el documento inicial.

| Aspecto | Dónde | Estado |
|---|---|---|
| 01–05 Kernel, identidad, runtime, capacidades y SOPs | **en `main`** (`15521cdf`) | Validados con test en rojo y luego verde; los residuales están en cada informe `docs/campaigns/core-20/0N-*.md` |
| 06 Cognición Slow | `campaign/core-06-cognicion` | 3 PS **sin validación ejecutable** |
| 07 Fast y LAIA | `campaign/core-07-fast` | 4 PS parciales **sin validación ejecutable** |
| 08 Bus y eventos | `campaign/core-08-eventos` | 3 PS parciales **sin validación ejecutable** |
| 09 Memorias | `campaign/core-09-memorias` | en curso |
| 10–20 | — | pendientes |

Las ramas 06–09 están encadenadas sobre core-05, que ya está en `main`. Para integrarlas: certificar primero y luego rebasarlas sobre `main`.

## Agente de código gobernado (code-run) — **en `main`, apagado**

Detalle en `docs/campaigns/code-run/README.md`.

- **`code_run` / `code_await`:** capacidades gobernadas. El coder se lanza por CapabilityRunner con claim y recibo, y la espera reprograma la tarea sin ocupar el lease.
- **Aprobaciones:** las del coder pasan a `waiting_input` de la tarea y se contestan desde el chat.
- **Fast:** narra los trabajos de código con lo que consta en los registros, sin herramientas.
- **UI:** botón «Encargar al agente de código» y tarjetas con Sí/No. Solo aparece si el tenant tiene el SOP de código con su rol.
- **Para activarlo:**
  - publicar el dominio del tenant con las dos capacidades;
  - crear el rol coder y el SOP (`{{input.prompt}}`, `{{input.checkout}}`);
  - en producción, `CODE_RUN_ENABLED=1` y `CODE_WORK_DEFAULT_CHECKOUT`.

## Fluidez (`code-pmv/fluidez`) — **en `main`**

- **Watchdog del bridge:** `CODE_RUN_IDLE_MS` (5 min sin salida) y `CODE_RUN_MAX_MS` (30 min). Un corte se registra como fallo con su causa, no como cancelación. Cada run mide `spawnMs`, `firstOutputMs` y `totalMs`.
- **Arranque de OpenCode** sin comprobar actualizaciones.
- **Latencia del Fast:** la persona se verifica en el primer token y luego como mucho una vez por segundo, no en cada token. Log `cognition_turn_timing`.

## Conflictos previsibles al integrar 06–09

- `apps/server/src/engine/cognition/v2/runtime.ts`: core-07 (Fast) contra lo ya integrado en `main` (sección de trabajos de código en el prompt y verificación del stream).
- `apps/web/src/components/chat-ux-v2/*` y `SidebarChat`: el arreglo de errores del chat de core-07 (F34/F35) contra las tarjetas de code-run.

# Contexto transversal — léelo entero antes de tocar nada

> v1 · 2026-12-09 · Para todo agente (Codex, Claude, FreeBuff…) que trabaje un
> aspecto de `docs/plano/aspectos/`. Si un prompt de aspecto contradice este
> documento, manda este documento y avisas al founder.

## 1. Qué es AgntiaPro (no lo simplifiques)

Una **empresa que se programa hablando**. Lee
[00-PLANO-CONCEPTO-FINAL.md](00-PLANO-CONCEPTO-FINAL.md) §1–§4. Resumen:
definición de empresa → SOPs deterministas → capacidades deterministas (repos
hijos, skills de VM, APIs/conectores, integraciones) → empleados digitales
humanizados (texto, voz, vídeo, agenda) que comunican → bus y grafos
multicapa → la empresa aprende.

## 2. Principios que no se rompen

1. **Los LLM casi no hacen nada.** Fast comunica; Slow entiende y propone
   eligiendo entre SOPs y capacidades instaladas; un paso LLM solo existe si
   el SOP lo declara. **Nunca** añadas herramientas ejecutables a un LLM.
2. **Slow propone → Kernel autoriza → Runtime ejecuta → Fast comunica.**
   Observer supervisa. Ninguna superficie crea otro camino de autoridad.
3. **No crees sistemas paralelos** (regla 1 de `AGENTS.md`): reutiliza el
   store, el bus, el runner, los recibos y el PDP existentes.
4. **Nunca perder capacidades.** Antes de mover o borrar código, la capacidad
   que da debe tener test (aspecto A01) y pasar con la pieza que la sustituye.
5. **Multiempresa**: el tenant sale **solo** de la sesión/`ctx`
   (`currentTenantScope()`), nunca de parámetros, cuerpo ni etiquetas.

## 3. Estados del código y qué puedes borrar

| Estado | Qué es | Qué haces |
| --- | --- | --- |
| vivo | en uso | mejorar con cuidado |
| **dormido** | construido y probado, sin encender | **NO borrar**: es parte del concepto; se enciende |
| duplicado | otra iteración de lo mismo | el founder confirma cuál queda; migras y luego borras |
| muerto | sin uso ni sentido | borrar **solo** con confirmación del founder |

**Lista protegida (dormidos — prohibido borrar)**:
`apps/server/src/engine/cognition/v2/slow-observation.ts`,
`engine/cognition/v2/longitudinal/*`, `engine/cognition/v2/jev-*`,
`engine/cognition/v2/business-read.ts`, `engine/voice-v2/*`,
`engine/capabilities/child-bindings.ts`, `packages/domain/src/child-*.ts`,
`engine/execution/pattern-drafts.ts`, `engine/execution/pattern-publication.ts`,
`engine/security-v2/*`, `engine/reality/*`, `engine/observer/*`, el camino rápido de `engine/cognition/v2/runtime.ts` (`chat()`),
`apps/server/src/code/*`, `apps/computer/*`, `engine/learning/*`.

**Agntia Code usa piezas V1**: `code/cognition/*` depende de
`kernel/observers/meta.ts`, `kernel/graph/progress.ts`, `kernel/graph/thought.ts`,
`kernel/graph/attention.ts`, `kernel/cognition/card-store.ts` y
`engine/context/cognition-cards.ts`. No se retiran sin migrar antes el contexto
de Code a V2 (jardinería J03, PS0). La integración Code ↔ V2 de 2026-12-07/08
(`engine/cognition/v2/code-work.ts`, `code_run`) es la vigente.
**Fluidez de Code protegida** (trabajo del founder 2026-12-05..08, regla 7 de
`tests/arquitectura`): watchdog e inactividad de runs (`CODE_RUN_WATCHDOG_V1`),
tiempos de run, recibos de chat y continuación automática acotada en
`code/bridge.ts` y `code/chat-history.ts`; recuperación de borradores, envíos
reconciliados y menos sondeo en `apps/web/src/workspaces/code-v1/hooks/useCodeLive.ts`.
No se tocan sin medir que Code sigue sin colgarse.

## 4. Dónde está cada cosa (mapa mínimo)

| Pieza | Ruta |
| --- | --- |
| Composición del servidor | `apps/server/src/app.ts`, `index.ts`, `config.ts` |
| Store / store por empresa | `apps/server/src/db.ts`, `db-tenant.ts` (`tdb`) |
| Autorización | `engine/authz/pep.ts`, `pdp.ts`, `policies.ts`, `field-filter.ts`, `tenant-permissions.ts` |
| Aprobación de acciones (solo Google hoy) | `apps/server/src/actions.ts` |
| Runner gobernado de capacidades | `engine/execution/capability-runner.ts` |
| Registro de capacidades | `engine/capabilities/registry.ts`, `bootstrap.ts`, `domain-publication.ts` |
| SOPs | `packages/domain/src/sop.ts`, `engine/sop-executor.ts`, `execution/sop-fence.ts`, `engine/sop-triggers.ts` |
| Reacciones evento → acción | `engine/reactions/*` |
| Runtime de tareas | `engine/service.ts`, `engine/worker.ts` |
| Bus de eventos | `engine/events/*` (`schemas.ts`, `bus.ts`, `sinks/store.ts`) |
| Cognición V2 | `engine/cognition/v2/*` (`runtime.ts`, `slow.ts`, `memory.ts`, `context.ts`, `attention.ts`, `graph.ts`) |
| Cognición V1 (legado, a retirar) | `engine/conversation.ts`, `kernel/*` cognitivo, `engine/context/*`, `engine/memory.ts` |
| Chat: enrutado V1/V2 | `apps/server/src/agent.ts` |
| Personas | `engine/agents/personas/*`, `clientes/<empresa>/personas` |
| WhatsApp | `whatsapp-routes.ts`, `engine/whatsapp-outbound.ts` |
| Voz | `voice-routes.ts` (Vapi), `engine/voice-v2/*` (dormida) |
| Agntia Code | proxy en `app.ts` (`/api/code/*`), `apps/server/src/code/*`, `engine/execution/code-run.ts` |
| Observer | `engine/observer/*`, `routes/observer.ts` |
| Web: cliente y sesión | `apps/web/src/api/client.ts` (`apiFetch`), `lib/connected-spaces.ts` |
| Definición de empresas | `clientes/<empresa>/`, `scripts/bootstrap-agency.ts`, `scripts/lib/viva-*` |

Detalle por bloque: `docs/inventario/01..08`. Registro de fallos:
`docs/inventario/FALLOS.md`.

## 5. Trampas conocidas (cada una costó sesiones)

1. **Producción corre con flags**: lee `fly.toml` [env]. Chat normal de las 3
   empresas en **V1**; solo personas gobernadas en V2
   (`COGNITION_V2_PERSONA_TENANTS`). Capacidades/SOPs probablemente en modo
   **legacy** (`VIVA_DOMAIN_PUBLICATION_REQUIRED` y `TENANT_CAPABILITY_BUNDLES`
   no están en `fly.toml`). Lo que no está en `fly.toml` vive en secretos:
   no asumas su valor.
2. **PDP fail-closed**: sin regla `allow` explícita, todo se deniega.
   Existe `OWNER_SELF_READ_V1` (lectura propia de project/file/task/sop). No
   añadas allow generales.
3. **Usa `tdb`** (store por empresa) en rutas nuevas. `/api/threads` sigue en
   el store crudo (bug B-00-01).
4. **Modo gobernado de SOPs** solo admite 9 pasos (`sop-fence.ts`); el resto da
   `SOP_GOVERNED_ADAPTER_REQUIRED`.
5. **La QA de navegador intercepta la red**: un 200 en QA no prueba el
   servidor. Para lecturas nuevas, test con la app real y dos empresas
   (ejemplo: `tests/conexion/read-spaces-isolation.test.ts`).
6. **Tests**: suite completa ~6 min:
   `npx tsx --import ./tests/setup.ts --test --test-timeout=30000 --test-force-exit "tests/**/*.test.ts"`.
   En clones parciales fallan 8 tests conocidos (C10 reconciliación, FRACTAL,
   inventario canónico): no son tuyos. En CI pasan.
7. Typecheck: `npx tsc --noEmit -p .` y `(cd apps/web && npx tsc --noEmit -p tsconfig.json)`.
   QA web: build con `VITE_CANONICAL_SYNTHETIC=true VITE_PUBLIC_DEMO=false`,
   `vite preview`, `node apps/ui-lab/scripts/qa-canonical-web.mjs <url>`
   (Chromium: `QA_CHROMIUM_EXECUTABLE`).
8. Texto mal codificado (`Ã¢â‚¬`) en ~30 ficheros: no lo copies; existe
   `scripts/fix-mojibake.mjs`.
9. **Latencia de Fast protegida.** El founder trabajó mucho para que Fast V2 responda sin latencia (vídeo con avatar Anam en tiempo real, todo en Europa: servidor en `fra`). En `engine/cognition/v2/runtime.ts`: `FAST_TURN_TIMING_V1` (mide admisión, contexto, envío, primer token, total) y `FAST_STREAM_PERSONA_RECHECK_V1` (revalidación como mucho cada 1 s, no por token). **No añadas trabajo síncrono antes del primer token**; cualquier cambio en `chat()` debe mostrar en su informe las cifras de `cognition_turn_timing` antes y después. Encolar a Slow (A02) va **después** del recibo, fuera del camino caliente.
10. Un test del servidor no puede importar ficheros de `apps/web` con imports
   sin extensión (rompe el typecheck raíz); extrae módulos puros.

## 5b. Reglas que se comprueban solas (`pnpm test:arquitectura`)

`tests/arquitectura/reglas.test.ts` falla en CI si: (1) un fichero nuevo usa
`defineTool` (herramientas ejecutables para un LLM); (2) una ruta nueva se monta
con el store crudo; (3) alguien nuevo lee el tenant de la query o de la ruta;
(4) desaparece o se vacía un fichero dormido protegido; (5) una política por
defecto concede un allow general; (6) el camino rápido de Fast pierde su
medición o vuelve a revalidar por token. Las listas permitidas de ese test
**solo se pueden reducir**; ampliarlas requiere decisión del founder en la
bitácora. `tests/contratos/` fija los contratos C4, C5 y C8.

## 6. Método obligatorio (de `AGENTS.md`)

1. Verifica el hallazgo en el código actual; si no se reproduce, anótalo.
2. Test primero y demuestra el rojo; luego el arreglo mínimo.
3. Marca el cambio con `NOMBRE_V1` en un comentario (qué fallaba, qué hace).
4. Typecheck, tests tocados, suite completa.
5. Un commit por patchset (hallazgo, causa, arreglo). Rama propia
   `plano/<aspecto>`. **Nada a `main`** sin el founder. **No despliegues.**
6. Al terminar: informe en `docs/plano/informes/<aspecto>.md` con commits,
   tests y su salida, qué quedó pendiente y decisiones para el founder.

## 7. Qué está prohibido

- Borrar algo de la lista protegida (§3) o cualquier cosa sin confirmación.
- Dar herramientas ejecutables a un LLM o "resolver con el modelo" lo que
  debe ser una capacidad determinista.
- Nuevos stores, colas, buses o motores de permisos.
- Leer el tenant de otro sitio que no sea la sesión.
- Datos falsos en sesión real (la demo solo en `isDemoSession()`).
- Secretos en commits; tocar Fly, Doppler o Neon.

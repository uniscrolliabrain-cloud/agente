# Aspecto 03 — Runtime determinista y ejecución durable

Rama `campaign/core-03-runtime`, base `campaign/core-02-identidad` @ `13403aab` (encima de core-01).
Fuente: [informe 03](https://github.com/uniscrolliabrain-cloud/agente/blob/4a902d45cc6f58dd5fecdc34c3a7902a66cb1bfe/docs/audit-product-completion-20/03.md).
Estado: **4 patchsets aplicados** (P0 A parcial, P0 C parcial, P0 D parcial, P1 E parcial). No fusionado en `main`.

## Patchsets

| PS | Hallazgos | Verificación previa (test en rojo) | Cambio | Commit |
|---|---|---|---|---|
| PS-01 | R02 techo de timeout · R05 lease de entorno · R10 heartbeat · R11 transición | **Confirmados los cuatro.** Con `WORKER_LEASE_MS=5000` el lease era de 60 003 ms. Una tarea que siempre agota el timeout quedaba `queued` tras 4 ticks con `TASK_MAX_ATTEMPTS=2`. Con el reloj pasado del lease, el heartbeat lo renovaba y no abortaba. Un handler que devolvía un estado ilegal se persistía tal cual. **El apagado ordenado ya funcionaba** (regresión) | `abortCause` (timeout, lease, suspension): gastan presupuesto el timeout y el lease vencido; el apagado y la suspensión no. `leaseMs` toma `WORKER_LEASE_MS`, acotado a 1 s–1 h. El heartbeat no renueva un lease vencido y renueva por CAS sobre su `leaseUntil` exacto. La transición se valida antes del checkpoint; si es ilegal, `failed`. `runs.startedAt` guarda el inicio real. **Se añade a la tabla `running → scheduled`**: el handler de monitores la usa y faltaba (no se notaba porque el guard no actuaba) | `c0014292` |
| PS-02 | R08 deduplicación de admisión | **Confirmado.** Con la misma clave y otro prompt, `createTask` devolvía la tarea anterior como éxito | `admissionDigest` (tipo, prompt, título, objetivo, entrada, rol, asignación y solicitante) guardado en la tarea. Si no coincide: 409 `IDEMPOTENCY_KEY_REUSED`. Las filas sin digest mantienen el comportamiento previo | `5e19be6b` |
| PS-03 | R06 liquidación de acciones (también residual R04 del aspecto 01) | **Confirmado.** El resultado tardío del proveedor (`put` incondicional) pisaba una resolución humana posterior a la conciliación | Liquidación por CAS desde `executing` con el hash revisado. Un resultado tardío **sí** resuelve un `outcome_unknown` que solo puso el barrido de recuperación para ese despacho (intent `reconciled`): se conserva el comportamiento TRANS01, que tiene test propio. Cualquier otro estado posterior se mantiene y el resultado se guarda como `lateEffect` con `reconciliationRequired`, sin reenvío | `24cb0d67` |
| PS-04 | R21 cursor de mantenimiento | **Confirmado.** Con un fallo de `publishOutcome` en t2, la pasada siguiente publicaba t3, pero t2 nunca | El cursor avanza solo sobre resultados publicados y se para en el primer fallo. `maintainTenantLegacy` guardaba `id2` y leía `cursor.id` (la propia clave), así que su keyset no avanzaba nunca: ahora guarda y lee `lastId` | `fa16017e` |

## Pruebas nuevas

`tests/core-03/worker-runtime.test.ts` (5), `admission-dedupe.test.ts` (1), `action-settlement.test.ts` (2), `maintenance-cursor.test.ts` (1).

Regresiones dirigidas:
- Worker, timeouts, DLQ y crash: 156 tests, 154 en verde y 2 skips.
- Creación de tareas e idempotencia: 240/240.
- Acciones, aprobaciones y dispatch: 234/234, incluido TRANS01 del recibo tardío.
- Mantenimiento, outcome y objetivos: 101 tests, 100 en verde y 1 skip.

Typecheck: 0 errores.

## Evidencia

Local, PGlite, Node 22.23, rama en `fa16017e`.

| Comprobación | Resultado |
|---|---|
| `tsc --noEmit -p tsconfig.json` | 0 errores |
| Suite completa (`tsx --test "tests/**/*.test.ts"`) | 1490 tests · 1460 pass · **0 fail** (el resto son skips/todo previos) |
| Incluye los aspectos 01 y 02 | sí (base encadenada) |

## Residuales (no tocados en este aspecto)

- **R03, handler no cooperativo:** retiene el lease y el slot. Hace falta un deadline de adaptador y aislamiento; va con los aspectos 04 y 16.
- **R04, scheduler:** `tick()` espera a que termine el lote (`Promise.all`); falta desacoplar el descubrimiento de la ejecución. Es un cambio de concurrencia con riesgo propio y conviene probarlo con Postgres real y varios workers.
- **R09, cuotas:** no hay reserva atómica de cuota por tenant/owner ni reparto justo entre workers. Va con el aspecto 02 (T10) y el 19.
- **R12, observabilidad del run:** `runs.startedAt` ya está corregido. Queda que, si falla la escritura de `runMeta`, la entrada sigue en `active` y el lease se retiene hasta caducar.
- **R13/R14, reintento y conciliación de claims:** `retry_safe` no se programa y falta un reconciliador de claims con evidencia del proveedor. Es el P0 B completo y depende de los aspectos 04, 05, 10 y 16.
- **R16, mantenimiento multiempresa:** recuperar sin scope explícito de tenant. Coordinarlo con el aspecto 02.
- **R17, SOP:** se emite el evento antes del checkpoint (posible duplicado tras un crash).
- **R19, cancelación con efecto en vuelo:** falta un estado explícito.
- **R20, DLQ:** `reset` crea un taskId nuevo.
- **R22, eventos:** `task.created` y `run-event` van fuera de transacción. Va con el aspecto 08 (outbox).
- **P1 F:** cobertura de adaptadores gobernados. Va con los aspectos 04, 05, 16 y 18.
- **No ejecutado:** Postgres real con dos workers y dos tenants, y kill de proceso en cada punto de crash.

## Dependencias

01 (autoridad en el efecto) · 02 (tenants y cuotas) · 04/16 (adaptadores, deadline, evidencia de proveedor) · 05 (SOP) · 08 (outbox causal) · 19 (Postgres real y métricas de cola).

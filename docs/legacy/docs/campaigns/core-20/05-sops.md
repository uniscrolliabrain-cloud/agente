# Aspecto 05 — Procedimientos, SOPs y flujos

Rama `campaign/core-05-sops`, base `campaign/core-04-capacidades` @ `e6ae687f` (encadenada sobre 01→02→03→04).
Fuente: [informe 05](https://github.com/uniscrolliabrain-cloud/agente/blob/4a902d45cc6f58dd5fecdc34c3a7902a66cb1bfe/docs/audit-product-completion-20/05.md).
Estado: **6 patchsets aplicados** (P0 A parcial, P0 D parcial, P0 E parcial, P1 G parcial). No fusionado en `main`.

## Patchsets

| PS | Hallazgos | Verificación previa (test en rojo) | Cambio | Commit |
|---|---|---|---|---|
| PS-01 | S28 paginación · S29 owner heurístico | **Confirmado.** `scanByStatusWithCursor("sops", ["true"])` siempre vacío (los SOPs no tienen `status`); caía a `scan(200)` sin cursor. Con 200 SOPs inactivos delante, los activos de la empresa A no se disparaban (`[]`). El owner salía de `state.owner` (que el schema no tiene) o del primer `agent-settings` global | `Store.scanWithCursor` + `TenantScopedStore.scanWithTenantCursor` (keyset `updated_at, id`, solo sistema, fail-closed con scope). `evaluateSopTriggers()` recorre hasta 10 páginas de 200 por pasada; tenant y owner salen de la clave compuesta durable y la evaluación corre en `runInTenantScope`. El cursor solo persiste si se alcanza el tope. `resolveSopOwner` eliminado | `1b2f338d` |
| PS-02 | S19 espera humana | **Confirmado.** Tarea profesional (`assignedTo = state.roleId`) en `waiting_input`: `answer()` del owner → 403. Si hubiera pasado, `assignedTo` se reescribía al owner y el worker gobernado (exige `assignedTo === roleId`) no la reclamaba | Tarea profesional = `assignedTo` igual al `roleId` durable y sin escalado: la contesta su owner y conserva el rol ejecutor. Escaladas y roles sin `roleId` durable siguen en 403. CAS fija `updatedAt` (doble respuesta concurrente no se aplica) | `ef180c18` |
| PS-03 | S11 CRUD alternativo | **Confirmado** y un defecto adicional: `sopSchema.partial()` rellenaba defaults, así que un PUT que solo renombraba **reactivaba** un SOP inactivo (`active: true`) y devolvía `version: 1` | POST con `insertIfAbsent` (409 si existe). PUT exige `If-Match` con el `updatedAt` leído (428 sin él, 409 si cambió), solo aplica claves enviadas, sube versión si cambian `steps/trigger/allowedTools/skillId`, 422 si la versión baja. PUT/DELETE de un SOP con publicación Pattern Factory → 409 (`AgentService.sopPatternPublications`, compartido con la admisión gobernada). `AppError` admite 428. Los scripts de provisión ya saltan ids existentes | `5f75089d` |
| PS-04 | S17 condición · S18 optional · S35 outcome | **Confirmado.** SOP con todos los pasos `when` falsos: `succeeded`, evidencia "Completed 2 step(s)" y hecho aprendido "completed successfully". Paso `required:false` con `outcome_unknown`: se marcaba saltado y la tarea terminaba en éxito | `state.sopOutcome {kind: completed/partial/no_op, executed, skipped, skippedStepIds}`; evidencia y mensaje final dicen cuántos pasos corrieron. `no_op` no aprende; `partial` aprende solo los pasos ejecutados. `outcome_unknown` no se traga como opcional: la tarea falla para conciliación | `9529b073` |
| PS-05 | S27 validación cron · S31 matcher de correo | **Confirmado.** Un cron inválido se guardaba y fallaba en el log cada minuto; la regex se compilaba sin límite y se ejecutaba síncrona sobre el cuerpo; el match por cuerpo se registraba como `email_subject` | `validateSopTrigger` al crear o cambiar trigger (422). `compileEmailMatcher`: ≤200 caracteres, sin retroreferencias, sin grupo cuantificado que contenga cuantificador o alternativa; haystack ≤20k. Procedencia `email_body_match` real | `d1ef0a00` |
| PS-06 | S33 API trigger · S32 seguimiento | **Confirmado.** JSON inválido en `POST /:id/run` → `{}` y el SOP arrancaba sin la entrada enviada. Con 4 SOPs activos de un owner, `sweepFollowUps` corría 4 veces por pasada | Cuerpo vacío = sin entrada; JSON inválido 400; cuerpo, `input` o `idempotencyKey` mal formados 422 sin crear tarea. El mantenimiento barre una vez por tenant/owner y evalúa con `sweep:false`; otros llamantes conservan el comportamiento | `c25492c1` |

S33 (misma clave con otra entrada devolvía la tarea anterior) ya estaba resuelto por `ADMISSION_DIGEST_V1` del aspecto 03.

## Pruebas nuevas

`tests/core-05/`:
- `sop-trigger-scheduler` (1): 200 SOPs inactivos + 2 activos en A, mismo id en B, owner intruso con `agent-settings`; dedupe en la segunda pasada.
- `answer-professional-task` (1)
- `sop-crud-lifecycle` (4)
- `sop-outcome-honest` (2)
- `sop-trigger-validation` (3)
- `sop-run-envelope` (2)

Rojo comprobado revirtiendo `apps/server/src` en cada patchset (en PS-05 el rojo es la ausencia de validación/exports).

Regresiones dirigidas, todas en verde: disparadores (`sop-triggers`, `b20-sop-triggers`, `vertical-slice-follow-up`), core-02/03 (37), respuesta/escalado/espera (72), SOP/publicaciones/patrones (130), ejecución SOP (31).

## Evidencia

Local, PGlite, Node 22.23.

| Comprobación | Resultado |
|---|---|
| `tsc --noEmit -p tsconfig.json` | 0 errores |
| Suite completa (`tsx --test "tests/**/*.test.ts"`) | 1511 tests · 1481 pass · **0 fail** (25 skips y 5 todo previos) |
| Incluye los aspectos 01–04 | sí (base encadenada) |

## Residuales (no tocados)

- **P0 B, Pattern Factory productiva (S06–S09):** `PatternDraftStore.prepare`, `stageApprovedPattern` y `activateApprovedPattern` siguen sin endpoint ni aprobación real. Además `stageApprovedPattern` escribe con `Store` crudo (`owner` sin prefijo de tenant) mientras la admisión lee los SOPs con `TenantScopedStore`: hay que unificarlo al montarlo. Replay de activación tras ACK perdido.
- **S10, revisiones inmutables y rollback:** historial por versión, puntero de revisión activa y política para tareas en curso. PS-03 solo impide sobrescrituras ciegas y sube la versión.
- **S13, procedencia en published:** distinguir SOP instalado por el compilador de un SOP creado por CRUD. Un POST sigue pudiendo crear `active:true` (lo usan los scripts de provisión).
- **S21/S22, aprobación intermedia:** fijar `actionId + step + digest` en un solo checkpoint, conciliar propuestas huérfanas y revalidar el fence en Actions. Gate antes de habilitar `prepare_*` en gobernado.
- **S23, control:** el segundo CAS de cancel puede reintroducir `pending` limpiados.
- **S27, calendario:** zona horaria, `nextDueAt`, catchup/skip y occurrence id. `every:7m` sigue siendo módulo del minuto.
- **S30, autoridad del programador:** en modo gobernado `createTask` exige rol y principal; los disparadores no los aportan (fallan cerrado). Falta una delegación de programación revocable.
- **S31, correo:** cursor de proveedor, dedupe por cuenta/generación y `seenMessageIds` con tope 1000.
- **S03, referencias tipadas:** `missing/null/empty` y objetos convertidos a string en la interpolación.
- **S24–S26, skills:** pin de manifest/hash/wheels, instalación atómica y versionada, marketplace sin instalación real.
- **S34, pipelines; S36/S37, cierre cognitivo** (`closeSopTurn` sin consumidor); **S04/S05**, metadatos empresariales y validación única de la definición.
- Precondición de PS-03 con resolución de milisegundos: dos revisiones en el mismo ms comparten `updatedAt`.

## Dependencias

01 · 02 (scope del programador) · 03 (claims, worker) · 04 (adapters gobernados) · 08 (outbox) · 12 (compilador) · 13/14 (roles y asignaciones) · 16 (proveedores de correo) · 19 (observabilidad).

# MT03 — Runtime, efectos y receipts
## Auditoría transversal ChatGPT · macroturno 03

- Repositorio: `uniscrolliabrain-cloud/agente`
- Rama: `audit/chatgpt-coherencia-transversal-mt03-runtime-receipts`
- Base: rama MT02 identidad/autoridad
- Fecha de auditoría: 2026-12-28
- Tipo: inspección estática de código y contraste con auditorías/ledger históricos.
- Código funcional/configuración/producción: no modificados.
- Tests, typecheck, ejecución local, provider sandbox y crash/restart: **NO ejecutados**.

## 1. Diagnóstico ejecutivo

El repositorio contiene un runtime durable real, no solo una abstracción: TaskWorker reclama tareas con leases/CAS, mantiene contexto de ejecución, checkpoints, estados de tarea y recuperación; OperationExecutor consume decisiones de kernel y ejecuta procedimientos mediante CapabilityRunner; el runner posee claims, binding digests, verificación contractual, guards y receipts estructurados. La clasificación de outcome diferencia rechazo confirmado sin efecto, accepted, confirmed y unknown. La regla crítica es conservadora: un error genérico no demuestra ausencia de efecto y no habilita retry seguro.

La arquitectura es prometedora y aprovecha patrimonio existente. No obstante, la inspección estática no certifica exactly-once, recuperación completa ni que cada camino de ejecución use la misma gobernanza. El mayor riesgo sistémico es el intervalo entre dispatch externo y persistencia de evidencia: si el proceso cae o el proveedor responde ambiguamente, el sistema debe reconciliar sin reenvío. El receipt del runner confirma un paso según su contrato; no necesariamente prueba el beneficio empresarial o la entrega final al destinatario.

## 2. Código y circuitos confirmados

### E01 — TaskWorker como runtime durable
Archivo: `apps/server/src/engine/worker.ts` (blob SHA `6ceaf061fb30f4f267c72f3604239abaaea1a4d0`)

- TaskContext expone guard, guardEffect opcional, checkpoint, eventos y busEvent.
- Worker usa tenant scope, lease, polling, límites de concurrencia y cancelación.
- Hay controles de empresa suspendida y asignado activo en composición configurable.
- Recuperación, heartbeat, checkpoints y terminalización se implementan en el mismo worker; no se justifica crear otro runtime por cada dominio.

**Pendiente:** recorrer el archivo completo con montaje real y probar CAS bajo dos workers, vencimiento de lease, heartbeat tardío, cancelación, suspensión y takeover. Un guard opcional no acredita que todos los handlers lo invoquen antes de cada efecto.

### E02 — Outcome conservador
Archivo: `apps/server/src/engine/execution/outcome.ts` (blob SHA `30712001caa00f210ada51f05fc6ac9fdd2fc958`)

- Clases: rejected_before_dispatch, failed_without_effect, accepted, confirmed, unknown.
- Retry-safe solo se asigna a declaración positiva de rechazo antes de dispatch o fallo sin efecto.
- Unknown y accepted no se convierten en éxito ni en ausencia de efecto.
- Status HTTP aislado no basta para deducir retry-safe.
- Marcadores contradictorios de incertidumbre dominan declaraciones positivas.

**Valoración:** contrato central adecuado. Riesgo restante: adaptadores/proveedores que declaren mal outcome, consumidores que no consulten este contrato o retries fuera de esta ruta.

### E03 — CapabilityRunner y claim del efecto
Archivo: `apps/server/src/engine/execution/capability-runner.ts` (blob SHA `32d20fd76e2f8e27edd872a4d4199e73f76c4c08`)

- Claim durable registra tenant, operación, paso, capability, status, fence, attemptId, fase dispatch, bindingDigest y resultado.
- Receipt estructurado incluye tenant, owner, operationId, stepId, capabilityId, claimId, contractDigest, bindingDigest y outcome confirmed.
- El runner separa reservado de dispatching y conserva resultado/receipt.
- Gobernanza se aplica en límite del efecto para capabilities privilegiadas; profile governed_v2 añade gobernanza a lecturas.
- El constructor declara legacy_v1 como default: el montaje real debe ser inspeccionado y no inferido.

**Pendiente:** probar el CAS/fence en stores concretos, transición dispatching crash, reentrada concurrente, y demostrar que ningún adaptador de efecto externo elude runner/claim.

### E04 — OperationExecutor mantiene decisión y revisión ligadas a tarea
Archivo: `apps/server/src/engine/authority/operations.ts` (blob SHA `f31dcca22498c12a38239d9d7b4cc65d21b75e83`)

- Exige roleId, actorId y tenantId en tarea.
- Antes de ejecución verifica decisión accepted, taskId, tenant, owner, role, review binding y aprobación requerida.
- Para propuestas Slow vuelve a comprobar revisión, hash, input digest, proposal, actor, executorRole y vigencia mediante slowProposalCurrent.
- Antes de cada paso: guard de tarea, assertDecision, digest de contrato y runner gobernado.
- Lecturas externas protegidas por restricciones de standalone y reautorización al checkpoint: fail closed si no existe mecanismo seguro.

**Valoración:** revalidación por paso bien diseñada. Falta certificar frescura/revocación dentro del intervalo entre última comprobación y efecto, y consistencia en toda la composición.

### E05 — Procedure checkpoints como prefijo exacto
Archivo: `apps/server/src/engine/authority/procedure.ts`

- Rechaza checkpoint fuera de rango, IDs duplicados/prohibidos, resultados faltantes, extras o futuros.
- Avanza paso a paso y checkpoint tras cada resultado.
- Paso opcional solo puede convertirse en skipped si `runtimeFailureDisposition(error) === "retry_safe"`; unknown/accepted no se tratan como fallo inocuo.

**Valoración:** buen guard contra replay de resultados parciales fabricados y contra ignorar errores inciertos. Falta verificar persistencia CAS del checkpoint y atomicidad respecto a receipts/outcome.

### E06 — ActionService: aprobación y dispatch intent
Archivo: `apps/server/src/actions.ts` (blob SHA `71124789d30a511008cd5ea929041c764ddb66df`); test `tests/trans01-dispatch-outbox.test.ts` (blob SHA `82b21f4eb48aa37dc419bfd0edb6d54e214c854f`)

- Contrato de store incluye transaction, claim ligado a expectedHash, insertIfAbsent y CAS.
- Test existente documenta que decisión/auditoría/actividad/intención se escriben en la misma transacción; si falla el commit no hay dispatch.
- Otro test cubre crash tras commit con intención pendiente y recuperación sin reenvío.
- El test de efecto comprueba que conexión rotada después del claim no llega al proveedor (referenciado en mapa de pruebas).

**Limitación:** test leído, no ejecutado en esta auditoría. El test no sustituye pruebas de proveedores reales, de múltiples procesos ni de tenant scope físico.

## 3. Hallazgos nuevos y riesgos

| ID | Hallazgo | Evidencia / estado | Cierre requerido |
|---|---|---|---|
| MT03-F01 | Runtime durable integrado existe | worker, OperationExecutor, CapabilityRunner y Procedure examinados | Certificar montaje y handlers completos |
| MT03-F02 | Outcome_unknown evita retry automático por contrato | outcome.ts | Auditoría adaptador por adaptador y caller por caller |
| MT03-F03 | Claim/receipt están ligados a tenant, operación, paso y digests | capability-runner.ts | Pruebas SQL/CAS/fence y crash windows |
| MT03-F04 | OperationExecutor vuelve a validar decisión y revisión por paso | operations.ts | Prueba revocación concurrente y guardEffect inmediato |
| MT03-F05 | Perfil legacy del runner sigue disponible y es default del constructor | capability-runner.ts | Inventario de composición; asegurar todos los efectos gobernados |
| MT03-F06 | Receipt confirmed de paso no prueba resultado de negocio final | contrato runner y taxonomía outcome | Separar provider receipt, task outcome, SOP goal verification y UX claims |
| MT03-F07 | Recuperación de worker/claims tiene hallazgos previos documentados pero no revalidados en HEAD de producción | BIO-04 histórico, snapshot bd700a7e | Reauditar heartbeat/lease/CAS/retry/DLQ sobre commit exacto desplegado |
| MT03-F08 | Tests de dispatch outbox existen y cubren ventanas concretas | test source; NOT_RUN aquí | Ejecutar suites + añadir crash real, dos workers, provider timeout y revocación |
| MT03-F09 | Exactly-once no se puede afirmar por idempotency key o receipt aislado | análisis de fronteras | Definir semántica real: at-least-once delivery + dedupe/reconcile y garantía por proveedor |

## 4. Casos empresariales que el runtime debe resolver

1. **Proveedor confirma pero proceso cae antes de guardar receipt:** claim queda dispatching/ambiguous; recuperar estado desde proveedor o marcar unknown, nunca repetir a ciegas.
2. **Proveedor timeout sin respuesta:** status/HTTP no prueba no-efecto; reconciliar.
3. **Worker viejo vuelve tras takeover:** fence/lease vigente debe impedir dispatch y finalización del claim.
4. **Conexión cambia tras aprobación:** revalidar generation justo en frontera de efecto.
5. **Usuario/rol/tenant se revoca mientras tarea espera:** revalidar principal y decisión; denegar antes del próximo efecto.
6. **Paso opcional devuelve unknown:** procedimiento no puede marcarlo skipped y continuar como si no hubiese ocurrido.
7. **Checkpoint restaura resultados previos:** cada resultado debe pertenecer al prefijo exacto y conservar digest/receipt y autorización de origen.
8. **DLQ se reencola con nuevo taskId:** no debe generar nueva identidad de efecto si la operación anterior es ambigua; reconciliación obligatoria primero.
9. **SOP termina sin objetivo verificado:** task succeeded no debe presentarse como éxito comercial o efecto confirmado.
10. **Observabilidad falla:** no puede borrar ni reemplazar el receipt obligatorio ni convertir el resultado en confirmado.

## 5. Plan de cierre recomendado

- Fijar SHA del deploy/HEAD y enumerar todas las composiciones de TaskWorker, CapabilityRunner, OperationExecutor, SOPExecutor, Procedure y ActionService.
- Crear mapa capability → adapter → provider → claim → guard → dispatch → provider receipt → persisted receipt → outcome → event → UX.
- Ejecutar test suites runtime, authority, claims, action outbox, retry, worker, DLQ y tenant-scoped DB.
- Añadir pruebas crash points y concurrency con PostgreSQL, no solo mocks.
- Reconciliación durable debe ser observable, acotada, tenant-scoped, fenced e idempotente.
- Definir outcomes de negocio verificados separados de accepted/confirmed técnico.
- No reemplazar worker, Event Bus, claims ni outbox existentes; completar y conectar las piezas nativas.

## 6. Fuentes revisadas

- `apps/server/src/engine/worker.ts`
- `apps/server/src/engine/execution/outcome.ts`
- `apps/server/src/engine/execution/capability-runner.ts`
- `apps/server/src/engine/authority/operations.ts`
- `apps/server/src/engine/authority/procedure.ts`
- `apps/server/src/actions.ts`
- `tests/trans01-dispatch-outbox.test.ts`
- `docs/legacy/docs/plano/audits/03.md`
- `docs/legacy/docs/biopsia-30/INFORMES/04.md` (snapshot 2026-12-13, no equivale a HEAD actual)

## 7. Limitaciones

Inspección estática por GitHub fetch/search. No ejecución local, tests, provider sandbox, restart/crash simulation, DB real ni verificación de deployment. Los informes históricos se usan como pistas y no como certificación de vigencia. El resultado es parcial: reduce incertidumbre y propone evidencias para cierre; no es una certificación productiva.

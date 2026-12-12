# Diseño del núcleo: Slow propone → Kernel autoriza → Runtime ejecuta

> 2026-12-11 · Autor: supervisor · Base: `plano/convergencia-5-agentes` `1cbc2499`.
> Cubre **A04, A05, A06 y A07** (carril AG1) y los enganches que dan a AG2, AG3, AG4 y
> AG5. Es diseño, no código. Todo lo que nombra existe salvo lo marcado **nuevo**.
> Regla de oro: **ninguna pieza nueva decide ni ejecuta nada que ya decida o ejecute otra.**

## 1. El circuito completo

```mermaid
flowchart LR
  H[Humano en un espacio<br/>botón AG5] -->|C4 proposer=human| G
  S[Slow<br/>slow.ts AG2] -->|borrador| R[OperationProposals.record<br/>nuevo AG1]
  R -->|C4 proposer=slow| G[AuthorityGate.authorize<br/>nuevo AG1, implementa C5]
  G -->|deny| D[(decisión + auditoría)]
  G -->|requiere revisión| A[(registro actions<br/>A06 genérico)]
  A -->|humano aprueba con hash| G2[AuthorityGate.decide]
  G2 --> T
  G -->|permitido| T[AgentService.createTask<br/>tarea durable]
  T --> W[TaskWorker]
  W -->|paso = capacidad| CR[CapabilityRunner.runWithResult<br/>claim, PDP, binding, recibo]
  W -->|SOP| SE[SopExecutor modo strict<br/>cada paso → runner A07]
  SE --> CR
  CR --> RC[(recibo + resultado)]
  RC --> M[memoria A03 AG2] --> F[Fast comunica AG2/AG5]
```

Tres reglas que no se rompen:

1. **La puerta no ejecuta.** Decide y, si permite, crea una **tarea durable**. Ejecuta el
   `TaskWorker` con el `CapabilityRunner`, como hoy. No hay otra cola, otro motor de
   permisos ni otro almacén de revisiones.
2. **Toda revisión humana es un registro `actions`.** El runner ya solo acepta aprobaciones
   que sean registros `actions` (`assertApprovalBinding`, `capability-runner.ts:614`).
   A06 generaliza ese registro; la puerta lo reutiliza.
3. **Todo se revalida en el límite del efecto.** La decisión fija digest del contrato,
   revisión del bundle y publicación; el runner vuelve a comprobarlos antes de ejecutar
   (`TENANT_CAPABILITY_REVISION_CHANGED`, `SOP_CAPABILITY_REVISION_CHANGED`).

## 2. A04 · Producir propuestas (C4)

El contrato ya existe: `packages/domain/src/operation-proposal.ts`. No cambia.

### 2.1 Productor Slow (AG2 produce el borrador, AG1 lo registra)

- **AG2** añade a `slowOutputSchema` (`cognition-v2.ts`, zona AG2) un campo opcional
  `proposals: operationProposalDraftSchema[]` (máx. 3). El borrador solo lleva lo que el
  modelo puede saber: `target`, `input`, `rationale`, `evidence`. **Nunca** `tenantId`,
  `proposer`, `idempotencyKey`, `createdAt` ni `authority`: los pone el servidor.
- **AG1** expone `OperationProposals.record(draft, identity, jobId)` (**nuevo**,
  `engine/authority/proposals.ts`):
  1. completa: `tenantId` = el de la identidad del job; `proposer = {kind:"slow", actorId,
     jobId}`; `idempotencyKey = digest([tenantId, jobId, índice, target])`; `createdAt`;
     `authority:"none"`; parsea con `operationProposalSchema` (estricto, evidencia de la
     misma empresa, Slow con evidencia).
  2. valida que el objetivo **existe ahora**: capacidad en
     `tenantCapabilities.resolveBundle(tenant, true)` con el mismo `contractDigest`; SOP con
     publicación activa en `patternCatalog` y la misma `version`. Si no: se descarta y se
     audita (`operation.proposal.discarded`), nunca se corrige.
  3. guarda en el kind `operation-proposals` con `TenantScopedStore` y emite el evento
     **nuevo** `cognition.v2.operation.proposed` v1 (aditivo en `schemas.ts`).
  4. **No llama a la puerta.** Llamarla es una decisión de política (§3.2, F10).
- AG2 llama a `record` desde el worker de Slow, después de persistir la card. Nunca desde
  Fast ni dentro de la transacción del turno.

### 2.2 Productor humano (AG5)

- Ruta **nueva** `POST /api/operations` (montaje en `app.ts`, lógica en
  `engine/authority/routes.ts` de AG1). El cuerpo es C4 con `proposer.kind="human"`; el
  servidor sobrescribe `tenantId` y `actorId` con la sesión y rechaza si difieren.
- Llama directamente a `AuthorityGate.authorize`. AG5 solo pinta el botón y el resultado.

## 3. A05 · La puerta (C5)

`AuthorityGate` (**nuevo**, `engine/authority/gate.ts`) implementa `AuthorityPort`
(`engine/authority/contract.ts`), sin cambiar su firma. Delegados, todos existentes:
`PolicyDecisionPoint.can`, `TenantScopedCapabilityRegistry.resolveBundle`,
`PatternCatalog.snapshot` + `sopCapabilityFence`/`assertPatternProcedure`,
`ActionService` (revisión), `AgentService.createTask` (ejecución).

### 3.1 `authorize(proposal, ctx)` paso a paso

| # | Paso | Si falla |
| --- | --- | --- |
| 0 | `operationProposalSchema.parse` | `denied` |
| 1 | `proposal.tenantId === ctx.tenantId`; actor activo de esa empresa; si `proposer.kind="human"`, `proposer.actorId === ctx.actor.id` | `denied` |
| 2 | **Idempotencia**: clave `digest([tenantId, idempotencyKey])`, `requestDigest` de la propuesta canónica sin `createdAt` (mismo patrón que `ACTION_PROPOSAL_REQUEST_BINDING_V1`, `actions.ts:354`). `insertIfAbsent` en `operation-decisions`. Repetición con el mismo digest devuelve la misma decisión; con otro digest, 409 | 409 |
| 3 | **Objetivo**: capacidad del bundle vigente con `digest(contract) === contractDigest`; o SOP con publicación activa, `version` igual y fence calculado | `denied` "objetivo no instalado" |
| 4 | **Entrada**: se valida contra el esquema de entrada del contrato (el mismo validador que usa el runner; si no existe para ese contrato, `denied`) | `denied` |
| 5 | **PDP** (admisión): `pdp.can(ctx, "execute", "sop", …)` para SOPs y `pdp.can(ctx, "execute", "action", undefined, {capabilityId, ownerId})` para capacidades (recursos que ya existen en `policyResourceSchema`; no se añade otro). El runner vuelve a decidir en el efecto con `governance.canExecuteAction`/`canExecuteTool` (`capability-runner.ts:589`). Para Slow, el actor es el agente (`agentActor`) que trabaja para ese humano, nunca el humano | `denied` + auditoría |
| 6 | **¿Revisión humana?** Sí si: el contrato tiene `requiresApproval`; o el proponente es Slow y el objetivo tiene efectos que no son de lectura (política por defecto, §3.2); o es un SOP lanzado por Slow | → 7a |
| 7a | Crea la revisión como registro `actions` genérico (A06) con `revision = digest({proposalId, target, contractDigest, bundleRevision, publicationDigest, input})` y caducidad. Devuelve `pending_approval` | — |
| 7b | Si no requiere revisión: `createTask` durable (capacidad: plan de un paso `{capabilityId, inputs}`; SOP: tarea de SOP con `sopId`, `version`, fence). Devuelve `accepted` con `taskId` y un `receiptId` de decisión | — |
| 8 | Guarda la decisión y emite **nuevo** `kernel.operation.decided` v1 | — |

La tarea lleva siempre `actorId` y `roleId`: el runner los exige (`runWithResult`,
`CAPABILITY_RESULT_BINDING_CHANGED`). El `roleId` es el del empleado digital que hará el
trabajo (LAIA, Juan…). Esa correspondencia persona → rol es la misma que AG5 pidió a AG2 y
AG4 para la voz: se resuelve una vez y la usan los dos.

`accepted` significa "admitido y encolado con recibo de decisión", no "efecto confirmado".
El efecto lo confirma el recibo del runner (`EXECUTION_OUTCOME_*`), que llega a memoria por
A03 y a Fast.

### 3.2 Política de autonomía de Slow (F10, decisión del founder)

Por defecto, **conservadora**: Slow puede lanzar sin humano solo capacidades de lectura
(`sideEffects` todos `read`, sin `requiresApproval`). Todo lo demás pasa por revisión. La
política vive en el PDP (reglas por empresa), no en la puerta, así que ampliar la
autonomía de un empleado digital es configurar una regla, no cambiar código.

### 3.3 `decide(reviewId, revision, decision, ctx)`

1. Carga el registro `actions`; misma empresa; `revision` igual a la mostrada; estado
   `awaiting_review`; no caducado.
2. El aprobador es un **humano activo verificado** (patrón de B01 R01). Si el proponente es
   Slow, aprueba el humano para el que trabaja el agente o quien diga el PDP.
3. `reject` → CAS a `rejected` + decisión `denied`.
4. `approve` → **repite los pasos 3–5** (el bundle o los permisos pueden haber cambiado),
   CAS a `approved`, `createTask` con `approvalId` en el contexto. El runner exigirá el
   vínculo completo (capacidad, tarea, principal, hash, caducidad, consumo único) como hoy.

## 4. A06 · Revisión humana genérica

Hoy `ActionService` está atado a Google (`provider: "google"`, conexión obligatoria,
`proposalSchema` de `email.send`, `calendar.*`, `drive.*`). Cambio mínimo:

- El registro `actions` gana campos **aditivos**: `capabilityId`, `contractDigest`,
  `operationProposalId?`, `input`. Los campos de Google siguen igual.
- La conexión Google solo se exige si el contrato declara un efecto externo con proveedor
  Google. Cualquier otra capacidad con `requiresApproval` usa el mismo circuito.
- `assertApprovalBinding` no cambia de reglas: solo lee `capabilityId` del registro (ya lo
  exige `APPROVAL_COMPLETE_BINDING_V1`).
- Las tres acciones de Google pasan a ser capacidades del registro con su adaptador. Antes,
  tests que fijen el comportamiento actual de Google (PS1 de la ficha A06); lo ya hecho en
  A06 PS01 es la idempotencia ligada a la petición original (`7ac48588`).

## 5. A07 · Paso de SOP = capacidad

Hoy, en modo strict, solo pasan pasos de lectura directos (`directReadOnly`) y dos
adaptadores (`save_artifact`, `code_run`); el resto da `SOP_GOVERNED_ADAPTER_REQUIRED`
(`sop-fence.ts`).

- `sopStepSchema` acepta un `capabilityId` opcional (compatibilidad: si falta, `tool` es el
  id). La publicación del SOP ya fija los digests (`sopCapabilityFence`).
- En modo strict **todo paso** se ejecuta con `capabilityRunner.runWithResult`. El `switch`
  directo queda solo para modo legacy (no se borra: lo retira A10/A22 con equivalencia).
- `governedAdapters` deja de ser una lista fija: un paso es ejecutable si su contrato
  declara efectos y existe su `ToolExecutor`. La valla se mantiene, cambia de dónde lee.
- Orden de adaptadores (uno por patchset, test rojo → verde):
  1. `llm_generate`: sin efecto; presupuesto y prompt registrados; la salida es dato no
     confiable, nunca instrucción.
  2. `prepare_email` y `prepare_event`: crean una revisión `actions` (A06); el envío es
     otro paso con aprobación.
  3. Los demás: `read_web`, `import_pdf`, `fill_pdf`, `transition_entity`,
     `computer_command`, etc.
- **Paquetes de AG3 (C8)**: un único adaptador **nuevo** `packageExecutorTool(executors)`
  convierte cada `CapabilityExecutor` del cargador en `ToolExecutor` del runner. AG3 lo
  escribe en su zona; AG1 lo monta en `service.ts`. Así ciberseguridad, Google de lectura y
  skills de la VM pasan por el mismo claim, PDP y recibo.
- Disparadores `cron` y `email_*` (A16 de AG4): crean una propuesta C4 con un proponente de
  sistema y pasan por la puerta. El principal de ese proponente es **F2**.

## 6. Datos y eventos

| Qué | Dónde | Estado |
| --- | --- | --- |
| Propuesta | kind `operation-proposals` (TenantScopedStore) | nuevo |
| Decisión e idempotencia | kind `operation-decisions` | nuevo |
| Revisión humana | kind `actions` con campos aditivos | existe |
| Ejecución | tareas, `idempotency-claims`, recibos | existe |
| Eventos | `cognition.v2.operation.proposed`, `kernel.operation.decided` v1 | nuevos, aditivos |

## 7. Quién hace qué

| Agente | Entrega | Necesita |
| --- | --- | --- |
| AG1 | `proposals.ts`, `gate.ts`, `routes.ts`, A06, adaptadores A07, montaje en `service.ts` y `app.ts` | — |
| AG2 | borrador en `slowOutputSchema` y llamada a `record` desde el worker de Slow | `record` de AG1 |
| AG3 | `packageExecutorTool` y pruebas de capacidades por la puerta | A07 de AG1 |
| AG4 | disparadores de la agenda como propuestas | puerta + F2 |
| AG5 | botón → `POST /api/operations`; pantalla de revisión → `decide`; A18 | puerta |

AG1 puede empezar ya por §3 con propuestas humanas; Slow se engancha después sin cambiar la
puerta.

## 8. Pruebas de aceptación

1. Propuesta a capacidad no instalada, de otra empresa o con digest viejo → `denied`, nada
   ejecutado.
2. Misma `idempotencyKey` dos veces → misma decisión, una sola tarea. Misma clave con otra
   entrada → 409.
3. Capacidad con `requiresApproval` → `pending_approval`; aprobada con el hash exacto → se
   ejecuta una vez con recibo; hash distinto, caducada u otra empresa → no ejecuta.
4. PDP deniega → `denied` con auditoría.
5. Bundle cambia entre aprobación y efecto → el runner rechaza.
6. Slow propone una lectura → `accepted`; Slow propone un efecto → `pending_approval`.
7. **Circuito completo por empresa** (agntia, agntia-iadev, agntia-sevende): turno → Slow →
   propuesta → aprobación → SOP strict → recibo → memoria → Fast lo cuenta.
8. `test:arquitectura`: regla nueva que prohíbe llamar a `capabilityRunner` o
   `createTask` con efectos desde fuera de la puerta, el worker y el executor.

## 9. Orden de trabajo

1. A06 (registro genérico) y §3 con propuestas humanas: desbloquea AG5.
2. A07 adaptadores 1–2 y `packageExecutorTool`: desbloquea AG3.
3. §2.1 con AG2: Slow propone.
4. A07 resto y disparadores (tras F2): desbloquea AG4.
5. Prueba 7 en las tres empresas: es la que entra en la certificación B11.

## 10. Decisiones del founder

- **F10 (nueva)**: autonomía de Slow. Propuesta: solo lecturas sin revisión; todo efecto con
  revisión humana hasta que el founder amplíe reglas por empleado.
- **F2**: principal de los disparadores cron/email.

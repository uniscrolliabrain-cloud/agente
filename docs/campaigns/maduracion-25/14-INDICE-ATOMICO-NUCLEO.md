# Índice atómico del núcleo

203 entradas. Lectura estática de cinco archivos de la rama, líneas y blobs de esta lectura. Léxico incluye símbolos y pistas, no todas son funciones. No prueba ejecución ni independencia de capacidades. Solapamientos deliberados con índices anteriores. Backup: no inferir que copia PostgreSQL externo solo por detectar modo externo. Tests NOT_RUN. No modificar código ni main.

## Autoridad

Archivo: `apps/server/src/engine/authority/gate.ts`. Blob: `bf828a26b2cbf44d59d81f06632f12b2144b7375`.

| ID | Concepto | Léxico técnico | Línea |
|---|---|---|---|
| N001 | Propietario del kernel | `KERNEL_OWNER` | 16 |
| N002 | Caducidad revisión 24h | `REVIEW_TTL_MS` | 17 |
| N003 | Destino resuelto | `ResolvedTarget` | 20 |
| N004 | Puertos autoridad | `GatePorts` | 38 |
| N005 | Huella canónica | `digest` | 78 |
| N006 | Serialización primitiva | `canonical` | 80 |
| N007 | Serialización arrays | `canonical` | 81 |
| N008 | Exclusión campos indefinidos | `canonical` | 82 |
| N009 | Catálogo Slow | `slowCatalog` | 89 |
| N010 | Membresía catálogo | `member` | 92 |
| N011 | Rol ejecutor catálogo | `executorRole` | 98 |
| N012 | Exclusión política denegada | `verdict.effect` | 101 |
| N013 | Catálogo acotado | `20` | 103 |
| N014 | Admisión propuesta | `authorize` | 108 |
| N015 | Aislamiento empresa | `TENANT_MISMATCH` | 112 |
| N016 | Principal activo | `PRINCIPAL_NOT_MEMBER` | 114 |
| N017 | Proponente humano | `PROPOSER_MISMATCH` | 116 |
| N018 | Proponente Slow | `proposer.kind` | 119 |
| N019 | Vinculación agente rol | `executorRoleId` | 120 |
| N020 | Procedencia Slow vigente | `slowProposalCurrent` | 122 |
| N021 | Replay decisión | `existing` | 129 |
| N022 | Principal replay | `REPLAY_PRINCIPAL_MISMATCH` | 130 |
| N023 | Membresía replay | `member` | 132 |
| N024 | Digest solicitud replay | `requestDigest` | 134 |
| N025 | Propuesta ausente | `PROPOSAL_MISSING` | 140 |
| N026 | Conflicto idempotencia | `OPERATION_IDEMPOTENCY_CONFLICT` | 142 |
| N027 | Carrera decisión | `replay` | 149 |
| N028 | Trigger disponible | `TRIGGER_UNAVAILABLE` | 165 |
| N029 | Principal trigger | `TRIGGER_PRINCIPAL_REQUIRED` | 167 |
| N030 | Destino instalado | `TARGET_NOT_INSTALLED` | 173 |
| N031 | SOP gobernado obligatorio | `SLOW_GOVERNED_PROCEDURE_REQUIRED` | 174 |
| N032 | Validación entrada | `INPUT_INVALID` | 176 |
| N033 | Rol obligatorio | `EXECUTOR_ROLE_REQUIRED` | 178 |
| N034 | Rol permitido | `EXECUTOR_ROLE_DENIED` | 179 |
| N035 | Denegación política | `POLICY_DENIED` | 187 |
| N036 | Revisión transaccional | `transaction` | 193 |
| N037 | Aprobación pendiente | `pending_approval` | 208 |
| N038 | Admisión transaccional | `transaction` | 211 |
| N039 | Recibo y tarea | `receiptId taskId` | 218 |
| N040 | Validación aprobador | `assertApprover` | 222 |
| N041 | Revisión vinculada | `boundReview` | 228 |
| N042 | Vista pendiente | `pendingView` | 239 |
| N043 | Consulta revisión | `reviewStatus` | 250 |
| N044 | Paginación revisiones | `pendingReviews` | 262 |
| N045 | Cursor compuesto | `updatedAt id` | 275 |
| N046 | Decisión humana | `decide` | 278 |
| N047 | Revisión exacta | `REVIEW_REVISION_MISMATCH` | 286 |
| N048 | Humano obligatorio | `REVIEW_REQUIRES_HUMAN` | 287 |
| N049 | Permiso aprobar | `canApprove` | 291 |
| N050 | Rechazo explícito | `REVIEW_REJECTED` | 309 |
| N051 | Caducidad aprobación | `REVIEW_EXPIRED` | 312 |
| N052 | Revalidación aprobador | `canApprove` | 314 |
| N053 | Revalidación procedencia | `SLOW_PROVENANCE_DENIED` | 320 |
| N054 | Destino cambiado | `TARGET_CHANGED` | 323 |
| N055 | Vinculación aprobación | `APPROVAL_BINDING_CHANGED` | 325 |
| N056 | Trigger cambiado | `TRIGGER_CHANGED` | 335 |

## Operaciones

Archivo: `apps/server/src/engine/authority/operations.ts`. Blob: `f31dcca22498c12a38239d9d7b4cc65d21b75e83`.

| ID | Concepto | Léxico técnico | Línea |
|---|---|---|---|
| N057 | Estado tipado operación | `operationStateSchema` | 14 |
| N058 | Dependencias operación | `OperationDeps` | 30 |
| N059 | Procedimiento de paso único | `singleStep` | 40 |
| N060 | Ejecutor gobernado | `OperationExecutor` | 45 |
| N061 | Principal obligatorio | `OPERATION_PRINCIPAL_REQUIRED` | 52 |
| N062 | Decisión vigente y vinculada | `OPERATION_DECISION_REVOKED` | 57 |
| N063 | Vinculación revisión | `OPERATION_REVIEW_BINDING_MISMATCH` | 59 |
| N064 | Procedencia Slow | `proposerKind` | 60 |
| N065 | Estado revisión válido | `executing succeeded` | 64 |
| N066 | Validación propuesta | `parsed.success` | 70 |
| N067 | Aprobación requerida | `OPERATION_APPROVAL_REQUIRED` | 81 |
| N068 | Lectura externa independiente | `EXTERNAL_READ_STANDALONE_REQUIRED` | 90 |
| N069 | Reautorización checkpoint lectura | `EXTERNAL_READ_CHECKPOINT_REAUTH_REQUIRED` | 95 |
| N070 | Contrato fijado | `OPERATION_CONTRACT_NOT_PINNED` | 109 |
| N071 | Rama lectura | `op.reads` | 110 |
| N072 | Recibo lectura | `contractDigest` | 119 |
| N073 | Recibo efecto | `claimId` | 130 |
| N074 | Validación recibo paso | `OPERATION_RESULT_RECEIPT_INVALID` | 143 |
| N075 | Identidad paso capacidad | `stepId capabilityId` | 147 |

## Worker

Archivo: `apps/server/src/engine/worker.ts`. Blob: `2b06a873c6c4501679c6929357640802679744a2`.

| ID | Concepto | Léxico técnico | Línea |
|---|---|---|---|
| N076 | Presupuesto recuperación | `workerRecoveryBudget` | 29 |
| N077 | Pérdida lease | `LostLeaseError` | 38 |
| N078 | Contexto tarea | `TaskContext` | 44 |
| N079 | Handler tarea | `TaskHandler` | 53 |
| N080 | Temporizador worker | `timer` | 59 |
| N081 | Exclusión tick concurrente | `ticking` | 60 |
| N082 | Parada worker | `stopping` | 61 |
| N083 | Cancelación activa | `AbortController` | 62 |
| N084 | Clave tarea compuesta | `activeKey` | 63 |
| N085 | Concurrencia máxima | `maxActive` | 67 |
| N086 | Reloj inyectable | `now` | 109 |
| N087 | Timeout tarea | `taskTimeoutMs` | 120 |
| N088 | Duración lease | `defaultLeaseMs` | 125 |
| N089 | Parada ordenada | `stop` | 180 |
| N090 | Tiempo drenaje | `WORKER_DRAIN_TIMEOUT_MS` | 187 |
| N091 | Cancelación por ámbito | `tenantId` | 206 |
| N092 | Cancelación unívoca | `matches.length` | 213 |
| N093 | Tick worker | `tick` | 215 |
| N094 | Empresa activa | `tenantActive` | 249 |
| N095 | Asignado activo | `assigneeActive` | 261 |
| N096 | Cuota propietario | `WORKER_MAX_PER_OWNER` | 273 |
| N097 | Espera aprobación | `waiting_approval` | 280 |
| N098 | Equidad propietario | `ownerCount` | 307 |
| N099 | Lote elegible | `20` | 310 |
| N100 | Selección tareas vencidas | `dueTasks` | 334 |
| N101 | Escaneo por empresa | `scanByStatusWithTenant` | 343 |
| N102 | Ámbito durable | `inRowTenant` | 355 |
| N103 | Ámbito requerido | `WORKER_DURABLE_SCOPE_REQUIRED` | 360 |
| N104 | Consistencia empresa tarea | `WORKER_TASK_TENANT_MISMATCH` | 363 |
| N105 | Lease esperado | `expected.leaseUntil` | 381 |
| N106 | Programación esperada | `expected.nextRunAt` | 382 |
| N107 | Techo recuperación | `reconciliationRequired` | 388 |
| N108 | Cola muerta | `DeadLetterQueue` | 397 |
| N109 | Adquisición condicional | `swapped` | 409 |
| N110 | Caché guardia | `GUARD_CACHE_MS` | 434 |
| N111 | Caché autorización | `AUTHZ_CACHE_MS` | 445 |
| N112 | Revalidación empresa | `tenantActive` | 455 |
| N113 | Revalidación asignado | `assigneeActive` | 458 |
| N114 | Abort guard | `controller.signal` | 466 |
| N115 | Validación lease | `latest.leaseId` | 470 |
| N116 | Caducidad lease | `currentLeaseUntil` | 477 |
| N117 | Autorización vigente | `authzAllowed` | 478 |
| N118 | Vinculación delegación | `WORKER_DELEGATION_BINDING_CHANGED` | 495 |
| N119 | Contador recuperación | `workerRecoveryFailures` | 498 |
| N120 | Actualización condicional | `LostLeaseError` | 506 |
| N121 | Ventana eventos repetidos | `60000` | 525 |
| N122 | Caché eventos acotada | `recentEvents` | 540 |
| N123 | Metadatos rol | `runMeta.roleId` | 589 |
| N124 | Metadatos runtime | `runMeta.runtimeId` | 590 |
| N125 | Metadatos entidad | `runMeta.entityId` | 591 |
| N126 | Exclusión renovación concurrente | `renewingLease` | 612 |
| N127 | Lease vencido | `held` | 624 |
| N128 | Renovación lease | `currentLeaseUntil` | 640 |
| N129 | Timeout ejecución | `TASK_TIMEOUT_MS` | 650 |
| N130 | Cancelación timeout | `abortCause` | 652 |
| N131 | Transición estado válida | `canTransitionTask` | 671 |

## SOP

Archivo: `apps/server/src/engine/sop-executor.ts`. Blob: `7740a6a821f792012ae89eb3755c276cb02a18ba`.

| ID | Concepto | Léxico técnico | Línea |
|---|---|---|---|
| N132 | Interpolación plantilla | `interpolate` | 35 |
| N133 | Referencia entrada | `task.input` | 39 |
| N134 | Acceso índice array | `path` | 44 |
| N135 | Interpolación profunda | `deepInterpolate` | 62 |
| N136 | Interpolación objetos | `Object.fromEntries` | 64 |
| N137 | Ejecutor SOP | `SOPExecutor` | 70 |
| N138 | Grafo empresarial | `BusinessGraph` | 74 |
| N139 | Máquinas estado | `StateMachineRegistry` | 75 |
| N140 | Modo ámbito | `capabilityScopeMode` | 76 |
| N141 | Runner capacidad | `CapabilityRunner` | 77 |
| N142 | Apertura turno SOP | `openSopTurn` | 85 |
| N143 | Pensamiento SOP | `writeSopThought` | 116 |
| N144 | Observación SOP | `observation` | 138 |
| N145 | Cierre turno SOP | `closeSopTurn` | 152 |
| N146 | Resultado turno | `outcome` | 170 |
| N147 | Ejecución SOP | `execute` | 178 |
| N148 | Identidad SOP | `state.sopId` | 181 |
| N149 | Existencia SOP | `SOP not found` | 183 |
| N150 | Rol usuario | `admin` | 193 |
| N151 | Lista SOP permitidos | `allowed` | 195 |
| N152 | SOP activo | `sop.active` | 202 |
| N153 | Versión almacenada | `storedVersion` | 206 |
| N154 | Herramientas desconocidas | `unknownTools` | 216 |
| N155 | Registro capacidades disponible | `SOP capability registry unavailable` | 225 |
| N156 | Allowlist no vacía | `allowedTools` | 228 |
| N157 | Herramienta permitida | `step.tool` | 231 |
| N158 | Profundidad SOP anidado | `stack.length` | 242 |
| N159 | Prevención ciclo SOP | `Set(stack)` | 244 |
| N160 | Digest procedimiento fijado | `procedureDigest` | 254 |
| N161 | Checkpoint índice válido | `stepIndex` | 257 |
| N162 | Plan checkpoint consistente | `task.plan` | 259 |
| N163 | Revisión fijada | `pinnedRevision` | 264 |
| N164 | Publicación patrón unívoca | `SOP_PATTERN_PUBLICATION_AMBIGUOUS` | 276 |
| N165 | Catálogo requerido | `SOP_CAPABILITY_REGISTRY_REQUIRED` | 278 |
| N166 | Fence admisión | `SOP_ADMISSION_FENCE_REQUIRED` | 279 |
| N167 | Revisión capacidad | `SOP_CAPABILITY_REVISION_CHANGED` | 283 |
| N168 | Fence checkpoint | `SOP_CHECKPOINT_FENCE_REQUIRED` | 285 |
| N169 | Publicación fijada | `SOP_PATTERN_PUBLICATION_CHANGED` | 288 |
| N170 | Validación patrón procedimiento | `assertPatternProcedure` | 290 |
| N171 | Definición vigente | `SOP_DEFINITION_CHANGED` | 293 |
| N172 | Principal estable | `SOP_PRINCIPAL_CHANGED` | 296 |
| N173 | Gobernanza principal | `SOP_PRINCIPAL_DENIED` | 299 |
| N174 | Rol vigente | `SOP_ROLE_DENIED` | 304 |
| N175 | Revalidación publicación | `publicationDigest` | 308 |
| N176 | Capacidad disponible | `SOP_CAPABILITY_UNAVAILABLE` | 312 |
| N177 | Adaptador gobernado | `isGovernedSopAdapter` | 313 |
| N178 | Política herramienta | `SOP_TOOL_DENIED` | 318 |
| N179 | Adaptador skill gobernado | `SOP_GOVERNED_SKILL_ADAPTER_REQUIRED` | 324 |
| N180 | Preparación skill | `ensureSkill` | 353 |
| N181 | Revalidación paso | `assertCurrent` | 360 |
| N182 | Condición paso | `step.when` | 384 |
| N183 | Exclusión salto si espera | `pendingInputStepId pendingApprovalStepId` | 391 |
| N184 | Código solo gobernado | `CODE_RUN_GOVERNED_ONLY` | 423 |
| N185 | Espera código | `code_await` | 427 |
| N186 | Checkpoint espera | `awaited.patch` | 429 |
| N187 | Reintento seguro | `runtimeFailureDisposition` | 455 |
| N188 | Reprogramación | `nextRunAt` | 457 |

## Backup

Archivo: `apps/server/src/backup.ts`. Blob: `da16bfc6a408d7607477a28ca82b38ec689ed68f`.

| ID | Concepto | Léxico técnico | Línea |
|---|---|---|---|
| N189 | Opciones backup | `BackupOptions` | 10 |
| N190 | Resultado backup | `BackupResult` | 20 |
| N191 | Detección modo base | `databaseMode` | 33 |
| N192 | Modo embebido sin URL | `embedded` | 38 |
| N193 | Distinción local externo | `external` | 42 |
| N194 | Tamaño directorio | `dirSize` | 48 |
| N195 | Retención copias | `pruneOld` | 59 |
| N196 | Retención desactivada | `retentionDays` | 60 |
| N197 | Manifiesto requerido | `manifestPath` | 67 |
| N198 | Corte temporal | `cutoff` | 71 |
| N199 | Ejecución copia | `runBackup` | 82 |
| N200 | Fuente existente | `existsSync` | 86 |
| N201 | Omisión ruta ausente | `existsSync` | 106 |
| N202 | Rama base externa | `database.mode` | 131 |
| N203 | Recibo copia | `outDir createdAt bytes pruned` | 145 |
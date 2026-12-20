# MT07 — Dependencias y coherencia transversal
Complemento obligatorio del plan. Inspección estática dcc97e7a; NOT_RUN. Matriz inicial de contratos, no grafo exhaustivo de imports.
## Matriz de impacto
Contrato | Fuente | Consumidores a verificar | MC propietaria | Regresión
---|---|---|---|---
Identidad y ámbito | tenant-principal.ts, tenant-scope.ts, engine/tenant-records.ts | app.ts, db-tenant.ts, authz/PDP, workers, cognition context, archivos, integraciones | 004/009 | R01–R08
Store y transacción | db.ts, db-tenant.ts, db-rls.ts | todos los productores/consumidores records, migraciones, maintenance, eventos | 002–005 | R01,R03–R08
Autoridad | packages/domain/src/operation-proposal.ts, kernel-contracts.ts; engine/authority/gate.ts, policy.ts | operations.ts, procedure.ts, capability-runner.ts, worker.ts, app.ts, aprobaciones y UI | 013 | R02,R03,R07
Ejecución | engine/authority/operations.ts, engine/execution/capability-runner.ts, outcome.ts | TaskWorker, SOP, adaptadores, reconciliación, proyecciones y UI | 008/014/016 | R03,R06,R08
Cognición | packages/domain/src/cognition-v2.ts; engine/cognition/v2/context.ts, storage.ts | ContextServingFacade, CognitiveProjectionStore, LongitudinalMemory, RuntimeOutcomeProjector, FeedbackScoring, RAG, CardDeliveryLedger | 011/012 | R02,R04,R05
Eventos y cursores | engine/events, cognition/v2/storage.ts | journal, proyecciones, auditoría, replay, observatorio | 003/012/013 | R03,R05,R06
Conversación | packages/domain/src/transversal.ts | orchestrator, thread, bridge, delivery, human-channel, hooks y presentación | 010 | R02,R03
Documentos | files.ts, metadata records, file-import-intents | RAG, descarga, backup, restore, UX | 011/018 | R04,R06
Operación | index.ts, worker-entry.ts, cognition-worker-entry.ts, backup-maintenance.ts | readiness, pools, guard, scheduler, restore y shutdown | 007/008/018 | R06,R08
Negocio | engine/business.ts, engine/business/graph.ts, SOPs | business DB, resolver, triggers, API, workspaces | 015 | R03,R07
## Dependencias de ejecución
MC001 es gate de entrada para todos. 002–004 fijan contratos; 005–008 optimizan sin romperlos. 009–012 cierran persistencia funcional; 013–016 autoridad y efectos; 017–020 compatibilidad y aceptación. Orden lineal, no paralelizar commits de implementación. La propiedad indica responsable del objetivo, no exclusividad de archivos: si MC003 modifica un contrato consumido por MC014, MC003 adapta y prueba MC014 inmediatamente. No esperar al turno propietario.
## Reglas de impacto
Antes de editar un símbolo compartido, extraer referencias TypeScript y usos dinámicos (strings, SQL, eventos, rutas, config), contratos Zod, scripts, tests y UI; registrar consumidores directos y transitivos relevantes. Comparar schema/owner/idempotency/digest/orden/errores/flags antes y después. Para cada consumidor: adaptado, compatible probado o no aplicable con evidencia. Prohibido dejar adaptaciones pendientes. Si el cambio excede el objetivo, reducir alcance o bloquear y pedir decisión; no crear rama paralela.
## Acoplamientos críticos comprobados por imports
AuthorityGate consume operationProposalSchema y PolicyContext; OperationExecutor consume procedureSchema, operationProposalSchema, CapabilityRunner y TaskContext; CapabilityRunner consume capabilityContractSchema, ExecutionContext, outcome y digest de cognition/storage. ContextServingFacade consume schemas cognition-v2, currentTenantScope, CognitiveProjectionStore, LongitudinalMemory, RuntimeOutcomeProjector y FeedbackScoring. TenantScopedStore consume Store, withTenantRls y currentTenantScope. No confundir dependencia de digest con autoridad cognitiva; no mover responsabilidades solo para limpiar imports.
## Gate de coherencia
En cada MC: diff de contratos públicos, matriz de consumidores actualizada, pruebas de rutas afectadas, compatibilidad de datos previos, controles negativos y presupuestos. Cada checkpoint verifica que ninguna API, tabla, evento o estado nuevo carezca de productor, consumidor autorizado y política de recuperación. Si no hay consumidor activo, justificar explícitamente. Ningún test de referencia sustituye montaje real. MC020 no admite pendientes de integración.

## Ajuste final
Base e51d469f80ed63cc7873d0e4e0a45935da173b39, código b62bd4f7c9d168415fa73050b0a2ed698056a105. MC001 acotado a censo, asignación de IDs y baseline ejecutada (Hola: consultas, filas, bytes, inferencias; volumen propio fijo y ajeno creciente). Investigación exhaustiva en MC responsable. Regresiones Termux desde MC001; CAS/transacciones requieren claims, recibos y replay en MC003. OPPO físico aplazado. MT08 no requerido.

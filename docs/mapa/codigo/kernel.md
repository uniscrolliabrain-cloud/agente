<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Kernel

Turnos, pensamientos, atención y registro inalterable. 55 archivos, 6045 líneas. [Volver al mapa](../../CODIGO.md).

## apps/server/src/kernel

Kernel: turnos, pensamientos, autoría y registro inalterable.

- [index.ts](../../../apps/server/src/kernel/index.ts) · 173 líneas · lo usan 9 · 12 pruebas — Entrada pública del kernel.
- [kernel.ts](../../../apps/server/src/kernel/kernel.ts) · 553 líneas · lo usan 14 · 3 pruebas — El kernel: abre un turno, lo cierra y consolida lo pensado. Dentro: `Kernel`, `KernelDeps`.
- [lifecycle.ts](../../../apps/server/src/kernel/lifecycle.ts) · 152 líneas · lo usa app.ts · 1 prueba — Contrato de ciclo de vida del kernel. Dentro: `checkKernelHealth`, `initKernel`, `closeKernel`, `KernelHealth`, `KernelLifecycleReport`.
- [personas-bootstrap.ts](../../../apps/server/src/kernel/personas-bootstrap.ts) · 229 líneas · lo usan 2 · 2 pruebas — Registra a los profesionales en el kernel. Dentro: `wirePersonaBootstrap`, `loadInstalledPersonas`, `refreshInstalledPersona`, `clientsDirFrom`, `createPersonaActivationReconciler`.
- [snapshot.ts](../../../apps/server/src/kernel/snapshot.ts) · 163 líneas · lo usa kernel-routes.ts · 1 prueba — Exporta e importa el grafo de pensamientos de una empresa. Dentro: `KERNEL_SNAPSHOT_VERSION`, `KERNEL_SNAPSHOT_MAX_TURNS`, `snapshotContentHash`, `exportKernelSnapshot`, `SnapshotImportError`.

## apps/server/src/kernel/audit

Registro inalterable.

- [entry.ts](../../../apps/server/src/kernel/audit/entry.ts) · 65 líneas · lo usan 4 — Forma de una anotación del registro inalterable. Dentro: `auditActionSchema`, `auditEntrySchema`, `AuditAction`, `AuditEntry`.
- [in-memory-store.ts](../../../apps/server/src/kernel/audit/in-memory-store.ts) · 118 líneas · lo usa index.ts — Registro inalterable en memoria. Dentro: `InMemoryAuditStore`.
- [store-store.ts](../../../apps/server/src/kernel/audit/store-store.ts) · 311 líneas · lo usan 3 · 3 pruebas — Registro inalterable en base de datos, con cada anotación encadenada a la anterior. Dentro: `StoreAuditStore`.
- [store.ts](../../../apps/server/src/kernel/audit/store.ts) · 23 líneas · lo usan 4 — Contrato del registro inalterable. Dentro: `AuditAppendInput`, `AuditStore`.

## apps/server/src/kernel/authors

Quién escribe pensamientos: Fast, Slow y los demás.

- [fast-author.ts](../../../apps/server/src/kernel/authors/fast-author.ts) · 103 líneas · lo usa index.ts — Guarda en el grafo la respuesta rápida. Dentro: `FastAuthor`, `FastAuthorDeps`, `FastAuthorWriteInput`.
- [index.ts](../../../apps/server/src/kernel/authors/index.ts) · 5 líneas · lo usa index.ts — Reúne a los autores del kernel.
- [slow-author.ts](../../../apps/server/src/kernel/authors/slow-author.ts) · 160 líneas · lo usan 2 — Guarda en el grafo el análisis lento y avisa de su progreso. Dentro: `SlowAuthor`, `SlowAuthorDeps`, `SlowAuthorWriteInput`.
- [user-author.ts](../../../apps/server/src/kernel/authors/user-author.ts) · 69 líneas · lo usa index.ts — Guarda en el grafo el mensaje de la persona. Dentro: `UserAuthor`, `UserAuthorDeps`, `UserAuthorWriteInput`.

## apps/server/src/kernel/cognition

Paso de los pensamientos a tarjetas.

- [capture.ts](../../../apps/server/src/kernel/cognition/capture.ts) · 64 líneas · lo usan 2 — Convierte lo que piensa Slow en una tarjeta. Dentro: `captureSlowCognition`, `CaptureSlowCognitionDeps`, `CaptureSlowCognitionInput`, `CaptureSlowCognitionResult`.
- [card-builder.ts](../../../apps/server/src/kernel/cognition/card-builder.ts) · 109 líneas · lo usan 2 — Convierte un pensamiento en tarjeta. Dentro: `buildCognitionCard`, `BuildCognitionCardInput`.
- [card-store.ts](../../../apps/server/src/kernel/cognition/card-store.ts) · 228 líneas · lo usan 7 — Guarda y recupera tarjetas. Dentro: `rankCognitionCards`, `CognitionCardStore`, `CognitionCardPersistence`, `CognitionCardPendingOptions`, `CognitionCardSaveResult`.
- [cycle.ts](../../../apps/server/src/kernel/cognition/cycle.ts) · 129 líneas · lo usa events.ts · 1 prueba — Un ciclo de la mente: percibir, atender, decidir, actuar, reflexionar y consolidar. Dentro: `COGNITION_PHASES`, `runCognitionCycle`, `CognitionPhase`, `CognitionPhaseMark`, `CognitionObservationInput`.

## apps/server/src/kernel/config

Configuración de modelos por empresa.

- [database-resolver.ts](../../../apps/server/src/kernel/config/database-resolver.ts) · 142 líneas · lo usa index.ts — Configuración de modelos desde Supabase. Sin conectar. Dentro: `DatabaseTenantConfigResolver`, `SupabasePort`.
- [env-resolver.ts](../../../apps/server/src/kernel/config/env-resolver.ts) · 137 líneas · lo usa index.ts · 4 pruebas — Lee la configuración de modelos de cada empresa. Dentro: `EnvTenantConfigResolver`.
- [provider-spec.ts](../../../apps/server/src/kernel/config/provider-spec.ts) · 19 líneas · lo usan 3 · 1 prueba — Datos de un proveedor de modelos. Dentro: `providerSpecSchema`, `ProviderSpec`.
- [tenant-config.ts](../../../apps/server/src/kernel/config/tenant-config.ts) · 57 líneas · lo usan 9 · 1 prueba — Configuración de cada empresa: modelo, capacidades y tiempos. Dentro: `tenantCapabilitiesSchema`, `tenantConfigSchema`, `TenantCapabilities`, `TenantConfig`, `TenantConfigResolver`.

## apps/server/src/kernel/context

Identidad de cada operación.

- [kernel-context.ts](../../../apps/server/src/kernel/context/kernel-context.ts) · 41 líneas · lo usan 15 — Quién hace cada operación del kernel y en qué empresa. Dentro: `kernelRoleSchema`, `kernelContextSchema`, `systemContext`, `KernelRole`, `KernelContext`.

## apps/server/src/kernel/cromos

Cromos: recuerdos visuales de la mente.

- [cromo.ts](../../../apps/server/src/kernel/cromos/cromo.ts) · 16 líneas · lo usa index.ts — Cromo: idea de recuerdo visual. Sin conectar, guardado para el futuro. Dentro: `cromoSchema`, `Cromo`.

## apps/server/src/kernel/cromos/logic

Reglas de los cromos.

- [axioms.ts](../../../apps/server/src/kernel/cromos/logic/axioms.ts) · 18 líneas · lo usa index.ts — Reglas de los cromos. Sin conectar. Dentro: `LOGIC_AXIOMS`, `checkContradiction`.

## apps/server/src/kernel/cromos/physics

Movimiento de los cromos.

- [field.ts](../../../apps/server/src/kernel/cromos/physics/field.ts) · 16 líneas · lo usa index.ts — Movimiento de los cromos. Sin conectar. Dentro: `fieldEnergy`, `isHighEnergy`.

## apps/server/src/kernel/graph

Grafo de pensamientos de cada turno.

- [attention.ts](../../../apps/server/src/kernel/graph/attention.ts) · 121 líneas · lo usan 5 · 1 prueba — Puntúa la atención de un pensamiento. Dentro: `topMatched`, `totalAttention`, `normalizedWeights`, `matchScore`, `isFocusedOn`.
- [consolidate.ts](../../../apps/server/src/kernel/graph/consolidate.ts) · 182 líneas · lo usan 3 · 2 pruebas — Junta pensamientos repetidos y detecta contradicciones. Dentro: `thoughtContentKey`, `consolidate`, `DuplicateGroup`, `ContradictionPair`, `ConsolidationResult`.
- [in-memory-store.ts](../../../apps/server/src/kernel/graph/in-memory-store.ts) · 132 líneas · lo usa index.ts · 1 prueba — Guarda turnos y pensamientos en memoria. Dentro: `InMemoryTurnStore`.
- [port.ts](../../../apps/server/src/kernel/graph/port.ts) · 28 líneas · lo usan 2 — Contrato entre el kernel y el grafo de la empresa. Dentro: `GraphNode`, `GraphTimelineEntry`, `GraphPort`.
- [progress.ts](../../../apps/server/src/kernel/graph/progress.ts) · 78 líneas · lo usan 5 · 2 pruebas — Avisos de progreso del análisis lento. Dentro: `progressKindSchema`, `progressEventSchema`, `progressStep`, `partialResult`, `readyResult`.
- [promote.ts](../../../apps/server/src/kernel/graph/promote.ts) · 335 líneas · lo usan 3 · 1 prueba — Decide adónde va cada pensamiento: respuesta, memoria, grafo, registro o nada. Dentro: `Promoter`, `PromotionDeps`, `PromotionCounts`, `PromotionDestination`, `PromotionDecision`.
- [rules.ts](../../../apps/server/src/kernel/graph/rules.ts) · 165 líneas · lo usan 2 · 1 prueba — Reglas explicitas de promocion. Dentro: `RULES`, `classify`, `checkTenant`, `classifyWithTenant`, `PromotionRule`.
- [store-store.ts](../../../apps/server/src/kernel/graph/store-store.ts) · 407 líneas · lo usa index.ts · 3 pruebas — Guarda turnos y pensamientos en base de datos, por empresa. Dentro: `StoreTurnStore`, `StorePort`.
- [store.ts](../../../apps/server/src/kernel/graph/store.ts) · 41 líneas · lo usan 5 — Contrato para guardar turnos y pensamientos. Dentro: `TurnStore`, `SnapshotImportCounts`.
- [thought.ts](../../../apps/server/src/kernel/graph/thought.ts) · 240 líneas · lo usan 23 · 5 pruebas — Forma de un pensamiento y su atención. Dentro: `attentionAuthorSchema`, `attentionScopeSchema`, `matchReasonSchema`, `ignoreReasonSchema`, `thoughtRoleSchema`.
- [turn.ts](../../../apps/server/src/kernel/graph/turn.ts) · 41 líneas · lo usan 10 — Vida de un turno, de que se abre a que se cierra. Dentro: `turnCloseReasonSchema`, `turnStatusSchema`, `turnClosedBySchema`, `turnSchema`, `TurnStatus`.
- [views.ts](../../../apps/server/src/kernel/graph/views.ts) · 56 líneas · lo usa index.ts — Vistas del grafo de un turno: lectura rápida y calculada.

## apps/server/src/kernel/observers

Vigilancia y presentación de un turno.

- [meta.ts](../../../apps/server/src/kernel/observers/meta.ts) · 184 líneas · lo usan 6 · 3 pruebas — Reglas que vigilan cómo va un turno. Dentro: `metaRuleSchema`, `metaHintSchema`, `MetaRule`, `MetaHint`, `MetaInput`.
- [presenter-sse.ts](../../../apps/server/src/kernel/observers/presenter-sse.ts) · 40 líneas · lo usa conversation.ts — Lleva a la pantalla lo que cuenta el presentador. Dentro: `presenterTurnToSse`, `PresenterSseResult`.
- [presenter.ts](../../../apps/server/src/kernel/observers/presenter.ts) · 170 líneas · lo usan 2 — Decide qué contar al usuario. Dentro: `Presenter`, `PresenterDeps`, `Presentation`.

## apps/server/src/kernel/subscribers

Quién escucha al kernel.

- [audit-consumer.ts](../../../apps/server/src/kernel/subscribers/audit-consumer.ts) · 46 líneas · lo usan 3 · 1 prueba — Indice de auditoria global por tenant. Dentro: `projectKernelAuditEvent`, `startKernelAuditConsumer`.
- [bus-emitter.ts](../../../apps/server/src/kernel/subscribers/bus-emitter.ts) · 80 líneas · lo usan 2 — Publica en el bus lo que pasa en el kernel. Dentro: `KernelBusEmitter`.
- [events.ts](../../../apps/server/src/kernel/subscribers/events.ts) · 149 líneas · lo usan 2 · 1 prueba — Avisos propios del kernel. Dentro: `startKernelEventSubscriber`.
- [index.ts](../../../apps/server/src/kernel/subscribers/index.ts) · 14 líneas · ningún archivo lo importa — Lista de quienes escuchan al kernel.
- [metrics-consumer.ts](../../../apps/server/src/kernel/subscribers/metrics-consumer.ts) · 37 líneas · lo usan 2 — Métricas del kernel por empresa. Dentro: `startKernelMetricsConsumer`.
- [notifications-consumer.ts](../../../apps/server/src/kernel/subscribers/notifications-consumer.ts) · 56 líneas · lo usan 3 · 1 prueba — Notificaciones globales por tenant. Dentro: `projectKernelNotificationEvent`, `startKernelNotificationsConsumer`.
- [status.ts](../../../apps/server/src/kernel/subscribers/status.ts) · 29 líneas · lo usan 2 — Estado de los que escuchan. Dentro: `kernelSubscriberStatus`, `KernelSubscriberStatus`.
- [thought-consumer.ts](../../../apps/server/src/kernel/subscribers/thought-consumer.ts) · 47 líneas · lo usan 2 · 1 prueba — Índice de pensamientos por empresa. Dentro: `startKernelThoughtConsumer`.
- [thought-index-query.ts](../../../apps/server/src/kernel/subscribers/thought-index-query.ts) · 49 líneas · lo usa index.ts · 1 prueba — Consulta ese índice. Dentro: `KernelThoughtIndex`, `IndexedThought`.
- [turn-consumer.ts](../../../apps/server/src/kernel/subscribers/turn-consumer.ts) · 33 líneas · lo usan 2 · 1 prueba — Índice de turnos por empresa. Dentro: `startKernelTurnConsumer`.
- [turn-index-query.ts](../../../apps/server/src/kernel/subscribers/turn-index-query.ts) · 50 líneas · lo usan 2 · 1 prueba — Consulta ese índice. Dentro: `KernelTurnIndex`, `IndexedTurn`.

## apps/server/src/kernel/tenancy

Separación por empresa dentro del kernel.

- [database-resolver.ts](../../../apps/server/src/kernel/tenancy/database-resolver.ts) · 86 líneas · lo usa index.ts — Empresa de cada usuario desde Supabase. Sin conectar. Dentro: `DatabaseTenantResolver`, `SupabasePort`.
- [default-resolver.ts](../../../apps/server/src/kernel/tenancy/default-resolver.ts) · 17 líneas · lo usan 3 — Resuelve siempre la misma empresa, para instalaciones de una sola. Dentro: `DEFAULT_TENANT_ID`, `DefaultTenantResolver`.
- [resolver.ts](../../../apps/server/src/kernel/tenancy/resolver.ts) · 10 líneas · lo usan 5 — Contrato: de qué empresa es cada usuario. Dentro: `TenantResolver`.
- [service-resolver.ts](../../../apps/server/src/kernel/tenancy/service-resolver.ts) · 22 líneas · lo usa index.ts — Averigua la empresa preguntando al servicio de empresas. Dentro: `ServiceTenantResolver`.

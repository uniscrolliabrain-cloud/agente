<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Agentes y conversación

Los profesionales, sus sprints, el cambio de interlocutor y la voz. 65 archivos, 6439 líneas. [Volver al mapa](../../CODIGO.md).

## apps/server/src/engine/actors

Personas y profesionales como actores de la empresa.

- [service.ts](../../../apps/server/src/engine/actors/service.ts) · 84 líneas · lo usan 2 — Averigua qué persona o agente hay detrás de una sesión verificada. Dentro: `ActorService`, `ActorServiceDeps`.

## apps/server/src/engine/agents

Ejecución y gobierno de los agentes.

- [governance.ts](../../../apps/server/src/engine/agents/governance.ts) · 71 líneas · lo usan 3 · 3 pruebas — Decide si un rol puede hacer una acción y lo deja apuntado. Dentro: `AgentGovernance`, `GovernanceDecision`.
- [runtime.ts](../../../apps/server/src/engine/agents/runtime.ts) · 169 líneas · lo usan 2 · 1 prueba — Da identidad a cada ejecución de un agente mientras dura. Dentro: `AgentRuntimeManager`, `EphemeralRuntime`.

## apps/server/src/engine/agents/personas

Los profesionales: ficha, historia, recuerdos, activación y sprints.

- [activation.ts](../../../apps/server/src/engine/agents/personas/activation.ts) · 267 líneas · lo usan 4 — Activa y desactiva a un profesional ya publicado, con aprobación. Dentro: `createActorActivationApprovalVerifier`, `prepareActorActivationApproval`, `activatePublishedActor`, `activateActorWithApproval`, `decideActorActivationApproval`.
- [activity.ts](../../../apps/server/src/engine/agents/personas/activity.ts) · 85 líneas · lo usan 3 · 2 pruebas — Actividad de cada profesional. Dentro: `activityForPersona`, `ActivityKind`, `AgentActivityEntry`.
- [actor-knowledge.ts](../../../apps/server/src/engine/agents/personas/actor-knowledge.ts) · 161 líneas · lo usan 8 · 2 pruebas — Lee la ficha publicada de un profesional y sus referencias. Dentro: `actorProfessionalContext`, `readPublishedActorProfessionalContext`, `resolvePublishedKnowledgeReferences`.
- [bootstrap.ts](../../../apps/server/src/engine/agents/personas/bootstrap.ts) · 51 líneas · lo usan 2 · 1 prueba — Carga los profesionales desde disco al arrancar. Dentro: `bootstrapPersonas`, `bootstrapAllPersonas`, `BootstrapResult`.
- [company-brief.ts](../../../apps/server/src/engine/agents/personas/company-brief.ts) · 106 líneas · lo usan 5 · 1 prueba — Lo que la dirección cuenta en Mi Empresa llega a todos los agentes. Dentro: `NOTEBOOK_KIND`, `COMPANY_BRIEF_KIND`, `FOCUS`, `companyPage`, `readCompanyBrief`.
- [conversation-profile.ts](../../../apps/server/src/engine/agents/personas/conversation-profile.ts) · 50 líneas · lo usan 6 · 1 prueba — Nombre y presentación del profesional en una conversación. Dentro: `conversationProfile`, `authorizedConversationProfile`, `renderConversationProfile`.
- [index.ts](../../../apps/server/src/engine/agents/personas/index.ts) · 31 líneas · lo usa app.ts — Entrada del módulo de profesionales.
- [loader.ts](../../../apps/server/src/engine/agents/personas/loader.ts) · 140 líneas · lo usan 2 · 1 prueba — Lee las fichas de `clientes/*/personas`. Dentro: `loadPersonaFile`, `loadStatsFile`, `listPersonaDirs`, `loadTenantPersonas`, `LoadedTenant`.
- [node.ts](../../../apps/server/src/engine/agents/personas/node.ts) · 61 líneas · lo usan 2 — Carga las relaciones de un profesional en el grafo. Dentro: `loadAgentNode`.
- [organization-instances.ts](../../../apps/server/src/engine/agents/personas/organization-instances.ts) · 67 líneas · solo lo usan pruebas · 2 pruebas — Lee qué profesionales de la organización están activos. Dentro: `readOrganizationInstances`.
- [professional-brief.ts](../../../apps/server/src/engine/agents/personas/professional-brief.ts) · 154 líneas · lo usan 24 · 11 pruebas — Lo que un profesional sabe de sí mismo: su historia validada, su día, sus procedimientos y su trabajo registrado. Dentro: `PROFESSIONALS`, `governedId`, `identitiesOf`, `professionalOf`, `talkIdOf`.
- [professional-days.ts](../../../apps/server/src/engine/agents/personas/professional-days.ts) · 71 líneas · lo usan 12 · 2 pruebas — Lo que cada profesional quiere conseguir en cada jornada, escrito por el fundador antes de que ocurra. Dentro: `DAYS_KIND`, `DAYS_MAX`, `parseStoryDay`, `isDay`, `storyDayOn`.
- [professional-memories.ts](../../../apps/server/src/engine/agents/personas/professional-memories.ts) · 163 líneas · lo usan 5 · 3 pruebas — Lo que el runtime hizo en un sprint queda como recuerdo del profesional. Dentro: `MEMORIES_KIND`, `sprintMemoryId`, `saveSprintMemory`, `listSprintMemories`, `VIVIDO_KIND`.
- [professional-sprints.ts](../../../apps/server/src/engine/agents/personas/professional-sprints.ts) · 55 líneas · lo usan 10 · 7 pruebas — El plan de cada profesional como grafo: qué sprint necesita qué, de quién lo recibe y a quién se lo pasa. Dentro: `SPRINTS_KIND`, `SPRINT_PEOPLE`, `sprintRuntimeEnabled`, `archivedSprint`, `renderSprints`.
- [registry.ts](../../../apps/server/src/engine/agents/personas/registry.ts) · 196 líneas · lo usan 21 · 14 pruebas — Lista en memoria de los profesionales de cada empresa. Dentro: `PersonaRegistry`, `PersonaActivation`, `PersonaWorkBlock`, `PersonaWorkDecision`.
- [resolver.ts](../../../apps/server/src/engine/agents/personas/resolver.ts) · 84 líneas · lo usan 3 — Prepara nombre, cara y tono de un profesional. Dentro: `defaultState`, `resolveSkin`, `resolveAllSkins`, `ResolveSkinOptions`.
- [routes.ts](../../../apps/server/src/engine/agents/personas/routes.ts) · 294 líneas · lo usa app.ts · 3 pruebas — Rutas de los profesionales: lista, detalle y actividad. Dentro: `personasRoutes`, `PersonaRoutesDeps`.
- [screen-reader.ts](../../../apps/server/src/engine/agents/personas/screen-reader.ts) · 110 líneas · lo usa cognition-v2-routes.ts · 1 prueba — Prepara la ficha de un profesional para enseñarla en pantalla. Dentro: `actorScreenIdSchema`, `projectActorScreen`, `ActorScreenReader`.
- [sprint-model.ts](../../../apps/server/src/engine/agents/personas/sprint-model.ts) · 116 líneas · lo usa sprint-runtime.ts · 1 prueba — Los dos pasos de modelo de un sprint (preparar y revisar) usan una entrada propia en modelos.ts. Dentro: `resetSprintModelState`, `sprintFreeExhausted`, `runSprintJson`, `sprintModelNames`, `SprintModelOptions`.
- [sprint-proposals.ts](../../../apps/server/src/engine/agents/personas/sprint-proposals.ts) · 196 líneas · lo usan 8 · 5 pruebas — El profesional propone cambios en el plan y la persona decide. Dentro: `SPRINT_PROPOSALS_KIND`, `agendaIdOf`, `sprintDate`, `changeSchema`, `planChanges`.
- [sprint-report.ts](../../../apps/server/src/engine/agents/personas/sprint-report.ts) · 86 líneas · lo usan 3 · 1 prueba — Esquema estricto del informe de un sprint y comprobación determinista. Dentro: `SPRINT_REPORT_LIMITS`, `sprintReportSchema`, `fitSprintReport`, `parseSprintReport`, `findActionClaim`.
- [sprint-runtime.ts](../../../apps/server/src/engine/agents/personas/sprint-runtime.ts) · 221 líneas · lo usan 3 · 2 pruebas — Piezas del sprint que usa el ejecutor de SOPs y el planificador: reunir contexto del plan y del oficio, prompts de los dos pasos de modelo, comprobación y guardado del informe y del recuerdo. Dentro: `dayOf`, `minutesOfTime`, `findSprintPlan`, `readSprintContext`, `buildSprintPreparationPrompt`.
- [sprint-schedule.ts](../../../apps/server/src/engine/agents/personas/sprint-schedule.ts) · 69 líneas · lo usa service.ts · 2 pruebas — Qué sprints tocan ahora según el plan guardado y el reloj de la agenda (día y hora locales del proceso, Canarias). Dentro: `dueSprints`, `DueSprint`.
- [sprint-sop.ts](../../../apps/server/src/engine/agents/personas/sprint-sop.ts) · 48 líneas · lo usan 4 · 2 pruebas — Procedimiento nativo para cualquier sprint. Lo particular llega del plan guardado (`professional-sprints`), no se escribe en 784 archivos. Dentro: `SPRINT_SOP_ID`, `SPRINT_TOOLS`, `SPRINT_SOP`, `isSprintTask`, `ensureSprintSop`.
- [stats.ts](../../../apps/server/src/engine/agents/personas/stats.ts) · 98 líneas · lo usan 2 · 1 prueba — Cifras de un profesional con datos reales. Dentro: `computeStats`.
- [team-tool.ts](../../../apps/server/src/engine/agents/personas/team-tool.ts) · 36 líneas · lo usa app.ts · 1 prueba — Quién hay en el equipo, de qué sabe, en qué está hoy y qué ha terminado. Dentro: `teamToolset`.
- [types.ts](../../../apps/server/src/engine/agents/personas/types.ts) · 76 líneas · lo usan 3 — Tipos del módulo de profesionales. Dentro: `AgentState`, `AgentSkin`, `AgentNode`, `PersonaBundle`.
- [work-name.ts](../../../apps/server/src/engine/agents/personas/work-name.ts) · 14 líneas · lo usan 3 · 1 prueba — Nombre con el que se llama a un profesional, por ejemplo Gonzo para quien se publicó como Lucas. Dentro: `withWorkName`, `formerNames`.

## apps/server/src/engine/assignments

Encargos: una forma común para tareas, aprobaciones, objetivos y monitores.

- [registry.ts](../../../apps/server/src/engine/assignments/registry.ts) · 36 líneas · lo usan 2 · 4 pruebas — Elige cómo leer un encargo según su tipo. Dentro: `AssignmentRegistry`, `defaultAssignmentRegistry`.
- [routes.ts](../../../apps/server/src/engine/assignments/routes.ts) · 67 líneas · lo usa app.ts · 1 prueba — Rutas de los encargos. Dentro: `assignmentsRoutes`, `AssignmentRoutesDeps`.
- [service.ts](../../../apps/server/src/engine/assignments/service.ts) · 88 líneas · lo usan 4 · 3 pruebas — Crea encargos y los pasa a otro, con permiso. Dentro: `AssignmentService`, `AssignmentServiceDeps`.

## apps/server/src/engine/assignments/adapters

Cada tipo de encargo, llevado a la forma común.

- [approval-adapter.ts](../../../apps/server/src/engine/assignments/adapters/approval-adapter.ts) · 56 líneas · lo usa registry.ts · 1 prueba — Presenta una aprobación como encargo. Dentro: `createApprovalAdapter`.
- [goal-adapter.ts](../../../apps/server/src/engine/assignments/adapters/goal-adapter.ts) · 48 líneas · lo usa registry.ts · 1 prueba — Presenta un objetivo antiguo como encargo. Dentro: `createGoalAdapter`.
- [monitor-adapter.ts](../../../apps/server/src/engine/assignments/adapters/monitor-adapter.ts) · 53 líneas · lo usa registry.ts · 1 prueba — Presenta un monitor como encargo. Dentro: `createMonitorAdapter`.
- [sop-adapter.ts](../../../apps/server/src/engine/assignments/adapters/sop-adapter.ts) · 54 líneas · lo usa registry.ts · 1 prueba — Presenta un procedimiento como encargo. Dentro: `createSopAdapter`.
- [task-adapter.ts](../../../apps/server/src/engine/assignments/adapters/task-adapter.ts) · 113 líneas · lo usa registry.ts · 1 prueba — Presenta una tarea como encargo. Dentro: `createTaskAdapter`.

## apps/server/src/engine/handoff

Pasar un trabajo de un agente a otro.

- [service.ts](../../../apps/server/src/engine/handoff/service.ts) · 60 líneas · lo usan 2 — Pasa un trabajo de un rol a otro. Dentro: `HandoffService`.

## apps/server/src/engine/transversal

Conversar con varias personas y profesionales en un mismo hilo.

- [compose.ts](../../../apps/server/src/engine/transversal/compose.ts) · 241 líneas · lo usan 2 · 1 prueba — Une las piezas del cambio de interlocutor con la mente V2. Dentro: `transversalTenants`, `installTransversal`, `TransversalRuntime`, `TransversalDependencies`.
- [ports.ts](../../../apps/server/src/engine/transversal/ports.ts) · 161 líneas · lo usan 13 · 7 pruebas — Contratos entre las piezas del cambio de interlocutor. Dentro: `InterlocutorDirectory`, `IntentClassifier`, `TransferAuthority`, `ThreadInterlocutorStore`, `ContextBridgeBuilder`.
- [rls.ts](../../../apps/server/src/engine/transversal/rls.ts) · 26 líneas · lo usan 5 · 1 prueba — Separa las tablas de estas conversaciones por empresa. Dentro: `TRANSVERSAL_TABLES`, `tenantPolicy`, `applyTenantPolicy`.

## apps/server/src/engine/transversal/authority

Autorizar el cambio de interlocutor.

- [decision-store.ts](../../../apps/server/src/engine/transversal/authority/decision-store.ts) · 40 líneas · lo usa compose.ts — Guarda quién decidió cada cambio de interlocutor. Dentro: `ensureSchema`, `durableDecisionRecorder`.
- [index.ts](../../../apps/server/src/engine/transversal/authority/index.ts) · 61 líneas · lo usan 3 · 1 prueba — Autoriza pasar la conversación a otra persona o profesional. Dentro: `transferProfileDigest`, `createTransferAuthority`, `AuthorityDependencies`.
- [kernel-adapter.ts](../../../apps/server/src/engine/transversal/authority/kernel-adapter.ts) · 51 líneas · lo usa compose.ts — Comprueba esa autorización con el kernel. Dentro: `kernelAuthorityChecks`, `KernelAdapterDependencies`.

## apps/server/src/engine/transversal/bridge

Qué se le cuenta a quien recibe la conversación.

- [index.ts](../../../apps/server/src/engine/transversal/bridge/index.ts) · 81 líneas · lo usan 2 · 2 pruebas — Prepara lo que debe saber quien recibe la conversación. Dentro: `JournalContextBridgeBuilder`, `BridgeInput`, `BridgeSegment`, `BridgeOmission`, `BridgeSource`.
- [journal-source.ts](../../../apps/server/src/engine/transversal/bridge/journal-source.ts) · 60 líneas · lo usan 2 · 1 prueba — Saca ese resumen del diario de la conversación. Dentro: `JournalBridgeSource`, `VerifyTransfer`.
- [verify-transfer.ts](../../../apps/server/src/engine/transversal/bridge/verify-transfer.ts) · 23 líneas · lo usa compose.ts · 1 prueba — Comprueba que el cambio de interlocutor sigue vigente. Dentro: `verifyCurrentTransfer`.

## apps/server/src/engine/transversal/briefing

Ronda con varios profesionales, sin conectar.

- [round-plan.ts](../../../apps/server/src/engine/transversal/briefing/round-plan.ts) · 34 líneas · solo lo usan pruebas · 1 prueba — Orden de una ronda con varios profesionales. Nadie lo usa: ver el tema 10 del mapa. Dentro: `planBriefingRound`, `BriefingRoundProposal`, `BriefingRoundStep`.

## apps/server/src/engine/transversal/deliveries

Entregas pendientes para cada persona.

- [index.ts](../../../apps/server/src/engine/transversal/deliveries/index.ts) · 70 líneas · lo usa compose.ts · 2 pruebas — Bandeja de entregas pendientes para cada persona. Dentro: `ensureSchema`, `SqlDeliveryInbox`, `deliveryTitle`, `renderPendingDeliveries`, `toNotification`.

## apps/server/src/engine/transversal/directory

A quién se refiere un nombre.

- [index.ts](../../../apps/server/src/engine/transversal/directory/index.ts) · 108 líneas · lo usan 2 · 2 pruebas — Encuentra a quién se refiere un nombre u oficio. Dentro: `tradeAliases`, `normalizeMention`, `createInterlocutorDirectory`, `LocalHumanMember`, `DirectorySources`.
- [members.ts](../../../apps/server/src/engine/transversal/directory/members.ts) · 33 líneas · lo usa compose.ts — Lista de personas de la empresa para ese directorio. Dentro: `prepareMemberSnapshot`.

## apps/server/src/engine/transversal/errands

Recados entre personas y profesionales.

- [index.ts](../../../apps/server/src/engine/transversal/errands/index.ts) · 142 líneas · lo usa compose.ts · 1 prueba — «Dile a Ana que…»: guarda el recado y lo entrega después. Dentro: `TransversalErrandService`, `ErrandJob`, `ErrandDependencies`.
- [storage.ts](../../../apps/server/src/engine/transversal/errands/storage.ts) · 76 líneas · lo usa index.ts — Guarda los recados entre personas y profesionales. Dentro: `ensureSchema`, `ErrandStorage`.

## apps/server/src/engine/transversal/humans

Mensajes entre personas.

- [index.ts](../../../apps/server/src/engine/transversal/humans/index.ts) · 109 líneas · lo usa compose.ts · 1 prueba — Mensajes entre personas de la empresa. Dentro: `ensureSchema`, `DurableHumanChannel`, `HumanMembership`, `HumanPresence`, `HumanChannelDependencies`.

## apps/server/src/engine/transversal/intent

Detectar que se pide hablar con otra persona.

- [index.ts](../../../apps/server/src/engine/transversal/intent/index.ts) · 206 líneas · lo usa compose.ts · 2 pruebas — Entiende si se está pidiendo hablar con otra persona. Dentro: `createIntentClassifier`, `intentClassifier`, `GovernedIntentChoice`.

## apps/server/src/engine/transversal/orchestrator

Coordina el cambio de interlocutor.

- [index.ts](../../../apps/server/src/engine/transversal/orchestrator/index.ts) · 244 líneas · lo usa compose.ts · 1 prueba — Un turno humano: qué pide, con quién, y qué ha pasado de verdad. Dentro: `BRIDGE_BYTES`, `createTransversalOrchestrator`.

## apps/server/src/engine/transversal/presenter

Cómo se cuenta el cambio.

- [index.ts](../../../apps/server/src/engine/transversal/presenter/index.ts) · 84 líneas · lo usa compose.ts · 1 prueba — Explica en palabras el cambio de interlocutor o por qué no se puede. Dentro: `DeterministicInterlocutorPresenter`.

## apps/server/src/engine/transversal/thread

Quién atiende cada hilo.

- [index.ts](../../../apps/server/src/engine/transversal/thread/index.ts) · 90 líneas · lo usa compose.ts · 1 prueba — Recuerda quién atiende cada conversación. Dentro: `ensureSchema`, `DurableThreadInterlocutorStore`.

## apps/server/src/engine/voice-v2

Voz: sesión, audio y conexión con la mente.

- [contracts.ts](../../../apps/server/src/engine/voice-v2/contracts.ts) · 51 líneas · lo usan 4 · 2 pruebas — Datos de una sesión de voz. Dentro: `voiceSessionInputSchema`, `voiceSessionSchema`, `transcriptInputSchema`, `UnavailableAvatarProvider`, `VoiceSessionV2`.
- [coordinator.ts](../../../apps/server/src/engine/voice-v2/coordinator.ts) · 259 líneas · lo usa media-lifecycle.ts · 2 pruebas — Coordina una sesión de voz, sin guardar audio. Dentro: `installVoiceV2`, `VoiceTurnCoordinator`, `VoiceAuthorization`, `VoiceLimits`.
- [fast-adapter.ts](../../../apps/server/src/engine/voice-v2/fast-adapter.ts) · 75 líneas · solo lo usan pruebas · 2 pruebas — Hace que la voz use la misma mente que el chat. Dentro: `CognitionFastVoiceAdapter`.
- [media-lifecycle.ts](../../../apps/server/src/engine/voice-v2/media-lifecycle.ts) · 59 líneas · solo lo usan pruebas · 1 prueba — Abre y cierra el audio de una llamada. Dentro: `VoiceMediaLifecycle`.
- [media-transport.ts](../../../apps/server/src/engine/voice-v2/media-transport.ts) · 50 líneas · lo usa media-lifecycle.ts · 1 prueba — Transporte de audio de prueba, sin red. Dentro: `MockMediaTransport`, `MediaTransportPort`.

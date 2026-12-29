<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Motor de trabajo

Tareas, procedimientos, planificador, permisos, datos de empresa, modelos y WhatsApp. 107 archivos, 21.303 líneas. [Volver al mapa](../CODIGO.md).

## apps/server/src/engine

Motor: tareas, procedimientos, memoria clásica, modelos y WhatsApp.

- [automation-thread.ts](../../../apps/server/src/engine/automation-thread.ts) · 185 líneas · lo usan 6 · 2 pruebas — Une una conversación con su profesional, su automatización y su ejecución. Dentro: `AUTOMATION_THREADS`, `AutomationThreads`, `AutomationScope`, `AutomationThreadLink`, `AutomationReference`.
- [build-applier.ts](../../../apps/server/src/engine/build-applier.ts) · 176 líneas · lo usa service.ts · 1 prueba — Aplica un procedimiento, capacidad, vista, rol o esquema generado; que diga «aprobado» no basta. Dentro: `buildApprovalPayload`, `buildDigest`, `validateBuildArtifact`, `BuildApplier`, `BuildArtifactRecord`.
- [business.ts](../../../apps/server/src/engine/business.ts) · 214 líneas · lo usa service.ts · 2 pruebas — Consulta los datos de la empresa, también en un Postgres externo. Dentro: `BusinessDataService`, `BusinessQuery`.
- [chat-images.ts](../../../apps/server/src/engine/chat-images.ts) · 64 líneas · lo usan 5 · 1 prueba — Entrega al modelo la foto que la persona ha adjuntado en el chat, o le avisa de que no la puede ver. Dentro: `imageType`, `chatSight`, `withoutSight`, `seenMessages`, `ChatImage`.
- [chat-tool.ts](../../../apps/server/src/engine/chat-tool.ts) · 14 líneas · lo usan 18 · 1 prueba — Forma común de una herramienta de chat, para LAIA y los profesionales. Dentro: `ChatTool`, `ChatToolset`.
- [circuit-breaker.ts](../../../apps/server/src/engine/circuit-breaker.ts) · 164 líneas · lo usan 5 · 3 pruebas — Deja de llamar a un proveedor que está fallando y prueba más tarde. Dentro: `DEFAULT_CIRCUIT`, `CircuitBreaker`, `CircuitOpenError`, `CircuitRegistry`, `globalCircuits`.
- [code-campaign-store.ts](../../../apps/server/src/engine/code-campaign-store.ts) · 111 líneas · lo usa routes.ts · 1 prueba — Guarda las campañas de código y sus turnos. Dentro: `CodeCampaignStore`, `CodeCampaign`, `CodeMacroturn`.
- [conversation.ts](../../../apps/server/src/engine/conversation.ts) · 1202 líneas · lo usa agent.ts · 4 pruebas — Turno del chat clásico: contexto, herramientas y respuesta en directo. Dentro: `ConversationAgent`, `shouldDelegateToSlow`.
- [daily-briefing.ts](../../../apps/server/src/engine/daily-briefing.ts) · 83 líneas · lo usan 2 — Resumen del día anterior con registros reales y citados. Dentro: `buildDailyBriefing`, `BriefingRecord`.
- [dead-letter.ts](../../../apps/server/src/engine/dead-letter.ts) · 99 líneas · lo usa worker.ts · 2 pruebas — Tareas que han fallado del todo y esperan revisión. Dentro: `DeadLetterQueue`, `resetForRequeue`, `DeadLetterEntry`.
- [edit-lock.ts](../../../apps/server/src/engine/edit-lock.ts) · 62 líneas · lo usa threads-routes.ts · 1 prueba — Evita que dos personas editen lo mismo a la vez. Dentro: `EditLock`, `globalEditLock`.
- [embeddings.ts](../../../apps/server/src/engine/embeddings.ts) · 67 líneas · lo usan 4 · 2 pruebas — Convierte texto en números para buscar por significado (Gemini). Dentro: `embeddingId`, `embeddingsConfigured`, `embed`.
- [encargo-tools.ts](../../../apps/server/src/engine/encargo-tools.ts) · 80 líneas · lo usa app.ts — Cualquier agente puede poner en marcha un procedimiento suyo mientras habla contigo, y contarte qué salió. Dentro: `comoVa`, `encargoToolset`, `agentOfProcedure`.
- [finance.ts](../../../apps/server/src/engine/finance.ts) · 87 líneas · lo usa service.ts · 2 pruebas — Analiza gastos desde un CSV. Dentro: `analyzeSpending`.
- [form-builder.ts](../../../apps/server/src/engine/form-builder.ts) · 92 líneas · lo usa form-routes.ts · 1 prueba — Construye un formulario a partir de los datos de la empresa. Dentro: `FormBuilder`, `BuildFormInput`.
- [idempotency.ts](../../../apps/server/src/engine/idempotency.ts) · 64 líneas · lo usan 2 · 4 pruebas — Evita duplicar efectos externos cuando se reintenta. Dentro: `makeIdempotencyKey`, `legacyIdempotencyLookupKey`, `randomIdempotencyKey`, `IdempotencyScope`, `IdempotencyKey`.
- [knowledge-capture.ts](../../../apps/server/src/engine/knowledge-capture.ts) · 65 líneas · lo usan 2 · 1 prueba — Leer las grabaciones de la empresa: quién lo enciende y en qué se convierten. Dentro: `CAPTURE_ROLE`, `captureTrigger`, `setCapture`, `recordingText`.
- [knowledge-recording-runtime.ts](../../../apps/server/src/engine/knowledge-recording-runtime.ts) · 72 líneas · lo usan 3 · 1 prueba — Convierte un vídeo grabado en conocimiento, como capacidad del runtime. Dentro: `KNOWLEDGE_RECORDING_CAPABILITY`, `KNOWLEDGE_RECORDING_TRIGGER`, `KNOWLEDGE_RECORDING_EVENT`, `knowledgeRecordingCapability`, `knowledgeRecordingExecutor`.
- [knowledge-recording.ts](../../../apps/server/src/engine/knowledge-recording.ts) · 171 líneas · lo usan 3 · 1 prueba — Pide al modelo que saque lo dicho y lo visto en un vídeo, con su minuto. Dentro: `MAX_RECORDING_BYTES`, `knowledgeRecordingExtractionSchema`, `knowledgeRecordingResultSchema`, `extractKnowledgeRecording`, `knowledgeRecordingInputSchema`.
- [language-model.ts](../../../apps/server/src/engine/language-model.ts) · 58 líneas · lo usan 4 · 3 pruebas — Crea el cliente del modelo de cada carril. Dentro: `paraCasa`, `languageModelForProfile`, `configuredModelForSpec`.
- [leads.ts](../../../apps/server/src/engine/leads.ts) · 715 líneas · lo usan 6 · 4 pruebas — Negocios encontrados: solo se guardan los que un comercial acepta. Dentro: `leadRef`, `domainOf`, `leadAcceptInput`, `MAX_FOLLOW_UP_STEPS`, `followUpEligibility`.
- [model-chain.ts](../../../apps/server/src/engine/model-chain.ts) · 292 líneas · lo usan 7 · 2 pruebas — Orden de modelos de reserva: si uno falla antes de responder, prueba el siguiente. Dentro: `normalizeModelSpec`, `envApiKeyFor`, `chainApiKeys`, `modelChain`, `runWithModelFallback`.
- [model.ts](../../../apps/server/src/engine/model.ts) · 797 líneas · lo usan 3 · 1 prueba — Usa el modelo para tareas y textos sueltos del runtime. Dentro: `executeModelTask`, `generateText`.
- [presence.ts](../../../apps/server/src/engine/presence.ts) · 105 líneas · lo usan 2 — Quién está mirando ahora mismo cada cosa. Dentro: `PresenceService`, `globalPresence`, `PresenceEntry`.
- [published-card.ts](../../../apps/server/src/engine/published-card.ts) · 154 líneas · lo usan 2 · 2 pruebas — Tarjeta de texto aprobada: publicarla y comprobar que no ha cambiado. Dentro: `CARD_CHANNELS`, `CARD_REFERENCE_KINDS`, `cardContentHash`, `makePublishedCard`, `publishCardVersion`.
- [reading-tools.ts](../../../apps/server/src/engine/reading-tools.ts) · 215 líneas · lo usan 2 · 1 prueba — Lo que cualquier agente del chat puede consultar mientras conversa. Dentro: `readingTools`, `professionalReadings`.
- [response-edit-patch.ts](../../../apps/server/src/engine/response-edit-patch.ts) · 55 líneas · lo usan 5 · 1 prueba — Calcula cómo queda una respuesta al cambiar un trozo. Dentro: `responseDigest`, `responseEditProposalSchema`, `projectResponseEdit`, `ResponseEditProposal`, `ResponseEditSnapshot`.
- [response-revisions.ts](../../../apps/server/src/engine/response-revisions.ts) · 34 líneas · lo usan 4 · 1 prueba — Versiones de una respuesta editada. Dentro: `appendResponseRevision`, `ResponseRevision`, `ResponseRevisionSeries`.
- [retry.ts](../../../apps/server/src/engine/retry.ts) · 92 líneas · lo usan 4 · 2 pruebas — Reintenta esperando cada vez más. Dentro: `defaultIsRetryable`, `retryWithBackoff`, `RetryOptions`.
- [routes.ts](../../../apps/server/src/engine/routes.ts) · 813 líneas · lo usa app.ts — Rutas del agente: tareas, roles, memoria, avisos y búsqueda. Dentro: `agentRoutes`.
- [scan-reading.ts](../../../apps/server/src/engine/scan-reading.ts) · 61 líneas · lo usa app.ts — Pide a Google Gemini el texto de una imagen o de un PDF escaneado. Solo devuelve el texto leido: no decide nada, no guarda nada y no usa claves globales. Dentro: `MAX_SCAN_BYTES`, `MAX_SCAN_TEXT`, `SCAN_MIME`, `readScanText`.
- [service.ts](../../../apps/server/src/engine/service.ts) · 3589 líneas · lo usan 29 · 8 pruebas — Servicio principal del runtime: crea tareas, las mantiene, avisa, reacciona y ejecuta decisiones. El archivo más grande. Dentro: `isBulkMail`, `AgentService`, `BusinessOsServices`.
- [sop-executor.ts](../../../apps/server/src/engine/sop-executor.ts) · 1531 líneas · lo usa service.ts · 6 pruebas — Ejecuta un procedimiento paso a paso: modelo, herramientas, cálculos y aprobaciones. Pieza central. Dentro: `SOPExecutor`, `assertSopResumeBinding`, `communicationProposalKey`.
- [sop-triggers.ts](../../../apps/server/src/engine/sop-triggers.ts) · 302 líneas · lo usan 3 · 7 pruebas — Decide cuándo salta un procedimiento: por hora, correo o aviso. Dentro: `parseCron`, `lastDue`, `EMAIL_HAYSTACK_MAX`, `compileEmailMatcher`, `validateSopTrigger`.
- [spoken.ts](../../../apps/server/src/engine/spoken.ts) · 34 líneas · lo usan 6 · 4 pruebas — En una llamada la respuesta se escucha: cambia la forma, no lo que se puede hacer. Dentro: `isCall`, `spokenStyle`, `clockText`, `ANSWER_FIRST`, `localTime`.
- [state-machines.ts](../../../apps/server/src/engine/state-machines.ts) · 59 líneas · lo usan 5 — Guarda las reglas de estados de cada empresa. Dentro: `StateMachineRegistry`.
- [task-board-read.ts](../../../apps/server/src/engine/task-board-read.ts) · 56 líneas · lo usa routes.ts · 1 prueba — Lista de tareas para el tablero, por páginas y con permiso. Dentro: `readTaskBoard`.
- [task-plans.ts](../../../apps/server/src/engine/task-plans.ts) · 52 líneas · lo usa service.ts · 1 prueba — Pasos previstos para cada tipo de tarea. Dentro: `DEFAULT_PLANS`, `planForKind`, `TaskKind`.
- [tenant-records.ts](../../../apps/server/src/engine/tenant-records.ts) · 301 líneas · lo usa migrate-vertical-slice-records.ts · 1 prueba — Lee y guarda registros comprobando siempre la empresa. Dentro: `RECORD_KINDS`, `scopeOfKind`, `isClassified`, `recordOwner`, `parseRecordOwner`.
- [tenant.ts](../../../apps/server/src/engine/tenant.ts) · 410 líneas · lo usan 37 · 87 pruebas — El único sitio donde se averigua la empresa. Dentro: `TenantService`, `assertNotHardcodedTenantId`, `TenantMembership`, `TenantResolution`, `TenantState`.
- [transaction.ts](../../../apps/server/src/engine/transaction.ts) · 76 líneas · lo usa service.ts — Ayudas para guardar varias cosas de una vez. Dentro: `withTransaction`, `upsertIdempotent`, `withIdempotency`.
- [user-presence.ts](../../../apps/server/src/engine/user-presence.ts) · 61 líneas · lo usan 3 · 1 prueba — Sabe si hay alguien delante: sin nadie, no se gasta. Dentro: `asksForWork`, `pauseAfterMs`, `UserPresence`.
- [whatsapp-inbound.ts](../../../apps/server/src/engine/whatsapp-inbound.ts) · 175 líneas · lo usa whatsapp-routes.ts · 1 prueba — Recibe mensajes de WhatsApp y los pone en cola. Dentro: `whatsappBindings`, `extractIncomingMessages`, `bindingFor`, `validateBinding`, `enqueueIncoming`.
- [whatsapp-outbound.ts](../../../apps/server/src/engine/whatsapp-outbound.ts) · 404 líneas · lo usan 3 · 2 pruebas — Prepara, aprueba y envía mensajes de WhatsApp. Dentro: `whatsappDraftInput`, `whatsappApprovalInput`, `whatsappReconciliationInput`, `provisionWhatsAppConnection`, `WhatsAppOutbound`.
- [whatsapp-pilot-provision.ts](../../../apps/server/src/engine/whatsapp-pilot-provision.ts) · 70 líneas · solo lo usan pruebas · 1 prueba — Prepara el piloto de WhatsApp, por defecto sin aplicar nada. Dentro: `WHATSAPP_REVIEW_SOP_ID`, `whatsappReviewSop`, `prepareCanonicalWhatsAppPilot`.
- [work-tools.ts](../../../apps/server/src/engine/work-tools.ts) · 178 líneas · lo usan 2 · 3 pruebas — Lo que un agente puede mirar o dejar preparado del trabajo de la empresa. Una sola lista para el chat de LAIA y para los demás profesionales. Dentro: `workTools`, `workToolset`, `sucesos`, `Suceso`.
- [worker.ts](../../../apps/server/src/engine/worker.ts) · 1176 líneas · lo usan 5 · 17 pruebas — Trabajador que coge tareas de la cola y las ejecuta. Dentro: `workerRecoveryBudget`, `LostLeaseError`, `TaskWorker`, `LEAD_INVESTIGATION_SOP`, `LEAD_INVESTIGATION_VERSION`.

## apps/server/src/engine/auth

Quién es la persona y en qué empresa está.

- [jwt-principal.ts](../../../apps/server/src/engine/auth/jwt-principal.ts) · 57 líneas · lo usan 2 · 2 pruebas — Saca de la sesión verificada quién es la persona y en qué empresa está. Dentro: `trustedJwtTenant`, `JwtMembershipActorResolver`, `JwtPrincipalDeps`.
- [jwt-verify.ts](../../../apps/server/src/engine/auth/jwt-verify.ts) · 230 líneas · lo usa jwt.ts · 1 prueba — Comprueba la firma de una sesión. Dentro: `decodeJwt`, `clearJwksCache`, `verifyJwtToken`, `JwksFetcher`, `VerifyJwtOptions`.
- [jwt.ts](../../../apps/server/src/engine/auth/jwt.ts) · 61 líneas · lo usa app.ts · 1 prueba — Comprueba la sesión y averigua de quién es. Dentro: `verifyJwtMiddleware`, `VerifyJwtDeps`.

## apps/server/src/engine/authority

Quién puede autorizar qué, y el justificante.

- [adapters.ts](../../../apps/server/src/engine/authority/adapters.ts) · 268 líneas · lo usan 2 · 4 pruebas — Conecta la puerta de autoridad con empresas, roles y registros existentes. Dentro: `createGatePorts`, `createProcedureAdmin`, `AuthorityAdapterDeps`, `ProcedureAdmin`.
- [contract.ts](../../../apps/server/src/engine/authority/contract.ts) · 28 líneas · lo usan 2 — Contrato de la puerta única de autoridad: quién decide si algo se puede hacer. Dentro: `AuthorityPort`.
- [defaults.ts](../../../apps/server/src/engine/authority/defaults.ts) · 21 líneas · lo usan 2 · 1 prueba — Reglas de una empresa que no ha puesto las suyas. Dentro: `defaultAuthorityRules`.
- [effects.ts](../../../apps/server/src/engine/authority/effects.ts) · 49 líneas · lo usan 3 · 1 prueba — Una sola respuesta a «¿se hizo?». No guarda nada: junta la decisión, la tarea y las reservas del efecto, y se fía de las reservas. Dentro: `openClaims`, `effectStage`, `saidOf`, `outcomeEffect`, `EffectStage`.
- [gate.ts](../../../apps/server/src/engine/authority/gate.ts) · 503 líneas · lo usan 9 · 3 pruebas — La puerta única: aquí se decide si algo se puede hacer. Dentro: `KERNEL_OWNER`, `digest`, `proposalDigest`, `AuthorityGate`, `ResolvedTarget`.
- [operations.ts](../../../apps/server/src/engine/authority/operations.ts) · 184 líneas · lo usan 2 · 1 prueba — Ejecuta lo que la puerta ha aceptado. Dentro: `operationStateSchema`, `singleStep`, `OperationExecutor`, `OperationState`, `OperationDeps`.
- [policy.ts](../../../apps/server/src/engine/authority/policy.ts) · 69 líneas · lo usan 2 · 1 prueba — Las reglas de la puerta, escritas como datos. Dentro: `ruleMatches`, `evaluateAuthority`, `Risk`, `AuthorityRequest`, `AuthorityVerdict`.
- [procedure.ts](../../../apps/server/src/engine/authority/procedure.ts) · 87 líneas · lo usa operations.ts · 2 pruebas — Ejecuta un procedimiento de versión 2 a través de la puerta. Dentro: `resolveTemplate`, `stepEnabled`, `runProcedure`, `TemplateScope`, `ProcedureRun`.
- [procedures.ts](../../../apps/server/src/engine/authority/procedures.ts) · 88 líneas · lo usan 2 — La envoltura de los procedimientos v2. El procedimiento no cambia de forma: lo vigente sigue en `procedures`. Dentro: `PROCEDURE_LIMIT`, `publishedProcedure`, `publishedProcedures`, `publishProcedure`, `retireProcedure`.
- [response-edit-draft.ts](../../../apps/server/src/engine/authority/response-edit-draft.ts) · 32 líneas · ningún archivo lo importa — Prepara para aprobar un cambio en una respuesta. Dentro: `buildResponseEditDraft`, `ResponseEditDraftBinding`.
- [routes.ts](../../../apps/server/src/engine/authority/routes.ts) · 68 líneas · lo usa app.ts — Rutas para que una persona pida o decida algo en la puerta. Dentro: `reconcileSchema`, `authorityRoutes`.
- [slow-proposals.ts](../../../apps/server/src/engine/authority/slow-proposals.ts) · 98 líneas · lo usan 3 · 1 prueba — Lo unico que Slow puede pedir: un borrador. Dentro: `operationDraftSchema`, `readSlowExecutorBindings`, `matchesSlowDraft`, `proposeFromSlow`, `OperationDraft`.

## apps/server/src/engine/authz

Permisos de lectura y escritura, dato a dato.

- [field-filter.ts](../../../apps/server/src/engine/authz/field-filter.ts) · 107 líneas · lo usa app.ts · 1 prueba — Quita los campos que esa persona no puede ver. Dentro: `defaultFieldPolicies`, `FieldFilter`.
- [human-authority.ts](../../../apps/server/src/engine/authz/human-authority.ts) · 36 líneas · lo usa app.ts · 1 prueba — Averigua el rol actual de una persona en la empresa. Dentro: `createHumanRoleResolver`.
- [pdp.ts](../../../apps/server/src/engine/authz/pdp.ts) · 173 líneas · lo usan 28 · 10 pruebas — Decide si una persona o agente puede hacer algo; ante la duda, no. Dentro: `PolicyDecisionPoint`, `PolicyContext`, `PolicyTarget`, `AuthzDeps`, `PolicyDeps`.
- [pep.ts](../../../apps/server/src/engine/authz/pep.ts) · 37 líneas · lo usa app.ts · 1 prueba — Añade a cada petición quién es y qué permisos tiene. Dentro: `authzMiddleware`, `AuthzMiddlewareOptions`.
- [policies.ts](../../../apps/server/src/engine/authz/policies.ts) · 27 líneas · lo usa app.ts · 3 pruebas — Permisos por defecto de cada rol. Dentro: `buildPoliciesFromAgentRole`, `defaultPolicies`.
- [tenant-permissions.ts](../../../apps/server/src/engine/authz/tenant-permissions.ts) · 118 líneas · lo usan 5 · 2 pruebas — Permisos por actor dentro de una empresa. Dentro: `TENANT_ROLES`, `TENANT_PERMISSIONS`, `isTenantRole`, `permissionsFor`, `can`.
- [with-write.ts](../../../apps/server/src/engine/authz/with-write.ts) · 127 líneas · lo usa service.ts — Envuelve cada escritura: permiso, versión y registro. Dentro: `withWrite`, `RecordHistoryInput`, `RecordHistoryStore`, `WithWriteDeps`.

## apps/server/src/engine/business

Grafo de la empresa: entidades, relaciones y qué dato vale.

- [company-schema-store.ts](../../../apps/server/src/engine/business/company-schema-store.ts) · 36 líneas · lo usan 6 · 1 prueba — Guarda y lee qué tipos de datos usa una empresa. Dentro: `readCompanySchema`, `writeCompanySchema`, `readSchemaForActor`.
- [graph.ts](../../../apps/server/src/engine/business/graph.ts) · 463 líneas · lo usan 7 · 6 pruebas — Grafo de la empresa: crea, cambia y une entidades sin duplicarlas. Dentro: `BusinessGraph`, `CreateEntityInput`, `UpdateEntityInput`, `CreateRelationInput`, `Neighborhood`.
- [resolver.ts](../../../apps/server/src/engine/business/resolver.ts) · 66 líneas · lo usa graph.ts · 2 pruebas — Encuentra una entidad por correo, nombre o CIF. Dentro: `EntityResolver`.
- [truth-resolver.ts](../../../apps/server/src/engine/business/truth-resolver.ts) · 53 líneas · lo usan 2 · 3 pruebas — Decide entre varias fuentes que dicen cosas distintas. Dentro: `TruthResolver`.
- [truth.ts](../../../apps/server/src/engine/business/truth.ts) · 66 líneas · lo usan 3 · 1 prueba — Elige qué valor vale cuando un dato tiene varias fuentes. Dentro: `BusinessTruth`, `TruthValue`, `EntityTruth`.

## apps/server/src/engine/guardrails

Límites de seguridad antes de actuar.

- [service.ts](../../../apps/server/src/engine/guardrails/service.ts) · 94 líneas · lo usan 3 · 3 pruebas — Límites duros por empresa, ejecución y capacidad. Dentro: `GuardrailService`, `TenantQuota`.
- [usage.ts](../../../apps/server/src/engine/guardrails/usage.ts) · 42 líneas · lo usan 2 · 1 prueba — Cuánto ha gastado una persona en modelos y si ya ha llegado a su tope. Lo miran el chat y las tareas antes de llamar a un modelo. Dentro: `recentUsage`, `quotaReached`.

## apps/server/src/engine/orchestrator

Encadena plan, ejecución y verificación.

- [orchestrator.ts](../../../apps/server/src/engine/orchestrator/orchestrator.ts) · 210 líneas · lo usa service.ts · 3 pruebas — Hace el plan, lo ejecuta, lo comprueba y lo rehace si falla. Dentro: `BusinessOSOrchestrator`, `GoalResult`, `OrchestratorDeps`.

## apps/server/src/engine/planner

Planificador: divide un encargo en pasos y rehace el plan si falla.

- [llm-planner.ts](../../../apps/server/src/engine/planner/llm-planner.ts) · 107 líneas · lo usa service.ts — Pide un plan al modelo y lo comprueba. Dentro: `LlmPlanner`.
- [planner.ts](../../../apps/server/src/engine/planner/planner.ts) · 94 líneas · lo usan 3 · 2 pruebas — Crea un plan desde un objetivo y las capacidades disponibles. Dentro: `parsePlannerResponse`, `StubPlanner`, `validatePlanCapabilities`, `MAX_PLAN_STEPS`, `enforcePlanBudget`.
- [replanner.ts](../../../apps/server/src/engine/planner/replanner.ts) · 106 líneas · lo usa service.ts — Rehace el plan cuando un paso falla, con el modelo. Dentro: `StubReplanner`, `LlmReplanner`, `ReplannerInput`, `Replanner`.

## apps/server/src/engine/policy

Permisos por rol y máquinas de estados.

- [engine.ts](../../../apps/server/src/engine/policy/engine.ts) · 86 líneas · lo usan 5 · 2 pruebas — Permisos por rol: qué puede hacer cada uno. Dentro: `permissionSchema`, `PolicyEngine`, `PolicyAction`, `Permission`, `PolicyRoleInput`.
- [state-machine.ts](../../../apps/server/src/engine/policy/state-machine.ts) · 141 líneas · lo usan 3 · 1 prueba — Comprueba si algo puede pasar de un estado a otro. Dentro: `transitionSchema`, `stateMachineSchema`, `StateMachineEngine`, `StateMachine`, `Transition`.

## apps/server/src/engine/reactions

Cuando pasa algo, proponer el siguiente paso.

- [engine.ts](../../../apps/server/src/engine/reactions/engine.ts) · 162 líneas · lo usan 3 · 3 pruebas — Escucha el bus y propone lo que toca según las reglas. Dentro: `matchesTrigger`, `ReactionEngine`, `recoverReactions`, `reactionsListener`, `subscribeToBus`.
- [executor.ts](../../../apps/server/src/engine/reactions/executor.ts) · 78 líneas · lo usan 2 · 2 pruebas — Lleva a cabo lo que dice una regla. Dentro: `PROPOSED`, `executeReactionActions`.
- [simple-rules.ts](../../../apps/server/src/engine/reactions/simple-rules.ts) · 16 líneas · lo usa engine.ts — Lo que conviene hacer cuando algo cambia en la empresa. Cada regla propone una sola vez por ficha. Dentro: `simpleRules`.

## apps/server/src/engine/search

Buscador general.

- [analyzer.ts](../../../apps/server/src/engine/search/analyzer.ts) · 114 líneas · lo usan 13 · 1 prueba — Analizador de texto para español (y términos ingleses habituales). Dentro: `fold`, `words`, `stem`, `terms`, `editDistance`.
- [engine.ts](../../../apps/server/src/engine/search/engine.ts) · 311 líneas · lo usan 4 · 1 prueba — Motor de búsqueda del patrimonio de información (archivos de los repositorios y chats). Dentro: `passages`, `SearchIndex`, `snippet`, `SearchDocKind`, `SearchDoc`.
- [store.ts](../../../apps/server/src/engine/search/store.ts) · 57 líneas · lo usan 4 · 1 prueba — Persistencia del índice en disco (JSON comprimido). El índice invertido se reconstruye al cargar: es rápido y evita guardar estructuras frágiles. Dentro: `searchDir`, `indexPath`, `readSnapshot`, `writeSnapshot`, `LiveSearchIndex`.

## apps/server/src/engine/verification

Comprobar si un trabajo está bien hecho.

- [events.ts](../../../apps/server/src/engine/verification/events.ts) · 53 líneas · lo usan 2 · 1 prueba — Registra los veredictos y cuenta el acuerdo solo cuando hubo una segunda opinión. Dentro: `verificationReports`, `readVerificationStats`.
- [llm-verifier.ts](../../../apps/server/src/engine/verification/llm-verifier.ts) · 160 líneas · lo usan 2 — Un modelo opina si un trabajo está bien; si falla, vale la comprobación por reglas. Dentro: `LlmVerifier`, `rememberFewShot`, `VerificationObservation`, `VerifierFewShot`.
- [verifier.ts](../../../apps/server/src/engine/verification/verifier.ts) · 72 líneas · lo usan 2 · 3 pruebas — Comprueba por reglas si un trabajo cumple su objetivo. Dentro: `DeterministicVerifier`, `Verifier`.

## apps/server/src/engine/views

Pantallas que un agente puede servir en el chat.

- [authorized-reference.ts](../../../apps/server/src/engine/views/authorized-reference.ts) · 35 líneas · lo usan 2 · 1 prueba — Comprueba que una referencia de pantalla existe y se puede ver. Dentro: `workspaceReferenceHintSchema`, `createAuthorizedWorkspaceReferenceResolver`.
- [catalog.ts](../../../apps/server/src/engine/views/catalog.ts) · 197 líneas · lo usan 3 · 2 pruebas — Catálogo cerrado de lo que un profesional puede enseñar en la conversación. Dentro: `dayAfter`, `dayLabel`, `WORK_COLUMNS`, `columnOf`, `tasksOf`.
- [chat-views.ts](../../../apps/server/src/engine/views/chat-views.ts) · 66 líneas · lo usan 5 · 1 prueba — Lo que un profesional ha enseñado en una conversación. Se guarda la petición, no los datos: al abrir el chat se vuelven a leer con los permisos de ese momento. Dentro: `CHAT_VIEWS_KIND`, `viewToolset`, `viewsOf`, `ServedChatView`, `AuthorizeRead`.
- [resolver.ts](../../../apps/server/src/engine/views/resolver.ts) · 63 líneas · lo usa admin-routes.ts · 1 prueba — Decide qué vista enseñar y con qué datos. Dentro: `ViewResolver`, `registerIntent`, `resolveView`, `clearIntents`, `ViewBuilder`.
- [waiting-cards.ts](../../../apps/server/src/engine/views/waiting-cards.ts) · 121 líneas · lo usan 4 · 1 prueba — Lo que merece la pena enseñar mientras el profesional piensa. Lo prepara el worker cuando cambia algo, con los registros de la empresa y sin modelo. Dentro: `WAITING_KIND`, `currentCards`, `prepareWaitingCards`, `waitingCards`, `waitingOrder`.
- [workspace-adapter.ts](../../../apps/server/src/engine/views/workspace-adapter.ts) · 239 líneas · lo usan 3 · 5 pruebas — Convierte el resultado de un espacio en una vista. Dentro: `adaptWorkspaceView`, `AdaptWorkspaceViewInput`.

## apps/server/src/engine/workspace

Pantalla inicial de cada rol.

- [generator.ts](../../../apps/server/src/engine/workspace/generator.ts) · 93 líneas · lo usa admin-routes.ts · 2 pruebas — Prepara un espacio a partir de los tipos de datos de la empresa. Dentro: `WorkspaceGenerator`.
- [registry.ts](../../../apps/server/src/engine/workspace/registry.ts) · 75 líneas · lo usan 4 · 1 prueba — Pantalla inicial de cada rol. Dentro: `workspaceViewSchema`, `workspaceTemplateSchema`, `DEFAULT_WORKSPACE_TEMPLATES`, `WorkspaceRegistry`, `WorkspaceView`.

## apps/server/src/engine/workspaces

Los espacios: órdenes, consultas y permisos.

- [bridge.ts](../../../apps/server/src/engine/workspaces/bridge.ts) · 56 líneas · lo usa index.ts — Registra las capacidades de los 34 espacios reservados. Dentro: `bridgeWorkspaceCapabilities`.
- [default-views.ts](../../../apps/server/src/engine/workspaces/default-views.ts) · 23 líneas · lo usan 2 · 1 prueba — Vistas por defecto de los 34 espacios. Dentro: `defaultWorkspaceView`, `withDefaultViews`.
- [dispatcher.ts](../../../apps/server/src/engine/workspaces/dispatcher.ts) · 108 líneas · lo usan 12 · 7 pruebas — Pasa las órdenes de un espacio al runtime. Dentro: `workspaceSharedKind`, `WorkspaceDispatcher`, `WorkspacePrincipal`, `WorkspaceReadPort`, `WorkspaceSharedReadRequest`.
- [governed-command-map.ts](../../../apps/server/src/engine/workspaces/governed-command-map.ts) · 26 líneas · lo usa governed-command-port.ts · 1 prueba — Qué operación con permiso corresponde a cada orden de un espacio. Dentro: `governedCommandBinding`, `GovernedCommandBinding`.
- [governed-command-port.ts](../../../apps/server/src/engine/workspaces/governed-command-port.ts) · 69 líneas · lo usa app.ts · 1 prueba — Paso obligado para ejecutar una orden de un espacio. Dentro: `createGovernedCommandPort`, `GovernedCommandAuditAction`, `GovernedCommandPortDeps`.
- [index.ts](../../../apps/server/src/engine/workspaces/index.ts) · 6 líneas · lo usa app.ts · 1 prueba — Entrada de los espacios.
- [registry.ts](../../../apps/server/src/engine/workspaces/registry.ts) · 38 líneas · lo usan 5 · 6 pruebas — Lista de los 34 espacios. Dentro: `WorkspaceModuleRegistry`.
- [shared-projection.ts](../../../apps/server/src/engine/workspaces/shared-projection.ts) · 96 líneas · lo usa app.ts · 1 prueba — Datos de un espacio que se pueden enseñar. Dentro: `createWorkspaceSharedProjectionReader`.

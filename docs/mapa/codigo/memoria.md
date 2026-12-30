<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Memoria y mente

Qué recuerda un agente, qué lleva en la cabeza al responder y cómo analiza después. 78 archivos, 11.447 líneas. [Volver al mapa](../CODIGO.md).

## apps/server/src/engine

Motor: tareas, procedimientos, memoria clásica, modelos y WhatsApp.

- [learning.ts](../../../apps/server/src/engine/learning.ts) · 36 líneas · lo usa service.ts — Guarda hechos aprendidos sin repetirlos. Dentro: `LearningService`.
- [memory.ts](../../../apps/server/src/engine/memory.ts) · 494 líneas · lo usan 8 · 7 pruebas — Memoria clásica: guardar, recordar por significado y olvidar. Dentro: `PROFILE_FACTS_COLLECTION`, `PRIVATE_MEMORIES_COLLECTION`, `publishProfileFact`, `currentProfileFacts`, `MemoryService`.
- [rag.ts](../../../apps/server/src/engine/rag.ts) · 691 líneas · lo usan 19 · 18 pruebas — Buscador por significado y por palabras en los documentos de la empresa. Dentro: `RAG_INGEST_CONCURRENCY`, `RAG_MAX_CHUNKS_PER_SOURCE`, `chunkText`, `computeIdf`, `bm25WithIdf`.

## apps/server/src/engine/cognition/chromatic

Clasificación por colores de lo que merece atención.

- [card-ontology.ts](../../../apps/server/src/engine/cognition/chromatic/card-ontology.ts) · 54 líneas · lo usan 6 · 8 pruebas — Registra la clasificación aprobada de las tarjetas cognitivas. Dentro: `CARD_ONTOLOGY_DECISION`, `approvedCardOntology`, `CardOntologyService`, `emptyOntologyProposal`.
- [ontology-registry.ts](../../../apps/server/src/engine/cognition/chromatic/ontology-registry.ts) · 47 líneas · lo usa card-ontology.ts · 3 pruebas — Registro de clasificaciones de color para la atención. No inventa ninguna. Dentro: `ChromaticOntologyRegistry`, `normalizeChromaticVector`, `OntologyApprovalAuthority`.

## apps/server/src/engine/cognition/v2

La mente V2: escuchar, preparar contexto, responder, analizar y recordar.

- [anticipation.ts](../../../apps/server/src/engine/cognition/v2/anticipation.ts) · 129 líneas · lo usan 2 · 1 prueba — En una llamada, la respuesta se empieza a pensar antes de que la persona termine. Dentro: `aheadEnabled`, `AHEAD_RULES`, `sameWords`, `historyDigest`, `AheadReply`.
- [attention.ts](../../../apps/server/src/engine/cognition/v2/attention.ts) · 124 líneas · lo usa runtime.ts · 4 pruebas — Ordena qué recuerdos merecen la atención del agente. Su papel de director está aparcado. Dentro: `GlobalAttentionWorkspace`.
- [business-read.ts](../../../apps/server/src/engine/cognition/v2/business-read.ts) · 72 líneas · solo lo usan pruebas · 1 prueba — Lectura de datos de empresa desde la mente. Protegida por las reglas de arquitectura. Dentro: `CognitionBusinessRead`.
- [business-receipts.ts](../../../apps/server/src/engine/cognition/v2/business-receipts.ts) · 108 líneas · lo usan 4 · 3 pruebas — Resume qué operaciones de la empresa están confirmadas en un turno. Dentro: `BusinessReceiptReader`, `businessEffectState`, `summarizeBusinessTurn`, `BusinessOperation`.
- [chat-agent.ts](../../../apps/server/src/engine/cognition/v2/chat-agent.ts) · 27 líneas · lo usa agent.ts · 1 prueba — Conecta la mente V2 con el chat de la app. Dentro: `CognitionV2ChatAgent`.
- [code-work.ts](../../../apps/server/src/engine/cognition/v2/code-work.ts) · 109 líneas · lo usan 2 — Lo que el chat puede contar del trabajo de código encargado. Dentro: `CodeWorkReader`, `listCodeWork`, `renderCodeWork`, `CodeWorkItem`.
- [context.ts](../../../apps/server/src/engine/cognition/v2/context.ts) · 714 líneas · lo usan 25 · 32 pruebas — Elige y prepara lo que el agente lleva en la cabeza en cada respuesta. Pieza central. Dentro: `turnNavigationSchema`, `parseTurnNavigation`, `assertTurnScope`, `resolveTurnLocation`, `contextScorer`.
- [conversation-summary.ts](../../../apps/server/src/engine/cognition/v2/conversation-summary.ts) · 84 líneas · lo usa runtime.ts · 1 prueba — Fast solo lleva los últimos turnos. Lo anterior se resume aquí, por detrás, y se le da en una fila. Dentro: `SUMMARIES_KIND`, `ConversationSummaries`, `Summarize`.
- [delivery-recovery.ts](../../../apps/server/src/engine/cognition/v2/delivery-recovery.ts) · 48 líneas · lo usa runtime.ts · 1 prueba — Recupera entregas de contexto que quedaron a medias. Dentro: `DeliveryRecoveryWorker`.
- [doubts.ts](../../../apps/server/src/engine/cognition/v2/doubts.ts) · 95 líneas · lo usan 2 — Cuando una nota nueva contradice o sustituye a otra, nadie la pisa: queda una duda abierta, el agente pregunta una vez y, con el sí de la persona, la nota vieja pasa a su versión siguiente y guarda su historia. Dentro: `DOUBTS_KIND`, `MemoryDoubts`, `Doubt`.
- [estado.ts](../../../apps/server/src/engine/cognition/v2/estado.ts) · 84 líneas · lo usan 2 · 1 prueba — Cada pieza de la inteligencia con su color y su motivo. Verde exige una prueba reciente de que trabaja, no solo que esté encendida. Dentro: `faltas`, `avisaFaltas`, `estadoInteligencia`, `Pieza`.
- [experience.ts](../../../apps/server/src/engine/cognition/v2/experience.ts) · 51 líneas · lo usa memory.ts — Detecta procedimientos que se repiten en los trabajos. Dentro: `reportedProcedures`, `repeatedReportedProcedures`, `ProceduralReport`.
- [graph-graphql.ts](../../../apps/server/src/engine/cognition/v2/graph-graphql.ts) · 64 líneas · lo usa cognition-v2-routes.ts — Consulta del grafo de recuerdos con GraphQL. Dentro: `executeGraphQuery`.
- [graph.ts](../../../apps/server/src/engine/cognition/v2/graph.ts) · 196 líneas · lo usan 5 · 7 pruebas — Grafo de recuerdos: qué se relaciona con qué. Dentro: `CognitiveGraphQuery`.
- [human-turns.ts](../../../apps/server/src/engine/cognition/v2/human-turns.ts) · 261 líneas · lo usan 9 · 3 pruebas — Diario de lo que dice cada persona, con su origen. Dentro: `HumanTurnJournal`.
- [inference.ts](../../../apps/server/src/engine/cognition/v2/inference.ts) · 95 líneas · lo usan 4 · 3 pruebas — Controla cuánto modelo puede usar cada empresa y no deja pasar de un carril a otro. Dentro: `InferenceLane`, `fastOnlyModel`, `InferenceProfile`.
- [jev-classifier.ts](../../../apps/server/src/engine/cognition/v2/jev-classifier.ts) · 132 líneas · lo usan 2 · 3 pruebas — Pregunta a JEV cómo clasificar una nota. Dentro: `jevTargetSchema`, `TypesafeJevClassifier`, `OpenRouterJevClassifier`, `jevFromEnvironment`, `JevEgressGrant`.
- [jev-composition.ts](../../../apps/server/src/engine/cognition/v2/jev-composition.ts) · 60 líneas · lo usan 4 · 2 pruebas — Decide para qué empresas está encendido JEV. Dentro: `jevPoliciesFromEnvironment`, `openRouterJevFactory`.
- [jev-egress.ts](../../../apps/server/src/engine/cognition/v2/jev-egress.ts) · 135 líneas · lo usan 3 · 2 pruebas — Autoriza y contabiliza lo que se envía a JEV. Dentro: `DurableJevEgressGate`, `reconcileExpiredJevEgress`, `JevEgressPolicy`.
- [kernel-receipts.ts](../../../apps/server/src/engine/cognition/v2/kernel-receipts.ts) · 37 líneas · lo usa runtime.ts · 2 pruebas — Convierte los justificantes del kernel en recuerdos y avisos. Dentro: `KernelReceiptProjector`.
- [knowledge.ts](../../../apps/server/src/engine/cognition/v2/knowledge.ts) · 145 líneas · lo usan 2 · 1 prueba — Prepara por detrás el conocimiento que usará la conversación. Dentro: `KnowledgePreparation`.
- [legacy-adapter.ts](../../../apps/server/src/engine/cognition/v2/legacy-adapter.ts) · 23 líneas · lo usa legacy-backfill.ts · 1 prueba — Pasa tarjetas antiguas al formato nuevo sin ampliar quién las ve. Dentro: `migrateLegacyCard`.
- [legacy-backfill.ts](../../../apps/server/src/engine/cognition/v2/legacy-backfill.ts) · 122 líneas · lo usa runtime.ts · 1 prueba — Migración por pasos de las tarjetas antiguas. Dentro: `LegacyCardBackfill`, `legacyEvidenceResolver`, `LegacyEvidenceResolver`.
- [live-presenter.ts](../../../apps/server/src/engine/cognition/v2/live-presenter.ts) · 112 líneas · lo usa runtime.ts — Slow sigue la llamada y el Presenter le entrega a quien contesta el contexto ya entendido. Dentro: `LivePresenter`, `TurnOrigin`, `LiveTurn`.
- [memory.ts](../../../apps/server/src/engine/cognition/v2/memory.ts) · 168 líneas · lo usan 2 · 4 pruebas — Memoria: guarda recuerdos con versión y su fuente. Dentro: `FiveMemories`.
- [meta-receipt.ts](../../../apps/server/src/engine/cognition/v2/meta-receipt.ts) · 12 líneas · lo usa projector.ts · 1 prueba — Convierte un análisis terminado en una pista para la conversación. Dentro: `terminalMetaHint`.
- [notes.ts](../../../apps/server/src/engine/cognition/v2/notes.ts) · 59 líneas · lo usa cognition-v2-routes.ts · 1 prueba — Lo que los agentes recuerdan de una persona, en sus manos: verlo, corregirlo, tenerlo a mano y olvidarlo. Dentro: `listNotes`, `changeNote`, `forgetNote`, `Note`.
- [open-stream.ts](../../../apps/server/src/engine/cognition/v2/open-stream.ts) · 30 líneas · lo usa provider.ts · 1 prueba — El proveedor deja a veces una petición en cola: la mitad empieza en un segundo y una de cada tres tarda entre 4 y 15. Dentro: `SECOND_TRY_MS`, `CALL_SECOND_TRY_MS`, `openStream`.
- [opinions.ts](../../../apps/server/src/engine/cognition/v2/opinions.ts) · 44 líneas · lo usan 2 — La persona dice si una respuesta le sirvió. Dentro: `opinionsOf`, `giveOpinion`, `Opinion`.
- [presenter.ts](../../../apps/server/src/engine/cognition/v2/presenter.ts) · 15 líneas · lo usa cognition-v2-routes.ts — Cuenta en qué punto va un trabajo de Slow. Dentro: `presentCognitiveJourney`.
- [professional-prompt.ts](../../../apps/server/src/engine/cognition/v2/professional-prompt.ts) · 214 líneas · lo usan 2 · 4 pruebas — Escribe lo que recibe el modelo: quién es el profesional, con quién habla y dónde. Dentro: `renderAuthenticatedHumanContext`, `renderAuthorizedWorkspaceReference`, `renderPublishedProfessionalContext`, `professionalContextQuery`, `recordProfessionalPrompt`.
- [professional-rag-bindings.ts](../../../apps/server/src/engine/cognition/v2/professional-rag-bindings.ts) · 110 líneas · lo usan 3 — Une cada profesional con sus documentos. Falta conectarlo: ver el tema 5 del mapa. Dentro: `resolveProfessionalRagPins`, `createProfessionalRagBindingReader`, `professionalRagBindingDigest`, `registerProfessionalRagBinding`.
- [professional-rag-scope.ts](../../../apps/server/src/engine/cognition/v2/professional-rag-scope.ts) · 39 líneas · lo usan 5 · 1 prueba — Limita qué documentos puede consultar un profesional. Dentro: `professionalRagScopeSchema`, `professionalRagScopeDigest`, `allowsProfessionalRagReference`, `scopedProfessionalRagReferenceId`, `ProfessionalRagScope`.
- [projector.ts](../../../apps/server/src/engine/cognition/v2/projector.ts) · 54 líneas · lo usa runtime.ts · 11 pruebas — Pasa los avisos del bus a la memoria y al grafo. Dentro: `CognitiveProjector`.
- [prompts.ts](../../../apps/server/src/engine/cognition/v2/prompts.ts) · 359 líneas · lo usan 4 · 5 pruebas — Guarda qué contexto recibió el modelo en cada turno, para poder revisarlo. Dentro: `turnContextEvidenceSchema`, `promptMessageV2Schema`, `promptEnvelopeV2Schema`, `PROMPT_TTL_MS`, `FAST_GLOBAL_INPUT_BYTES`.
- [provider.ts](../../../apps/server/src/engine/cognition/v2/provider.ts) · 264 líneas · lo usan 9 · 7 pruebas — Llama al modelo para Fast y Slow, con modelos de reserva y consumo. Dentro: `CopilotInferenceProvider`, `parseModelJson`, `withoutMalformedDimensions`, `ProviderUsage`, `UsageObserver`.
- [public-text-event.ts](../../../apps/server/src/engine/cognition/v2/public-text-event.ts) · 71 líneas · lo usan 2 · 3 pruebas — Deja pasar al chat solo el texto visible, nunca el razonamiento interno. Dentro: `publicTextEvent`, `publicToolEvent`, `TOOL_OK`, `publicProviderEvent`, `PublicTextStream`.
- [rag.ts](../../../apps/server/src/engine/cognition/v2/rag.ts) · 192 líneas · lo usan 5 · 3 pruebas — Prepara documentos por significado antes de que hagan falta. Dentro: `matchesProfessionalRagPin`, `PreparedRagContext`, `PreparedRagPort`, `ProfessionalRagPin`.
- [recall-tools.ts](../../../apps/server/src/engine/cognition/v2/recall-tools.ts) · 85 líneas · lo usa app.ts · 3 pruebas — Buscar en los chats y guardar un recuerdo, igual para LAIA y para cualquier profesional. Dentro: `searchChats`, `recallToolset`.
- [receipt-kinds.ts](../../../apps/server/src/engine/cognition/v2/receipt-kinds.ts) · 95 líneas · lo usan 5 · 3 pruebas — Qué recuerdos puede dejar un hecho ya ocurrido. Lo comparten la memoria, la experiencia y su proyección. Dentro: `receiptMemoryKinds`, `toldAs`, `toldInMemory`.
- [receipt-memory.ts](../../../apps/server/src/engine/cognition/v2/receipt-memory.ts) · 103 líneas · lo usa runtime.ts — Convierte trabajos terminados en recuerdos. Dentro: `ReceiptMemoryProjector`.
- [representation-publication.ts](../../../apps/server/src/engine/cognition/v2/representation-publication.ts) · 159 líneas · lo usan 2 · 1 prueba — Publica y lee cómo se representa cada cosa en pantalla. Dentro: `readActiveRepresentation`, `readHistoricalRepresentation`, `RepresentationPublication`.
- [representation-receipts.ts](../../../apps/server/src/engine/cognition/v2/representation-receipts.ts) · 165 líneas · lo usan 2 · 2 pruebas — Historial de esas representaciones. Dentro: `readRepresentationReceipts`, `RepresentationReceipts`.
- [representation-selection.ts](../../../apps/server/src/engine/cognition/v2/representation-selection.ts) · 134 líneas · lo usan 2 · 2 pruebas — Elige la representación pedida, con permiso. Dentro: `representationRequestSchema`, `RepresentationSelection`.
- [response-edit-admission.ts](../../../apps/server/src/engine/cognition/v2/response-edit-admission.ts) · 40 líneas · ningún archivo lo importa — Admite la petición de cambiar un trozo de una respuesta. Dentro: `admitResponseEdit`.
- [response-edit-reader.ts](../../../apps/server/src/engine/cognition/v2/response-edit-reader.ts) · 42 líneas · ningún archivo lo importa — Lee la respuesta original que se quiere cambiar. Dentro: `responseEditSourceReader`.
- [response-edit-source.ts](../../../apps/server/src/engine/cognition/v2/response-edit-source.ts) · 65 líneas · lo usan 2 — Comprueba que el trozo señalado es de esa respuesta. Dentro: `responseReceiptReferenceSchema`, `resolveResponseEditSource`, `ResponseEditIntent`, `ResponseEditSourceReader`.
- [rls.ts](../../../apps/server/src/engine/cognition/v2/rls.ts) · 92 líneas · lo usan 20 · 2 pruebas — Separa las tablas de memoria por empresa en la base de datos. Dentro: `cognitionTables`, `longitudinalTables`, `voiceTables`, `cyberTables`, `installCognitionRls`.
- [runtime-outcome.ts](../../../apps/server/src/engine/cognition/v2/runtime-outcome.ts) · 40 líneas · lo usan 5 · 1 prueba — Apunta cómo acabó un trabajo de análisis. Dentro: `RuntimeOutcomeProjector`.
- [runtime.ts](../../../apps/server/src/engine/cognition/v2/runtime.ts) · 1077 líneas · lo usan 17 · 31 pruebas — La mente V2 de un turno: escucha, prepara contexto, responde y encarga el análisis. Pieza central. Dentro: `CognitionV2Runtime`.
- [slow-observation.ts](../../../apps/server/src/engine/cognition/v2/slow-observation.ts) · 136 líneas · lo usa runtime.ts · 3 pruebas — Decide qué parte de una conversación merece un análisis de Slow. Dentro: `isCourtesy`, `completedTurnPrompt`, `SlowObservationBridge`, `CompletedTurnContext`.
- [slow.ts](../../../apps/server/src/engine/cognition/v2/slow.ts) · 518 líneas · lo usan 13 · 20 pruebas — Cola de Slow: analiza sin prisa y saca notas de lo hablado. Dentro: `urgencyOf`, `splitSlowCatalog`, `RulesClassifier`, `SlowCognitionQueue`, `KnownNote`.
- [sources.ts](../../../apps/server/src/engine/cognition/v2/sources.ts) · 57 líneas · lo usan 2 · 1 prueba — En qué se apoya cada respuesta: los documentos y notas que el agente tenía delante y que ella repite. Dentro: `restsOn`, `answersFrom`, `turnSources`, `TurnSource`, `TurnAnswer`.
- [storage.ts](../../../apps/server/src/engine/cognition/v2/storage.ts) · 484 líneas · lo usan 95 · 111 pruebas — Tablas y consultas de la memoria V2. Dentro: `canonicalJson`, `digest`, `prepareCognitionStorage`, `installCognitionV2`, `DurableEventSink`.
- [turn-evidence.ts](../../../apps/server/src/engine/cognition/v2/turn-evidence.ts) · 135 líneas · lo usa runtime.ts · 2 pruebas — Enseña por qué fases pasó un turno. Dentro: `classifyTurnStages`, `TurnEvidenceReader`.
- [workers.ts](../../../apps/server/src/engine/cognition/v2/workers.ts) · 110 líneas · lo usan 4 · 6 pruebas — Pone en marcha los trabajos de fondo de la memoria y dice si están sanos. Dentro: `COGNITION_WORKER_LANES`, `cognitionWorkerReady`, `runCognitionWorkers`.

## apps/server/src/engine/cognition/v2/longitudinal

Historia larga: comprender a personas y empresas con el tiempo.

- [memory.ts](../../../apps/server/src/engine/cognition/v2/longitudinal/memory.ts) · 360 líneas · lo usan 3 · 4 pruebas — Une las piezas de la historia larga sobre la base de datos. Dentro: `installLongitudinal`, `LongitudinalMemory`, `LongitudinalIdentity`, `LongitudinalSource`, `LongitudinalIngestResult`.
- [narrative-extraction.ts](../../../apps/server/src/engine/cognition/v2/longitudinal/narrative-extraction.ts) · 108 líneas · solo lo usan pruebas · 1 prueba — Saca una historia de un documento, frase a frase con su fuente. Nadie lo usa: ver el tema 11 del mapa. Dentro: `validateNarrativeExtraction`.
- [pack.ts](../../../apps/server/src/engine/cognition/v2/longitudinal/pack.ts) · 71 líneas · lo usa memory.ts · 1 prueba — Ajusta el contexto al tamaño permitido. Dentro: `packLongitudinalContext`, `ContextPackItem`.
- [proposal.ts](../../../apps/server/src/engine/cognition/v2/longitudinal/proposal.ts) · 73 líneas · lo usa slow.ts · 2 pruebas — Comprueba los cambios de memoria que propone el modelo. Dentro: `validateLongitudinalProposal`, `candidateDeltaFromCard`.
- [segments.ts](../../../apps/server/src/engine/cognition/v2/longitudinal/segments.ts) · 52 líneas · lo usan 2 · 2 pruebas — Parte un texto en trozos exactos con su posición. Dentro: `provenanceSegmentDigest`, `segmentText`, `ProvenanceSegment`.
- [selector.ts](../../../apps/server/src/engine/cognition/v2/longitudinal/selector.ts) · 169 líneas · lo usan 4 · 4 pruebas — Elige qué tipo de análisis toca hacer. Dentro: `skillSchema`, `cognitiveSkillCatalog`, `cognitiveSkillCatalogDigest`, `selectSkills`, `journalSkillGuidance`.

## apps/server/src/engine/context

Contexto del chat clásico y tarjetas.

- [assembly.ts](../../../apps/server/src/engine/context/assembly.ts) · 132 líneas · lo usan 2 · 2 pruebas — Convierte el contexto en texto, con un límite por apartado. Dentro: `renderContext`.
- [budget.ts](../../../apps/server/src/engine/context/budget.ts) · 63 líneas · lo usa assembly.ts · 1 prueba — Recorta el contexto para que quepa. Dentro: `estimateTokens`, `selectWithinBudget`, `scoreItem`, `allocationWithDefaults`, `ContextItem`.
- [cognition-cards.ts](../../../apps/server/src/engine/context/cognition-cards.ts) · 110 líneas · lo usan 2 · 1 prueba — Trae las tarjetas cognitivas que tocan y las mete en el contexto. Dentro: `assembleCognitionCards`, `selectCognitionCards`, `renderCognitionCards`, `AssembleCognitionCardsInput`, `AssembleCognitionCardsResult`.
- [engine.ts](../../../apps/server/src/engine/context/engine.ts) · 205 líneas · lo usan 3 · 3 pruebas — Reúne el contexto del chat clásico: memoria, rol y entidad. Dentro: `ContextEngine`, `ContextPackage`, `AssembleInput`.
- [fixed-card-renderer.ts](../../../apps/server/src/engine/context/fixed-card-renderer.ts) · 140 líneas · lo usa daily-briefing.ts · 2 pruebas — Escribe una tarjeta aprobada sin salirse de su texto. Dentro: `renderFixedCard`, `renderAuthorizedCard`, `RenderableCard`.
- [role-prompt.ts](../../../apps/server/src/engine/context/role-prompt.ts) · 24 líneas · lo usan 2 · 1 prueba — Cómo se le cuenta a un agente qué rol tiene. Lo usan el chat y las tareas, para que el rol sea el mismo en los dos. Dentro: `rolePrompt`, `RolePromptSource`.

## apps/server/src/engine/feedback

Valoraciones y pistas para mejorar la siguiente respuesta.

- [collector.ts](../../../apps/server/src/engine/feedback/collector.ts) · 55 líneas · lo usan 2 — Recoge si un trabajo gustó o no. Dentro: `FeedbackCollector`, `FeedbackEntry`.
- [meta-hints-store.ts](../../../apps/server/src/engine/feedback/meta-hints-store.ts) · 115 líneas · lo usan 3 · 1 prueba — Guarda pistas del análisis para la siguiente respuesta. Dentro: `MetaHintsStore`, `PersistedMetaHint`.
- [scoring.ts](../../../apps/server/src/engine/feedback/scoring.ts) · 38 líneas · lo usa context.ts · 1 prueba — Usa esas valoraciones para ordenar el contexto. Dentro: `FeedbackScoring`, `FeedbackRow`.

## apps/server/src/engine/learning

Aprender de cada ejecución.

- [last-time.ts](../../../apps/server/src/engine/learning/last-time.ts) · 29 líneas · lo usan 2 · 1 prueba — Antes de repetir un trabajo, qué pasó las otras veces: qué falló y con qué se resolvió. Dentro: `lastTimes`, `renderLastTimes`, `LastTime`.
- [observer.ts](../../../apps/server/src/engine/learning/observer.ts) · 186 líneas · lo usan 2 · 3 pruebas — Mira cada ejecución y guarda hechos, patrones y fallos. Dentro: `LearningObserver`, `planSignature`, `similarity`, `Observation`.

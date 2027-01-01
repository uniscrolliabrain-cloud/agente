<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Paquetes comunes

Contratos de datos, clientes de servicios externos y espacios reservados. 165 archivos, 15.038 líneas. [Volver al mapa](../CODIGO.md).

## packages/backends/src

Conexión con otros motores de agentes.

- [openbot.ts](../../../packages/backends/src/openbot.ts) · 345 líneas · solo lo usan pruebas · 1 prueba — Conexión con OpenBot. Nadie la usa hoy. Dentro: `OPENBOT_CONTRACT_REF`, `OpenBotError`, `OpenBotAdapter`, `OpenBotTransport`, `OpenBotErrorCode`.

## packages/domain/src

Contratos: la forma exacta de los datos que comparten servidor y web.

- [acme-dataset.ts](../../../packages/domain/src/acme-dataset.ts) · 68 líneas · lo usa seed-acme.ts · 1 prueba — Datos de la empresa de ejemplo ACME. Dentro: `acmeLeadStatusSchema`, `acmeLeadSchema`, `acmeProjectStatusSchema`, `acmeProjectSchema`, `acmeTicketUrgencySchema`.
- [actions.ts](../../../packages/domain/src/actions.ts) · 57 líneas · lo usan 2 — Los 16 verbos con los que se nombra cualquier acción. Dentro: `actionTypeSchema`, `ACTION_TYPES`, `FORBIDDEN_ACTION_ENTITY_PAIRS`, `isValidAction`, `isForbiddenPair`.
- [actor-screen-catalog.ts](../../../packages/domain/src/actor-screen-catalog.ts) · 1533 líneas · lo usan 2 · 1 prueba — Catálogo generado de pantallas y sus partes. Dentro: `actorScreenAuditSource`, `actorScreenIds`, `actorScreenCategories`, `actorScreenRosterReference`, `ActorScreenId`.
- [actor.ts](../../../packages/domain/src/actor.ts) · 118 líneas · lo usan 17 · 8 pruebas — Quién actúa: persona o agente, con sus roles. Dentro: `actorKindSchema`, `actorRoleSchema`, `actorProfileSchema`, `actorRolesSchema`, `humanActorSchema`.
- [agent-persona.ts](../../../packages/domain/src/agent-persona.ts) · 185 líneas · lo usan 17 · 13 pruebas — Forma de la ficha de un profesional: carácter, tono, capacidades y avatar. Dentro: `agentArchetypeSchema`, `agentStatusSchema`, `agentGenderSchema`, `agentFormalitySchema`, `agentPersonalitySchema`.
- [agent-timeline.ts](../../../packages/domain/src/agent-timeline.ts) · 54 líneas · lo usan 22 · 2 pruebas — Un chat por agente: reparte las conversaciones guardadas en trozos con título, fecha y dos líneas. Dentro: `CHAT_AGENTS`, `AGENT_NAMES`, `FULL_MESSAGES`, `piecesOf`, `sentAt`.
- [agent.ts](../../../packages/domain/src/agent.ts) · 409 líneas · lo usan 52 · 53 pruebas — Forma de una tarea, sus pasos y estados, y del rol de un agente. Dentro: `ALLOWED_TASK_TRANSITIONS`, `LIVE_TASK_STATUSES`, `canTransitionTask`, `agentToneSchema`, `agentAvatarSchema`.
- [anonimiza.ts](../../../packages/domain/src/anonimiza.ts) · 47 líneas · lo usa ethical-hacker.ts · 1 prueba — Quita de un texto lo que señala a una persona antes de que salga del espacio de su cliente. Dentro: `anonimiza`, `anonimizaTodo`.
- [assignment.ts](../../../packages/domain/src/assignment.ts) · 105 líneas · lo usan 14 — Forma común de un encargo. Dentro: `assignmentKindSchema`, `assignmentStatusSchema`, `assignmentPlanStepSchema`, `assignmentPlanSchema`, `assignmentEvidenceSchema`.
- [business-facts.ts](../../../packages/domain/src/business-facts.ts) · 80 líneas · solo lo usan pruebas · 2 pruebas — Clasifica hechos de la empresa y suma importes exactos. Dentro: `businessFactSchema`, `partitionBusinessFacts`, `calculateMonetaryFacts`, `calculateObservedRatio`, `BusinessFact`.
- [business-schema.ts](../../../packages/domain/src/business-schema.ts) · 66 líneas · lo usan 2 — Qué tipos de datos tiene una empresa, con sus campos y estados (versión 2). Dentro: `fieldTypeSchema`, `fieldDefinitionSchema`, `stateDefinitionSchema`, `entityDefinitionSchema`, `relationDefinitionSchema`.
- [business-taxonomies.ts](../../../packages/domain/src/business-taxonomies.ts) · 50 líneas · lo usa viva-domain-plan.ts · 1 prueba — Clasificaciones de datos de empresa. Dentro: `BUSINESS_TAXONOMIES`, `compileBusinessTaxonomies`.
- [business.ts](../../../packages/domain/src/business.ts) · 124 líneas · lo usan 8 — Entidades y relaciones de la empresa (versión 1). Dentro: `entityTypeSchema`, `provenanceSchema`, `businessEntitySchema`, `businessRelationSchema`, `businessFieldSchema`.
- [call-timing.ts](../../../packages/domain/src/call-timing.ts) · 16 líneas · lo usan 4 · 1 prueba — Lo que tarda el servidor en cada tramo de una respuesta hablada. Solo viaja en las llamadas y solo lleva milisegundos: nunca texto ni identidad. Dentro: `CALL_TIMING_EVENT`, `CALL_STAGES`, `parseCallTiming`, `CallServerTiming`.
- [capability-package.ts](../../../packages/domain/src/capability-package.ts) · 73 líneas · lo usan 26 · 18 pruebas — Forma de un paquete de capacidades instalable. Dentro: `capabilityPackageManifestSchema`, `validateCapabilityPackage`, `CapabilityPackageManifest`, `CapabilityExecutionContext`, `CapabilityExecutionResult`.
- [capability.ts](../../../packages/domain/src/capability.ts) · 76 líneas · lo usan 38 · 30 pruebas — Forma de una capacidad: herramienta, skill o procedimiento que se puede ejecutar. Dentro: `capabilityRiskSchema`, `capabilitySideEffectSchema`, `capabilityCostSchema`, `capabilityContractSchema`, `tenantCapabilityBundleSchema`.
- [card-ontology.ts](../../../packages/domain/src/card-ontology.ts) · 92 líneas · lo usan 6 · 1 prueba — Familias y dimensiones de las tarjetas cognitivas. Dentro: `CARD_ONTOLOGY_ID`, `CARD_ONTOLOGY_VERSION`, `cardFamilySchema`, `semanticProviderEvidenceSchema`, `chromaticProfileSchema`.
- [card-selection.ts](../../../packages/domain/src/card-selection.ts) · 84 líneas · solo lo usan pruebas · 1 prueba — Elige qué tarjeta aprobada toca. Dentro: `CardPriorityConflict`, `selectCard`, `assertCardPublicationUnambiguous`, `CardMatch`.
- [child-inventory.ts](../../../packages/domain/src/child-inventory.ts) · 15 líneas · lo usan 2 · 1 prueba — Lista de repositorios hijos y lo que ofrecen. Dentro: `childRepositoryNames`, `compileChildInventory`.
- [child-selection.ts](../../../packages/domain/src/child-selection.ts) · 27 líneas · lo usa child-bindings.ts · 1 prueba — Qué repositorios hijos elige una empresa. Dentro: `compileChildSelection`.
- [classification.ts](../../../packages/domain/src/classification.ts) · 44 líneas · lo usan 3 — Qué campos son públicos, internos o reservados. Dentro: `fieldClassificationSchema`, `classifiedFieldSchema`, `classifiedRecordSchema`, `DEFAULT_CLASSIFICATION`, `classifyRecord`.
- [cognition-card.ts](../../../packages/domain/src/cognition-card.ts) · 83 líneas · lo usan 10 · 2 pruebas — Tarjeta cognitiva generada desde un Thought del slow. Dentro: `cognitionCardKindSchema`, `cognitionCardStatusSchema`, `cognitionCardScopeSchema`, `cognitionCardSchema`, `CognitionCardKind`.
- [cognition-v2.ts](../../../packages/domain/src/cognition-v2.ts) · 122 líneas · lo usan 68 · 41 pruebas — Formas de los datos de la memoria V2. Dentro: `cognitiveIdentitySchema`, `cognitiveVisibilitySchema`, `epistemicSchema`, `attentionSignalsSchema`, `memoryKindSchema`.
- [cognitive-reference.ts](../../../packages/domain/src/cognitive-reference.ts) · 5 líneas · lo usan 12 — Referencia a un recuerdo, hecho o documento. Dentro: `cognitiveRefSchema`, `CognitiveRef`.
- [communication-card.ts](../../../packages/domain/src/communication-card.ts) · 25 líneas · lo usa fixed-card-renderer.ts · 1 prueba — Tarjeta con el modo de comunicarse. Solo la usan las pruebas. Dentro: `communicationCardSchema`, `CommunicationCard`.
- [company-definition.ts](../../../packages/domain/src/company-definition.ts) · 78 líneas · lo usa viva-domain-plan.ts · 1 prueba — Definición completa de una empresa. Dentro: `companyRevisionPinSchema`, `companyProcessSchema`, `companyDefinitionSchema`, `resolveCompanyDefinition`, `CompanyDefinition`.
- [company-exercises.ts](../../../packages/domain/src/company-exercises.ts) · 19 líneas · lo usan 3 · 1 prueba — Ejercicios de Mi Empresa con su identificador. Dentro: `companyCategories`, `companyExercise`.
- [computer.ts](../../../packages/domain/src/computer.ts) · 27 líneas · lo usan 2 — Formas de los datos del Computer. Dentro: `ComputerCommand`, `ComputerSnapshot`, `ComputerDirectory`.
- [conflict.ts](../../../packages/domain/src/conflict.ts) · 27 líneas · lo usan 2 · 3 pruebas — Conflicto entre dos versiones. Declarado, sin hacer. Dentro: `conflictDiffSchema`, `conflictVersionSchema`, `conflictResolutionSchema`, `ConflictDiff`, `ConflictVersion`.
- [context-chips.ts](../../../packages/domain/src/context-chips.ts) · 38 líneas · lo usa form-spec.ts — De dónde sale cada campo de un formulario. Dentro: `provenanceChipKindSchema`, `provenanceChipSchema`, `defaultChip`, `ProvenanceChipKind`, `ProvenanceChip`.
- [entity-resolution.ts](../../../packages/domain/src/entity-resolution.ts) · 37 líneas · lo usan 2 — Resolucion de entidades duplicadas. Dentro: `matchReasonSchema`, `entityCandidateSchema`, `entityMatchSchema`, `MatchReason`, `EntityCandidate`.
- [entity-source-index.ts](../../../packages/domain/src/entity-source-index.ts) · 36 líneas · lo usa viva-domain-plan.ts · 1 prueba — De qué fuente sale cada entidad. Dentro: `compileEntitySourceIndex`.
- [errors.ts](../../../packages/domain/src/errors.ts) · 19 líneas · lo usan 16 · 6 pruebas — Errores comunes, incluido «no se sabe si se hizo». Dentro: `AppError`, `OutcomeUnknownError`.
- [execution-context.ts](../../../packages/domain/src/execution-context.ts) · 46 líneas · lo usan 6 · 1 prueba — Quién ejecuta algo y con qué efecto. Dentro: `executionRoleSchema`, `executionContextSchema`, `workspaceExecutionEffectSchema`, `ExecutionRole`, `ExecutionContext`.
- [ficha-archivo.ts](../../../packages/domain/src/ficha-archivo.ts) · 38 líneas · lo usan 18 · 2 pruebas — La ficha de un archivo (de qué trata, quién sale, datos) y cómo se convierte en tarjetas que la IA encuentra. Dentro: `VACIA`, `TOPES`, `estaVacia`, `llano`, `tarjetasDe`.
- [fichas.ts](../../../packages/domain/src/fichas.ts) · 199 líneas · lo usan 29 · 6 pruebas — Lo que guarda la empresa sin depender de otro programa. Dentro: `MODULO_IDS`, `CADA`, `MODULOS`, `despues`, `proxima`.
- [flow.ts](../../../packages/domain/src/flow.ts) · 33 líneas · lo usan 2 · 1 prueba — Relaciones de un organigrama. Dentro: `flowRelationSchema`, `flowSchema`, `FlowRelation`, `Flow`.
- [form-spec.ts](../../../packages/domain/src/form-spec.ts) · 29 líneas · lo usa form-builder.ts — Contrato de formularios asistidos con procedencia. Dentro: `formFieldSpecSchema`, `formSpecSchema`, `FormFieldSpec`, `FormSpec`.
- [goal.ts](../../../packages/domain/src/goal.ts) · 61 líneas · lo usan 3 · 2 pruebas — Forma de un objetivo: estado, prioridad y cuándo se cumple. Dentro: `goalStatusSchema`, `goalPrioritySchema`, `successCriterionSchema`, `goalConstraintSchema`, `goalSchema`.
- [guion.ts](../../../packages/domain/src/guion.ts) · 40 líneas · lo usan 5 · 1 prueba — El guion de un personaje: sus pistas, en orden, y las etapas de lo que hace en el juego. Dentro: `CUANDOS`, `HACES`, `MAX_ETAPAS`, `etapaSchema`, `pistaSchema`.
- [hoja-calculo.ts](../../../packages/domain/src/hoja-calculo.ts) · 167 líneas · lo usan 2 — Celdas, números en español y fórmulas. Sin efectos. Dentro: `MAX_ROWS`, `colName`, `nameOf`, `at`, `readNumber`.
- [index.ts](../../../packages/domain/src/index.ts) · 269 líneas · lo usan 34 · 37 pruebas — Entrada de los contratos. Dentro: `emailDraftSchema`, `eventDraftSchema`, `proposalSchema`, `WorkspaceMode`, `Section`.
- [jwt.ts](../../../packages/domain/src/jwt.ts) · 48 líneas · lo usan 4 · 1 prueba — Datos que trae una sesión. Dentro: `jwtPayloadSchema`, `tenantClaimOf`, `JwtPayload`.
- [kernel-contracts.ts](../../../packages/domain/src/kernel-contracts.ts) · 93 líneas · lo usan 10 · 1 prueba — Contratos de la puerta de autoridad y sus procedimientos. Dentro: `templateSchema`, `procedureStepSchema`, `procedureSchema`, `authorityEffectSchema`, `authorityRuleSchema`.
- [kernel-thought-view.ts](../../../packages/domain/src/kernel-thought-view.ts) · 14 líneas · lo usa kernel.ts — Forma sencilla de un pensamiento. Dentro: `KernelThoughtView`.
- [kernel.ts](../../../packages/domain/src/kernel.ts) · 90 líneas · lo usan 6 · 1 prueba — Contrato del kernel. Dentro: `KernelRole`, `KernelContext`, `KernelThought`, `KernelTurn`, `KernelPort`.
- [learning.ts](../../../packages/domain/src/learning.ts) · 55 líneas · lo usan 4 — Formas de lo aprendido: hechos, patrones y fallos. Dentro: `learningFactSchema`, `learningPatternSchema`, `failureLessonSchema`, `proceduralLearningSchema`, `LearningFact`.
- [libro-textos.ts](../../../packages/domain/src/libro-textos.ts) · 78 líneas · lo usan 3 — Lo único del libro que se escribe a mano: la explicación sencilla de cada aplicación, cada agente y los primeros pasos. Dentro: `explica`, `DE_APPS`, `DE_AGENTES`, `PRIMEROS`, `DE_ORDENES`.
- [libro.ts](../../../packages/domain/src/libro.ts) · 79 líneas · lo usan 8 · 1 prueba — Cómo es el libro de Agntia: sus partes, sus páginas y su buscador. Sin efectos: lo usan el servidor, la pantalla y los agentes. Dentro: `PARTES`, `terminos`, `Buscador`, `entrada`, `sinEnlaces`.
- [live.ts](../../../packages/domain/src/live.ts) · 44 líneas · lo usa index.ts · 1 prueba — Prioridad y urgencia de la actividad en vivo. Dentro: `pickPrimary`, `alertUrgency`, `LiveActivity`, `LiveKind`.
- [longitudinal.ts](../../../packages/domain/src/longitudinal.ts) · 110 líneas · lo usan 2 · 1 prueba — Formas de la historia larga de personas y empresas. Dentro: `longitudinalScopeSchema`, `anchorAnnotationSchema`, `longitudinalDeltaSchema`, `narrativeSourceManifestSchema`, `narrativeDraftSchema`.
- [messaging.ts](../../../packages/domain/src/messaging.ts) · 69 líneas · lo usan 4 — Mensajeria entre roles y aprobaciones primitivas. Dentro: `agentMessageIntentSchema`, `agentMessageSchema`, `handoffSchema`, `approvalStatusSchema`, `approvalRequestSchema`.
- [modelos-chat.ts](../../../packages/domain/src/modelos-chat.ts) · 43 líneas · lo usan 15 · 1 prueba — Una aplicación por cada casa de modelos: qué modelos ofrece y qué se puede ajustar. Dentro: `MODELO_APP_IDS`, `APPS_MODELO`, `APP_MODELO`, `NIVELES`, `ajustesDe`.
- [neo.ts](../../../packages/domain/src/neo.ts) · 42 líneas · lo usan 4 · 2 pruebas — Conecta los archivos por lo que dicen sus fichas: personas, empresas, temas y etiquetas que comparten. Dentro: `LAZOS`, `redDe`, `vecinos`, `parecidos`, `centro`.
- [node-ref.ts](../../../packages/domain/src/node-ref.ts) · 94 líneas · lo usan 7 · 1 prueba — Identidad canonica de los nodos que comparten atencion, contexto, grafo de negocio y grafo cognitivo. Dentro: `nodeKindSchema`, `nodeRefSchema`, `canonicalNode`, `parseNodeRef`, `sameNode`.
- [ontology-instance-validation.ts](../../../packages/domain/src/ontology-instance-validation.ts) · 36 líneas · lo usan 2 — Comprueba un grupo de entidades y relaciones. Dentro: `validateOntologyInstances`.
- [ontology-seed.ts](../../../packages/domain/src/ontology-seed.ts) · 10 líneas · lo usan 2 — Vocabulario base. Dentro: `BASE_VOCABULARY`, `BaseVocabulary`.
- [ontology.ts](../../../packages/domain/src/ontology.ts) · 179 líneas · lo usan 7 — Modelo de cómo piensa el sistema. Declarado, sin hacer del todo. Dentro: `ontologyBundleSchema`, `cognitiveAttentionSchema`, `cognitiveProgressSchema`, `cognitivePromotionSchema`, `cognitivePresentationSchema`.
- [operation-proposal.ts](../../../packages/domain/src/operation-proposal.ts) · 136 líneas · lo usan 13 · 5 pruebas — Propuesta de una operación y la decisión sobre ella. Dentro: `operationTargetSchema`, `operationProposerSchema`, `operationCauseSchema`, `operationProposalSchema`, `authorityDecisionSchema`.
- [organizational-primitives.ts](../../../packages/domain/src/organizational-primitives.ts) · 152 líneas · solo lo usan pruebas · 2 pruebas — Piezas experimentales para describir una organización. Dentro: `exactOrganizationalRefKey`, `organizationalAssessmentDraftSchema`, `summarizeChecks`, `describePair`, `candidateRank`.
- [outcome.ts](../../../packages/domain/src/outcome.ts) · 42 líneas · lo usan 6 · 2 pruebas — Resultado estructurado de una ejecucion. Dentro: `outcomeStatusSchema`, `outcomeEvidenceSchema`, `outcomeMetricSchema`, `outcomeSchema`, `OutcomeStatus`.
- [permisos-agentes.ts](../../../packages/domain/src/permisos-agentes.ts) · 68 líneas · lo usan 12 · 2 pruebas — Qué puede hacer cada agente con cada archivo: las reglas de la persona y cómo se decide. Dentro: `AGENTES`, `OPERACIONES`, `DICE`, `DE_FABRICA`, `esClave`.
- [plan.ts](../../../packages/domain/src/plan.ts) · 63 líneas · lo usan 5 · 2 pruebas — Forma de un plan y sus versiones. Dentro: `planStatusSchema`, `planStepStatusSchema`, `planStepSchema`, `planSchema`, `PlanStatus`.
- [planes.ts](../../../packages/domain/src/planes.ts) · 36 líneas · lo usan 6 · 4 pruebas — Lo que se puede hacer de verdad en Agntia World y Elia presenta. Solo lo que ya existe: ni un sitio inventado. Dentro: `PLANES`, `ordenDe`, `ordenCuerpo`, `planDe`, `Plan`.
- [policy-context.ts](../../../packages/domain/src/policy-context.ts) · 60 líneas · lo usan 4 — Datos que se miran para decidir un permiso. Dentro: `policyContextActionSchema`, `policyContextSchema`, `fieldPolicySchema`, `reactionConditionSchema`, `reactionActionSchema`.
- [policy.ts](../../../packages/domain/src/policy.ts) · 47 líneas · lo usan 5 · 1 prueba — Forma de una regla de permiso. Dentro: `policyActionSchema`, `policyResourceSchema`, `policySubjectSchema`, `policyConditionSchema`, `policyEffectSchema`.
- [professional-domains.ts](../../../packages/domain/src/professional-domains.ts) · 54 líneas · lo usa viva-domain-plan.ts · 1 prueba — Áreas profesionales. Dentro: `PROFESSIONAL_DOMAIN_CANDIDATES`, `compileProfessionalDomains`.
- [published-card.ts](../../../packages/domain/src/published-card.ts) · 8 líneas · lo usa published-card.ts — Forma de una tarjeta publicada. Dentro: `PublishedCard`.
- [reaction.ts](../../../packages/domain/src/reaction.ts) · 33 líneas · lo usan 3 — Regla: cuando pasa esto, proponer aquello. Dentro: `reactionTriggerSchema`, `reactionTargetSchema`, `reactionDefinitionSchema`, `ReactionTrigger`, `ReactionTarget`.
- [recibo.ts](../../../packages/domain/src/recibo.ts) · 4 líneas · lo usan 5 · 1 prueba — El recibo de algo pedido a un agente en un chat, igual en el servidor y en la pantalla. Dentro: `EstadoRecibo`, `Recibo`.
- [render.ts](../../../packages/domain/src/render.ts) · 79 líneas · lo usan 7 · 1 prueba — Agntia Render: cómo es una escena 3D y cómo se cambia. Lo usan la pantalla, el servidor y los agentes, así que tocar un botón o pedirlo en el chat hace lo mismo. Dentro: `FORMAS`, `MATERIALES`, `LUCES`, `NOMBRE_LUZ`, `MAX_OBJETOS`.
- [representation-ontology.ts](../../../packages/domain/src/representation-ontology.ts) · 112 líneas · lo usan 5 · 3 pruebas — Cómo se representa cada cosa en pantalla. Dentro: `representationOntologySchema`, `discoverRepresentations`, `resolveRepresentationNative`, `RepresentationOntology`.
- [runtime-outcome.ts](../../../packages/domain/src/runtime-outcome.ts) · 12 líneas · lo usan 2 — Resultado de un trabajo del runtime. Dentro: `runtimeOutcomeSchema`, `RuntimeOutcome`.
- [runtime.ts](../../../packages/domain/src/runtime.ts) · 50 líneas · lo usan 2 — Fases de una ejecución. Dentro: `runtimePhaseSchema`, `agentRuntimeSchema`, `runtimeCheckpointSchema`, `RuntimePhase`, `AgentRuntime`.
- [semantic-lexicon.ts](../../../packages/domain/src/semantic-lexicon.ts) · 91 líneas · lo usan 17 · 2 pruebas — Diccionario de términos con identidad propia. Dentro: `semanticFamilySchema`, `semanticIdentitySchema`, `semanticReferenceSchema`, `semanticKey`, `semanticBindingSchema`.
- [signup.ts](../../../packages/domain/src/signup.ts) · 35 líneas · lo usa auth-signup.ts — Contrato del registro publico. El signup solo crea la cuenta; el tenant real se crea al verificar el email. Dentro: `signupRequestSchema`, `verificationTokenSchema`, `slugify`, `SignupRequest`, `VerificationToken`.
- [sop.ts](../../../packages/domain/src/sop.ts) · 92 líneas · lo usan 44 · 20 pruebas — Forma de un procedimiento y de cada uno de sus pasos. Contrato central. Dentro: `sopStepSchema`, `sopSchema`, `SOP`, `SOPStep`.
- [taxonomy.ts](../../../packages/domain/src/taxonomy.ts) · 34 líneas · lo usan 2 — 15 familias universales de capacidad. Dentro: `taxonomyFamilySchema`, `ALL_FAMILIES`, `FUTURE_FAMILIES`, `isValidFamily`, `TaxonomyFamily`.
- [transversal.ts](../../../packages/domain/src/transversal.ts) · 412 líneas · lo usan 30 · 21 pruebas — Contratos del cambio de interlocutor. Dentro: `TRANSVERSAL_CONTRACT_VERSION`, `TRANSVERSAL_FLAGS`, `INTERLOCUTOR_EVENT_NAME`, `TRANSVERSAL_BUS_EVENTS`, `TRANSVERSAL_TABLE_PREFIX`.
- [truth.ts](../../../packages/domain/src/truth.ts) · 31 líneas · lo usan 4 — De dónde sale un dato y cuál vale. Dentro: `knowledgeKindSchema`, `truthCandidateSchema`, `truthResolutionSchema`, `KnowledgeKind`, `TruthCandidate`.
- [verification.ts](../../../packages/domain/src/verification.ts) · 17 líneas · lo usan 2 — Resultado de comprobar un trabajo. Dentro: `verificationResultSchema`, `VerificationResult`.
- [vida-datos.ts](../../../packages/domain/src/vida-datos.ts) · 214 líneas · lo usa vida.ts — Lo que hay en la vida del juego: cosas que se compran, actividades, trabajos, sueños, vecinos y clubs. Dentro: `NECESIDADES`, `FORMAS`, `RESIDUOS`, `BAJA`, `NOMBRE_NECESIDAD`.
- [vida.ts](../../../packages/domain/src/vida.ts) · 177 líneas · lo usan 8 · 2 pruebas — Las reglas de la vida en el juego: necesidades, dinero, salud, trabajo, sueños y ayudar. Dentro: `DINERO_INICIAL`, `MAX_LATIDO_MS`, `mundoNuevo`, `ReglaError`, `diaDe`.
- [view-envelope.ts](../../../packages/domain/src/view-envelope.ts) · 61 líneas · lo usan 13 · 5 pruebas — Vista lista para pintar, con sus datos. Dentro: `viewProvenanceSchema`, `viewFreshnessSchema`, `viewPermissionsSchema`, `viewSourceSchema`, `viewEnvelopeSchema`.
- [views.ts](../../../packages/domain/src/views.ts) · 154 líneas · lo usan 14 · 3 pruebas — Descripción de una vista. Dentro: `runtimeViewSpecSchema`, `parseRuntimeViewSpec`, `RuntimeViewSpec`, `ViewKpi`, `ViewQueueItem`.
- [voz-fx.ts](../../../packages/domain/src/voz-fx.ts) · 52 líneas · lo usan 9 · 1 prueba — Receta de una voz de personaje: qué voz base lleva y cuánto se le pone de cada efecto. Dentro: `MANDOS`, `ESCALAS`, `SIN_FX`, `vozFxSchema`, `vozDisenoSchema`.
- [workspace-spec.ts](../../../packages/domain/src/workspace-spec.ts) · 109 líneas · lo usan 3 — Descripción de un espacio según los datos de la empresa. Dentro: `viewKindSchema`, `columnSpecSchema`, `actionSpecSchema`, `dataSourceSpecSchema`, `provenanceChipSchema`.
- [world-doc.ts](../../../packages/domain/src/world-doc.ts) · 93 líneas · lo usan 15 · 15 pruebas — Y lo que se guarda de un mundo de Gaming. Solo datos: ni código ni permisos. Dentro: `GROUND_N`, `BIG_CHUNK`, `BIG_SEED`, `worldLookSchema`, `worldPersonSchema`.

## packages/domain/src/actors

Contratos de los profesionales y la organización.

- [compiler.ts](../../../packages/domain/src/actors/compiler.ts) · 92 líneas · lo usan 21 · 16 pruebas — Convierte la ficha de un profesional en su versión publicable. Dentro: `sha256`, `canonical`, `verifyActorSource`, `compileActor`, `compileActorCandidate`.
- [editorial-dossier.ts](../../../packages/domain/src/actors/editorial-dossier.ts) · 33 líneas · lo usa professional-corpus.ts — Comprueba el expediente de un profesional. Dentro: `compileEditorialDossier`.
- [founder-organization.ts](../../../packages/domain/src/actors/founder-organization.ts) · 30 líneas · lo usa pmv-agentes.ts · 1 prueba — Propuesta inicial de puestos para el fundador. Dentro: `founderDigitalPositions`, `compileFounderOrganization`.
- [fractal.ts](../../../packages/domain/src/actors/fractal.ts) · 148 líneas · lo usan 3 · 2 pruebas — Catálogo editorial de la organización por niveles. Dentro: `fractalOrganizationSchema`, `compileFractalOrganization`, `fractalIdentityReconciliationSchema`, `compileFractalIdentityCatalog`, `FractalCandidateInput`.
- [identity-reconciliation.ts](../../../packages/domain/src/actors/identity-reconciliation.ts) · 54 líneas · lo usan 3 · 1 prueba — Une identidades antiguas con las actuales. Dentro: `compileIdentityReconciliation`, `bindReconciledManifest`.
- [manifest.ts](../../../packages/domain/src/actors/manifest.ts) · 89 líneas · lo usan 17 · 4 pruebas — Forma de la ficha de un profesional. Dentro: `actorIdSchema`, `sourceRefSchema`, `componentRefSchema`, `actorManifestSchema`, `identityComponentSchema`.
- [mixed-organization.ts](../../../packages/domain/src/actors/mixed-organization.ts) · 66 líneas · lo usan 4 · 1 prueba — Organización con personas y agentes. Dentro: `compileMixedOrganization`.
- [professional-corpus.ts](../../../packages/domain/src/actors/professional-corpus.ts) · 63 líneas · solo lo usan pruebas · 1 prueba — Documentos de un profesional, con su fuente. Dentro: `compileProfessionalCorpus`.
- [professional-references.ts](../../../packages/domain/src/actors/professional-references.ts) · 53 líneas · solo lo usan pruebas · 1 prueba — Resuelve los nombres que usa una ficha. Dentro: `resolveProfessionalReferences`.
- [projections.ts](../../../packages/domain/src/actors/projections.ts) · 29 líneas · lo usa viva-actor-publication.ts · 1 prueba — Qué parte de un profesional se puede enseñar. Falta quien lo use. Dentro: `projectActor`, `actorMemoryClasses`, `ActorMemoryClass`.
- [reconciled-organization.ts](../../../packages/domain/src/actors/reconciled-organization.ts) · 20 líneas · solo lo usan pruebas · 1 prueba — Organización con las identidades ya unidas. Dentro: `compileReconciledOrganization`.
- [ui-projection.ts](../../../packages/domain/src/actors/ui-projection.ts) · 25 líneas · solo lo usan pruebas · 1 prueba — Datos de un profesional para su tarjeta. Dentro: `actorCardSchema`, `editorialCard`, `selectActorCard`, `ActorCard`.

## packages/domain/src/ajedrez

- [habla.ts](../../../packages/domain/src/ajedrez/habla.ts) · 12 líneas · lo usan 6 · 1 prueba — En qué idioma hablan los tutores de ajedrez. Sin tocar nada hablan español; la web puede darles las frases en otro. Dentro: `ponHabla`, `lengua`, `di`, `mayuscula`, `Habla`.
- [lee.ts](../../../packages/domain/src/ajedrez/lee.ts) · 77 líneas · lo usa Ajedrez.tsx · 2 pruebas — Entiende una jugada de ajedrez escrita como se habla: «voy a mover la c4 al f5», «caballo a f3», «Cf3», «me enroco». Dentro: `lee`, `porQue`, `Leido`.
- [motor.ts](../../../packages/domain/src/ajedrez/motor.ts) · 93 líneas · lo usan 5 · 1 prueba — El que calcula al ajedrez: prueba jugadas y respuestas durante un rato y dice cuánto vale cada una. Dentro: `MATE`, `vale`, `analiza`, `NIVELES`, `responde`.
- [reglas.ts](../../../packages/domain/src/ajedrez/reglas.ts) · 126 líneas · lo usan 9 · 2 pruebas — Las reglas del ajedrez: el tablero, qué jugadas valen, jaque, mate, tablas y cómo se escribe cada jugada en español. Dentro: `de`, `VALE`, `NOMBRE`, `casilla`, `numero`.
- [temas.ts](../../../packages/domain/src/ajedrez/temas.ts) · 82 líneas · lo usan 3 · 2 pruebas — Cómo se llama lo que hace una jugada de ajedrez (horquilla, clavada, enroque…) y cómo se llama la apertura. Dentro: `LA`, `UN`, `TEMAS`, `hablada`, `neto`.
- [tutor.ts](../../../packages/domain/src/ajedrez/tutor.ts) · 82 líneas · lo usan 2 · 1 prueba — Lo que dicen Maya y Gonzo al ajedrez: cuándo avisan antes de mover, qué pista dan y cómo explican lo que ha pasado. Dentro: `valora`, `avisa`, `pistaDe`, `pista`, `aviso`.

## packages/domain/src/assignments

Contratos de los encargos.

- [approval.ts](../../../packages/domain/src/assignments/approval.ts) · 24 líneas · lo usa approval-adapter.ts — Encargo de tipo aprobación. Sin conectar. Dentro: `approvalSignerAssignmentSchema`, `approvalAssignmentSchema`, `ApprovalAssignment`.
- [goal.ts](../../../packages/domain/src/assignments/goal.ts) · 20 líneas · lo usa goal-adapter.ts — Encargo de tipo objetivo. Sin conectar. Dentro: `goalAssignmentSchema`, `GoalAssignment`.
- [monitor.ts](../../../packages/domain/src/assignments/monitor.ts) · 21 líneas · lo usa monitor-adapter.ts — Encargo de tipo monitor. Sin conectar. Dentro: `monitorAssignmentSchema`, `MonitorAssignment`.
- [sop.ts](../../../packages/domain/src/assignments/sop.ts) · 24 líneas · lo usa sop-adapter.ts — Encargo de tipo procedimiento. Sin conectar. Dentro: `sopStepAssignmentSchema`, `sopAssignmentSchema`, `SopAssignment`.
- [task.ts](../../../packages/domain/src/assignments/task.ts) · 50 líneas · lo usa task-adapter.ts — Encargo de tipo tarea. Sin conectar. Dentro: `agentTaskAssignmentSchema`, `AgentTaskAssignment`.

## packages/domain/src/dj

- [analiza.ts](../../../packages/domain/src/dj/analiza.ts) · 113 líneas · lo usan 13 · 3 pruebas — Escucha una canción y saca su ficha: velocidad, dónde cae cada golpe, tono, energía, partes y ondas. Dentro: `PARTES`, `COLUMNAS`, `fft`, `energiaDe`, `analiza`.
- [curso.ts](../../../packages/domain/src/dj/curso.ts) · 102 líneas · lo usan 4 · 3 pruebas — El curso de DJ desde cero, en ocho partes: lo que cuentan Gonzo o Maya, lo que enseñan en la mesa y lo que hay que conseguir. Dentro: `CURSO_DJ`, `CLASES`, `parteDe`, `sigueClase`, `Montaje`.
- [limpia.ts](../../../packages/domain/src/dj/limpia.ts) · 66 líneas · lo usa prepara.worker.ts · 1 prueba — Limpia una canción antes de que llegue al plato: ruido de abajo, chasquidos, soplido, volumen igual para todas y sin saturar. Dentro: `ALTURA`, `limpia`, `Limpieza`.
- [ordenes.ts](../../../packages/domain/src/dj/ordenes.ts) · 37 líneas · lo usan 4 · 1 prueba — Las órdenes con las que Gonzo o Maya mueven la mesa: «[graves a -100]». Las usan las clases y lo que contestan. Dentro: `COSAS`, `orden`, `separa`, `ordenes`, `Plato`.
- [prueba.ts](../../../packages/domain/src/dj/prueba.ts) · 57 líneas · lo usan 3 · 4 pruebas — Canciones hechas por cuentas: algo que mezclar y una banda sonora desde el primer día. Dentro: `MAQUETAS`, `sabida`, `maqueta`, `Aire`, `Maqueta`.

## packages/domain/src/estudio

- [audio.ts](../../../packages/domain/src/estudio/audio.ts) · 75 líneas · lo usan 5 · 1 prueba — Música y mezcla hechas con cuentas: suena igual en el móvil que en el archivo final. Dentro: `HZ`, `segundosPaso`, `segundosMusica`, `creaMusica`, `segundosSonido`.
- [boca.ts](../../../packages/domain/src/estudio/boca.ts) · 18 líneas · lo usa voz.ts · 1 prueba — De una voz a las formas de la boca. Va por el sonido, no por las letras: queda creíble, no exacto. Dentro: `CADA`, `bocasDe`.
- [gestos.ts](../../../packages/domain/src/estudio/gestos.ts) · 42 líneas · lo usa visor.ts · 1 prueba — Los movimientos y las caras de los muñecos, por cuentas. Valen para cualquiera con nuestro esqueleto, también el que venga de una IA. Dentro: `postura`, `MIRADAS`, `formasCara`, `actoEn`, `Giro`.
- [ia.ts](../../../packages/domain/src/estudio/ia.ts) · 24 líneas · lo usan 9 — Los modelos que dibujan y hacen vídeo, con lo que cuestan. El primero es el que sale puesto: el más barato. Dentro: `IMAGENES_IA`, `VIDEOS_IA`, `CANCION_IA`, `formaDe`, `centimos`.
- [nano.ts](../../../packages/domain/src/estudio/nano.ts) · 62 líneas · lo usan 6 · 1 prueba — Los modelos de NanoGPT que hacen muñecos en 3D, los arreglan y ponen a hablar a alguien, con su precio. Dentro: `MUNECOS_IA`, `ANIMACIONES_TRIPO`, `ARREGLOS_IA`, `CINE_IA`, `DIBUJOS_NANO`.
- [paginas.ts](../../../packages/domain/src/estudio/paginas.ts) · 48 líneas · lo usan 3 · 1 prueba — De los bloques a una página entera, y de un guion escrito a sus planos. Dentro: `enlaceBueno`, `paginaWeb`, `planosDe`.
- [pinta.ts](../../../packages/domain/src/estudio/pinta.ts) · 124 líneas · lo usan 6 — Un solo pintor: lo que se ve en el móvil es lo que sale en el archivo. Dentro: `parteLineas`, `redondo`, `cubre`, `pintaMotion`, `pintaImagen`.
- [tipos.ts](../../../packages/domain/src/estudio/tipos.ts) · 104 líneas · lo usan 29 · 2 pruebas — Lo que guarda cada herramienta del Estudio. Lo comparten el motor, los botones y el chat. Dentro: `HERRAMIENTAS`, `LETRAS`, `PELOS`, `BARBAS`, `ARRIBAS`.

## packages/domain/src/manga

- [taller.ts](../../../packages/domain/src/manga/taller.ts) · 254 líneas · lo usan 7 · 3 pruebas — El taller de manga de Maya: ocho prompts seguidos, lo que se elige en cada uno, los duelos de prompts y las láminas para dibujar a mano. Dentro: `TALLER`, `PAGINAS`, `ELECCIONES`, `CABE_MIA`, `dicho`.

## packages/domain/src/muro

- [ajedrez.ts](../../../packages/domain/src/muro/ajedrez.ts) · 12 líneas · lo usa index.ts — Ajedrez en el muro: consejos cortos para no regalar piezas. El botón abre la ventanita de ajedrez. Dentro: `AJEDREZ`.
- [ciencias.ts](../../../packages/domain/src/muro/ciencias.ts) · 103 líneas · lo usa index.ts · 1 prueba — Ciencias con Maya en el muro: física sobre todo. Los textos se corrigen aquí. El orden de la lista es el orden en que salen. Dentro: `CIENCIAS`.
- [frances.ts](../../../packages/domain/src/muro/frances.ts) · 29 líneas · lo usa index.ts — El francés del muro: consejos y entradas cortas con Maya. Los textos se corrigen aquí. Dentro: `FRANCES`.
- [index.ts](../../../packages/domain/src/muro/index.ts) · 23 líneas · lo usa Casa.tsx · 2 pruebas — Las materias del muro. Una nueva es un archivo con su lista de piezas y una línea en TEMAS. Dentro: `TEMAS`, `piezasDelMuro`.
- [manga.ts](../../../packages/domain/src/muro/manga.ts) · 35 líneas · lo usa index.ts — El manga en el muro: trucos de Maya y de los personajes del taller, y entradas cortas. Dentro: `MANGA`.
- [tipos.ts](../../../packages/domain/src/muro/tipos.ts) · 17 líneas · lo usan 7 · 1 prueba — Cómo es una pieza del muro del espacio de juegos: un carrusel de consejos o una entrada corta. Dentro: `Destino`, `ConsejoMuro`, `Consejos`, `Prueba`, `Entrada`.
- [valores.ts](../../../packages/domain/src/muro/valores.ts) · 212 líneas · lo usa index.ts · 1 prueba — Modo Emperador: valores y habilidades para la vida, en memes con truco, para el muro del espacio de juegos. Dentro: `VALORES`.

## packages/domain/src/patrimonio

Las reglas del patrimonio: relaciones, historia, mapas, vistas y notas.

- [activo.ts](../../../packages/domain/src/patrimonio/activo.ts) · 42 líneas · lo usan 2 — Qué es un archivo de verdad: su identidad, su huella, el tipo que dicen sus bytes (no su nombre) y si está repetido. Dentro: `huellaDe`, `tipoReal`, `comprueba`, `repetidos`, `puedeUnirse`.
- [busqueda.ts](../../../packages/domain/src/patrimonio/busqueda.ts) · 26 líneas · lo usa evidencia.ts — Busca en nombres, fichas y texto, con filtros, y dice en qué punto del archivo está cada cosa. Dentro: `busca`, `Trozo`, `Buscable`, `Filtros`, `Hallazgo`.
- [evaluacion.ts](../../../packages/domain/src/patrimonio/evaluacion.ts) · 22 líneas · lo usa juez.ts — Pone nota a varias versiones con los mismos criterios. Ordena y explica; elegir, elige una persona. Dentro: `evalua`, `loMejor`, `Criterio`, `Nota`, `Resultado`.
- [historia.ts](../../../packages/domain/src/patrimonio/historia.ts) · 122 líneas · lo usan 2 — Ramas, cambios, propuestas y versiones publicadas para un conjunto de documentos, como en Git pero en cristiano. Dentro: `PRINCIPAL`, `intacto`, `empieza`, `abreRama`, `guarda`.
- [mapa.ts](../../../packages/domain/src/patrimonio/mapa.ts) · 42 líneas · lo usan 4 — Mapas conceptuales: ideas y archivos colocados por alguien. Se guardan en JSON Canvas, un formato abierto que abren otros programas. Dentro: `TOPE_MAPA`, `errores`, `aCanvas`, `deCanvas`, `porProponer`.
- [proyecto.ts](../../../packages/domain/src/patrimonio/proyecto.ts) · 69 líneas · lo usan 5 · 1 prueba — Qué lleva dentro un proyecto: las columnas de su tablero, sus apartados y cómo se convierte un texto pegado en tareas. Dentro: `COLUMNAS`, `HECHO`, `APARTADOS`, `TARJETAS`, `TOPE_TARJETAS`.
- [relaciones.ts](../../../packages/domain/src/patrimonio/relaciones.ts) · 45 líneas · lo usan 17 — Cómo se une un archivo con otro, o con una persona, un tema o un proceso: con su porqué, su prueba y si alguien lo ha confirmado. Dentro: `CLASES`, `nudo`, `idDe`, `propone`, `decide`.
- [tipos.ts](../../../packages/domain/src/patrimonio/tipos.ts) · 61 líneas · lo usan 23 — Las piezas del patrimonio: ideas, decisiones, conceptos, mapas, expedientes y mesas, con su ámbito, su estado y sus pruebas. Dentro: `CLASES_PIEZA`, `NOMBRE_CLASE`, `ESTADOS_PIEZA`, `NOMBRE_ESTADO`, `nudoDe`.
- [vistas.ts](../../../packages/domain/src/patrimonio/vistas.ts) · 50 líneas · lo usa red.ts — El mismo patrimonio visto como grafo, árbol, línea del tiempo o carpetas. Son miradas: ninguna copia ni guarda nada. Dentro: `visibles`, `alrededor`, `camino`, `arbolCarpetas`, `arbolTemas`.

## packages/integrations/src

Clientes de servicios externos.

- [composio-personal.ts](../../../packages/integrations/src/composio-personal.ts) · 112 líneas · lo usan 2 · 1 prueba — La clave personal de Composio (`ck_`), la que se usa en Claude Code o Codex. Dentro: `isPersonalKey`, `ComposioPersonalClient`.
- [composio.ts](../../../packages/integrations/src/composio.ts) · 118 líneas · lo usan 3 · 1 prueba — Cuentas externas conectadas a traves de Composio (API v3.1). Dentro: `ComposioClient`, `ComposioAccount`, `ProxyRequest`, `ProxyResponse`.
- [google-maps.ts](../../../packages/integrations/src/google-maps.ts) · 151 líneas · lo usan 5 · 4 pruebas — Descubrimiento de negocios locales (leads) con Places API. Dentro: `PLACES_FIELD_MASK`, `PLACES_MAX_RESULTS`, `GoogleMapsClient`, `PlaceLead`, `PlaceSearchInput`.
- [google.ts](../../../packages/integrations/src/google.ts) · 1045 líneas · lo usan 3 · 3 pruebas — Cliente de Google: correo, calendario, Drive y contactos. Dentro: `MAX_ATTACHMENT_BYTES`, `MAX_TOTAL_ATTACHMENT_BYTES`, `OutcomeUnknownError`, `GoogleApiError`, `RecurringEventError`.
- [meta-whatsapp.ts](../../../packages/integrations/src/meta-whatsapp.ts) · 115 líneas · lo usa whatsapp-outbound.ts · 2 pruebas — WhatsApp Cloud API (Meta) para el lado de salida. Dentro: `MetaWhatsAppClient`, `MetaWhatsAppOptions`, `MetaSendResult`.
- [pdf.ts](../../../packages/integrations/src/pdf.ts) · 284 líneas · lo usan 3 · 2 pruebas — Lee y rellena PDF. Dentro: `PdfError`, `inspectPdf`, `fillPdf`, `createSamplePdf`, `PdfInspection`.
- [resend.ts](../../../packages/integrations/src/resend.ts) · 165 líneas · lo usan 4 · 3 pruebas — Email transaccional por Resend. Dentro: `ResendClient`, `EmailAttachment`, `EmailMessage`, `EmailSendResult`, `ResendOptions`.
- [vapi.ts](../../../packages/integrations/src/vapi.ts) · 175 líneas · lo usa voice-routes.ts · 1 prueba — Agente de telefono (llamadas salientes y consulta de estado). Dentro: `VapiClient`, `VapiAssistant`, `VapiCallRequest`, `VapiCall`, `VapiOptions`.
- [vault.ts](../../../packages/integrations/src/vault.ts) · 58 líneas · lo usan 3 · 8 pruebas — Cifra y descifra llaves. Dentro: `encryptSecret`, `decryptSecret`.

## packages/integrations/src/stubs

Conexiones que aún son maquetas.

- [gmb.ts](../../../packages/integrations/src/stubs/gmb.ts) · 70 líneas · ningún archivo lo importa — Google Business. Es una maqueta: ver el tema 13 del mapa. Dentro: `GMB_API_KEY_MISSING`, `GmbClient`, `GmbOptions`, `GmbProfile`, `GmbLocation`.
- [social.ts](../../../packages/integrations/src/stubs/social.ts) · 62 líneas · ningún archivo lo importa — Redes sociales. Es una maqueta: ver el tema 14 del mapa. Dentro: `SOCIAL_API_KEY_MISSING`, `SocialClient`, `SocialOptions`, `SocialPostDraft`, `SocialPostResult`.
- [stripe.ts](../../../packages/integrations/src/stubs/stripe.ts) · 141 líneas · lo usa app.ts — Cobros con Stripe. Sin llave da error claro, no simula. Dentro: `STRIPE_NOT_CONFIGURED`, `StripeClient`, `StripeOptions`, `StripeCustomer`, `StripePaymentLink`.
- [whatsapp.ts](../../../packages/integrations/src/stubs/whatsapp.ts) · 81 líneas · lo usan 2 · 1 prueba — WhatsApp por Evolution API. Sin llave da error claro, no simula. Dentro: `WHATSAPP_NOT_CONFIGURED`, `WhatsAppClient`, `WhatsAppOptions`, `WhatsAppSendResult`, `WhatsAppMessage`.

## packages/workspaces/src

Registro de los 34 espacios reservados.

- [index.ts](../../../packages/workspaces/src/index.ts) · 81 líneas · lo usan 11 · 11 pruebas — Punto de entrada del paquete @agente/workspaces. Dentro: `ALL_WORKSPACES`.

## packages/workspaces/src/contracts

Contratos de un espacio.

- [capability-declaration.ts](../../../packages/workspaces/src/contracts/capability-declaration.ts) · 22 líneas · lo usan 3 — Cómo declara un espacio lo que sabe hacer. Dentro: `capabilityDeclarationSchema`, `CapabilityDeclaration`.
- [index.ts](../../../packages/workspaces/src/contracts/index.ts) · 8 líneas · lo usan 155 · 6 pruebas — Entrada de los contratos de espacios.
- [workspace-command.ts](../../../packages/workspaces/src/contracts/workspace-command.ts) · 35 líneas · lo usan 2 — Sobre comun de cualquier comando de workspace. El payload generico solo es envoltorio. Dentro: `workspaceCommandEnvelopeSchema`, `WorkspaceCommandEnvelope`, `CommandResult`, `CommandHandler`.
- [workspace-context.ts](../../../packages/workspaces/src/contracts/workspace-context.ts) · 20 líneas · lo usan 4 — Identidad del actor que ejecuta una operacion sobre un workspace. No autoriza por si solo. Dentro: `workspaceContextSchema`, `WorkspaceContext`.
- [workspace-event.ts](../../../packages/workspaces/src/contracts/workspace-event.ts) · 36 líneas · lo usan 2 — Forma de los avisos de un espacio. Dentro: `workspaceEventEnvelopeSchema`, `WorkspaceEventEnvelope`, `PublishedEvent`, `ConsumedEvent`.
- [workspace-module.ts](../../../packages/workspaces/src/contracts/workspace-module.ts) · 116 líneas · lo usa index.ts — Lo que debe tener cada uno de los 34 espacios. Dentro: `WorkspaceStoreLike`, `WorkspaceBusLike`, `WorkspaceServices`, `WorkspaceCommandHandler`, `WorkspaceQueryHandler`.
- [workspace-query.ts](../../../packages/workspaces/src/contracts/workspace-query.ts) · 34 líneas · lo usan 2 · 1 prueba — Sobre comun de cualquier consulta de workspace. Dentro: `workspaceQueryEnvelopeSchema`, `WorkspaceQueryEnvelope`, `QueryResult`, `QueryHandler`.
- [workspace-view.ts](../../../packages/workspaces/src/contracts/workspace-view.ts) · 29 líneas · lo usan 2 · 1 prueba — Cómo declara un espacio sus vistas. Dentro: `workspaceViewDeclarationSchema`, `WorkspaceViewDeclaration`.

## packages/workspaces/src/runtime

Puesta en marcha de un espacio.

- [tenant-rows.ts](../../../packages/workspaces/src/runtime/tenant-rows.ts) · 53 líneas · lo usan 3 · 1 prueba — Lectura de filas de un tenant para las vistas de workspace. Dentro: `readTenantRows`, `TenantRow`.

## Espacios reservados

Todos tienen la misma forma: `contract.ts` dice qué ofrece, `application/` tiene órdenes, consultas y vistas, `domain/` los datos y `events/` los avisos. Los tres `acme-` son de la empresa de ejemplo.

- [01-gmail](../../../packages/workspaces/01-gmail) · 9 archivos — Correo electronico, al estilo de Gmail.
- [02-whatsapp](../../../packages/workspaces/02-whatsapp) · 9 archivos — Mensajeria instantanea, al estilo de WhatsApp Web.
- [03-hubspot](../../../packages/workspaces/03-hubspot) · 9 archivos — CRM y ventas, al estilo de HubSpot.
- [04-holded](../../../packages/workspaces/04-holded) · 9 archivos — ERP, facturacion y administracion, al estilo de Holded.
- [05-google-drive](../../../packages/workspaces/05-google-drive) · 9 archivos — Archivos y documentos, al estilo de Google Drive.
- [06-google-calendar](../../../packages/workspaces/06-google-calendar) · 9 archivos — Calendario y agenda, al estilo de Google Calendar.
- [07-linear](../../../packages/workspaces/07-linear) · 9 archivos — Tareas y proyectos, al estilo de Linear.
- [08-chatgpt](../../../packages/workspaces/08-chatgpt) · 9 archivos — Chat con IA, al estilo de ChatGPT.
- [09-airtable](../../../packages/workspaces/09-airtable) · 9 archivos — Tablas y bases de datos, al estilo de Airtable.
- [10-perdoo](../../../packages/workspaces/10-perdoo) · 9 archivos — Direccion, objetivos y planificacion, al estilo de Perdoo.
- [11-holded-tesoreria](../../../packages/workspaces/11-holded-tesoreria) · 9 archivos — Tesoreria y conciliacion bancaria, al estilo de Holded / banca online.
- [12-odoo-purchase](../../../packages/workspaces/12-odoo-purchase) · 9 archivos — Compras y proveedores, al estilo de Odoo Purchase.
- [13-productive](../../../packages/workspaces/13-productive) · 9 archivos — Gestion de proyectos y rentabilidad, al estilo de Productive.
- [14-zendesk](../../../packages/workspaces/14-zendesk) · 9 archivos — Atencion al cliente y tickets, al estilo de Zendesk.
- [15-docusign](../../../packages/workspaces/15-docusign) · 9 archivos — Contratos y firma electronica, al estilo de DocuSign.
- [16-n8n](../../../packages/workspaces/16-n8n) · 9 archivos — Automatizaciones visuales, al estilo de n8n.
- [17-process-street](../../../packages/workspaces/17-process-street) · 9 archivos — Procedimientos y documentacion operativa, al estilo de Process Street.
- [18-factorial](../../../packages/workspaces/18-factorial) · 9 archivos — Recursos humanos, al estilo de Factorial.
- [19-personio](../../../packages/workspaces/19-personio) · 9 archivos — Seleccion y candidatos, al estilo de Personio.
- [20-ramp](../../../packages/workspaces/20-ramp) · 9 archivos — Compras y gestion de gastos, al estilo de Ramp.
- [21-stripe](../../../packages/workspaces/21-stripe) · 9 archivos — Analitica y dashboards, al estilo de Stripe Dashboard.
- [22-canva](../../../packages/workspaces/22-canva) · 9 archivos — Diseno y creacion de contenido, al estilo de Canva.
- [23-buffer](../../../packages/workspaces/23-buffer) · 9 archivos — Redes sociales y publicacion, al estilo de Buffer.
- [24-shopify](../../../packages/workspaces/24-shopify) · 9 archivos — Comercio electronico y pedidos, al estilo de Shopify.
- [25-intercom](../../../packages/workspaces/25-intercom) · 9 archivos — Atencion posventa y exito del cliente, al estilo de Intercom.
- [26-odoo-inventory](../../../packages/workspaces/26-odoo-inventory) · 9 archivos — Inventario y almacen, al estilo de Odoo Inventory.
- [27-maintainx](../../../packages/workspaces/27-maintainx) · 9 archivos — Activos y mantenimiento, al estilo de MaintainX.
- [28-odoo-manufacturing](../../../packages/workspaces/28-odoo-manufacturing) · 9 archivos — Produccion y ordenes de trabajo, al estilo de Odoo Manufacturing.
- [29-isms-online](../../../packages/workspaces/29-isms-online) · 9 archivos — Cumplimiento y gestion de riesgos, al estilo de ISMS.online.
- [30-microsoft-entra](../../../packages/workspaces/30-microsoft-entra) · 9 archivos — Identidad, accesos y seguridad, al estilo de Microsoft Entra.
- [31-suitedash](../../../packages/workspaces/31-suitedash) · 9 archivos — Portal de clientes y proveedores, al estilo de SuiteDash.
- [32-notion](../../../packages/workspaces/32-notion) · 9 archivos — Wiki y conocimiento interno, al estilo de Notion.
- [33-langsmith](../../../packages/workspaces/33-langsmith) · 9 archivos — Observabilidad de agentes, al estilo de LangSmith.
- [34-trello](../../../packages/workspaces/34-trello) · 9 archivos — Tableros Kanban, al estilo de Trello.
- [acme-clientes](../../../packages/workspaces/acme-clientes) · 6 archivos — Clientes y negocio, al estilo de ACME Clientes.
- [acme-obras](../../../packages/workspaces/acme-obras) · 6 archivos — Obras y ejecución, al estilo de ACME Obras.
- [acme-suministros](../../../packages/workspaces/acme-suministros) · 6 archivos — Suministros y compras, al estilo de ACME Suministros.

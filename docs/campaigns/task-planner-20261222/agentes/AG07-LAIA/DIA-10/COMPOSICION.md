# LAIA — descomposición técnica granular D10

Ventana D10 (08:00–16:50), ocho sprints originales. Fuente [DIA-10 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-10.md), storytelling `agntiapro-tenant@fc55e715.../01-LAIA/DIA-10.md` y dirección D10. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, scheduler y proveedores. LAIA no crea otro orquestador, tablero ni store.

## L-10-1 · Leer necesidades de clientes existentes
- **Objetivo:** ampliaciones candidatas desde necesidades de clientes existentes (A2 y similares).
- **Cadena:** 1) `[L E] save_artifact`/`query_business` de `ClientMap`, `ExpansionOpportunity`, `ExpansionCandidates` y `DeepNeeds` (condicionales); `[D A]` comprueba evidencia y solicitud real por necesidad; separa incluido en contrato de ampliación nueva; retira datos privados; 2) `[C A] llm_generate` `existing-needs@v1` → `ExistingNeeds{asOf, candidates[{candidateRef, clientRef, engagementRef?, needRefs[], status:"ampliacion"|"incluida"|"no_catalogo", evidenceRefs[], unknowns[]}], gaps[], limits[]}`; 3) `[P E] save_artifact` ampliaciones candidatas; sin solicitud no es candidata.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `files.ts` (E), `query_business` (E).
- **GAP:** `ExistingNeeds`; necesidad supuesta; contrato vigente confundido con ampliación; dato sensible.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Alfonso; Documentos con evidencia; LAIA separa ampliación de contrato vigente.

## L-10-2 · Recuperar experiencia técnica
- **Objetivo:** patrones recuperados de la experiencia técnica de Pedro y Files.
- **Cadena:** 1) `[L E]` `DeliveredReview`, `TestSuiteCandidate`, `GuideConsolidation`, `ComponentPattern` y `UsageRights` (condicionales); `[D A]` comprueba evidencia repetida, versión, derecho y ausencia de datos privados; patrón con un solo uso queda `tentativo`; 2) `[C A] llm_generate` `technical-experience@v1` → `TechnicalExperience{patterns[{patternRef, kind, usageBasisRefs[], evidenceRefs[], rightsRefs[], reuseState:"comprobado"|"tentativo"|"restringido", limits[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` patrones; no activa capacidad ni SOP; decisión de Alfonso.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin registro de capacidad nueva.
- **GAP:** `TechnicalExperience`; evidencia única; derecho dudoso; configuración privada filtrada.
- **Handoffs/UX/bitácora:** a Pedro, Juan y Alfonso; Documentos con estado; LAIA separa experiencia de capacidad registrada.

## L-10-3 · Separar alcance nuevo y vigente
- **Objetivo:** referencias independientes que separen alcance nuevo (A2) y vigente (contrato original).
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `EngagementSeparation`, `IndependentDossier`, `AccreditedHistory` y `AdditionalOffer` (condicionales); `[D A]` verifica `engagementRef` nuevo, `parentEngagementRef` y ausencia de solape; cada encargo con su aceptación, cobro y expediente; 2) `[C A] llm_generate` `separate-scope@v1` → `SeparateScope{items[{engagementRef, parentEngagementRef?, scopeRefs[], overlapCheck, acceptanceRef?, collectionRefs[], documentsRefs[], independent:boolean, blockers[], unknowns[]}], gaps[], limits[]}`; 3) `[P E] save_artifact` referencias independientes; sin mover partidas entre encargos.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `conciliacion-mensual` (E) referencia.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); sin store nuevo.
- **GAP:** `SeparateScope`; solape de alcance; referencia compartida; aceptación única para dos encargos.
- **Handoffs/UX/bitácora:** a Antonio, Juan y Marcos; Documentos por encargo; LAIA no mezcla cobros ni entregas.

## L-10-4 · Contrastar contribución incremental
- **Objetivo:** escenarios de contribución incremental contrastados con Antonio y PG.
- **Cadena:** 1) `[L E]` `MarginalReuse`, `MaintenanceContinuity`, `RelationshipCost`, `ContinuityEconomics`, `ProductionEconomy` y `CollectionState` (condicionales); `[D A]` compara escenarios con supuestos explícitos y moneda; la aritmética es de Antonio; separa precio autorizado de hipotético; ahorro no medido ⇒ `unknown`; 2) `[C A] llm_generate` `incremental-contribution@v1` → `IncrementalContribution{scenarios[{scenarioRef, kind:"ampliacion"|"mantenimiento"|"sin_continuidad", cost?, currency?, priceAssumed?, contribution?, evidenceRefs[], confidence, assumptions[], unknowns[]}], comparisonBasis, decisionNeeded[]}`; 3) `[P E] save_artifact` escenarios etiquetados no realizados.
- **SOPs nativos:** `conciliacion-mensual` (E/A) de Antonio; `resumen-negocio` (E) formato.
- **Capacidades:** `query_business` (E), `files.ts` (E); sin cálculo financiero propio.
- **GAP:** `IncrementalContribution`; precio no aprobado; ahorro por reutilización sin medir; coste de soporte ausente.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Alfonso; Documentos con supuestos; LAIA no aprueba precio ni gasto.

## L-10-5 · Identificar comunicación autorizada
- **Objetivo:** recursos de comunicación autorizada de Ana, Carla y Files (referencias, casos, guías).
- **Cadena:** 1) `[L E]` `AuthorizedClientMap`, `UsageOrientation`, `ContinuityResources`, `ReferenceConsent`, `CasePermission` y `AuthorizedMaterial` (condicionales); `[D A]` enlaza activo, permiso, alcance, canal y versión; permiso denegado o revocado ⇒ excluido; 2) `[C A] llm_generate` `authorized-comms@v1` → `AuthorizedComms{items[{assetRef, version, consentRefs[], permittedScope[], channels[], expiry?, state:"autorizado"|"pendiente"|"denegado", evidenceRefs[]}], gaps[], limits[]}`; 3) `[P E] save_artifact` recursos; autorizado no es enviado ni publicado.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin publicación.
- **GAP:** `AuthorizedComms`; permiso genérico; revocación; canal no permitido; versión sin aprobar.
- **Handoffs/UX/bitácora:** a Ana, Carla y Juan; Documentos con permiso; LAIA registra consentimiento solo con fuente.

## L-10-6 · Relacionar preguntas con nuevas ofertas
- **Objetivo:** hipótesis que relacionan preguntas de clientes con posibles nuevas ofertas.
- **Cadena:** 1) `[L E]` `PostDeliveryQuestions`, `NeedsMap`, `QuestionDeliveryLink`, `OfferKnowledgeCard`, `ExpansionOpportunity` y `KnowledgeGaps` (condicionales); `[D A]` agrupa preguntas por tema y oferta candidata con evidencia; excluye datos privados y clientes identificables; marca muestra pequeña; 2) `[C A] llm_generate` `questions-offers@v1` → `QuestionOffers{hypotheses[{hypRef, questionRefs[], theme, offerRef?, needRefs[], evidenceRefs[], coverage, confidence, limits[], unknowns[], nextStep}], gaps[], decisionNeeded[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos, Ana y Carla; pregunta no es compra.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** RAG (E), tareas/runtime nativos (E), `files.ts` (E).
- **GAP:** `QuestionOffers`; muestra pequeña; pregunta duplicada; oferta no existente.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Carla; Documentos con fuentes; LAIA separa pregunta de oportunidad.

## L-10-7 · Mantener captación de clientes nuevos
- **Objetivo:** cartera abierta manteniendo captación de clientes nuevos (M, N y otros) junto a clientes actuales.
- **Cadena:** 1) `[L E]` `BalancedPipeline`, `InboundItem`, `ActivityReal`, `NewBusinessEconomics`, `NewBusinessAssets` y `ContinuityRisk` (condicionales); `[D A]` verifica que captación y atención a clientes actuales avanzan sin bloquearse; identifica bloqueos por encargo sin reasignar; 2) `[C A] llm_generate` `open-pipeline@v1` → `OpenPipeline{asOf, newBusiness[{opportunityRef, state, nextStep, evidenceRefs[], blockers[]}], currentClients[{clientRef, state, pendingRefs[], blockers[]}], balanceFinding, risks[], unknowns[]}`; 3) `[P E] save_artifact` cartera abierta; sin detener clientes actuales ni inventar oportunidades.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), `prepare_email` (E) borrador.
- **GAP:** `OpenPipeline`; captación bloqueada; cliente actual sin seguimiento; respuesta incierta no se repite.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Carla; Task Planner cartera; LAIA conecta sin cuello de botella.

## L-10-8 · Consolidar aprendizaje colectivo
- **Objetivo:** fichas candidatas de aprendizaje colectivo con Juan y RAG, y continuidad de la operación.
- **Cadena:** 1) `[L E]` `GeneralCardCandidate`, `KnowledgeCard`, `BusinessSopCandidate`, `KnowledgeGaps`, `DeliveryProofs`, `AcceptanceStatus`, `CollectionState` y recibos del día (condicionales); `[D A]` agrega por referencia y revisión, sin doble conteo; agrupa aprendizajes con evidencia repetida y retira datos privados; separa resultado, objetivo y propuesta; 2) `[C A] llm_generate` `collective-view@v1` → `ExecutiveView{asOf, factsRefs[], progress[], blockers[], pendingDecisions[{decisionRef, optionsRefs[], humanDecisionRef?}], cardsCandidateRefs[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` fichas candidatas y vista; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` coordina atención a clientes anteriores y nuevos encargos sin sustituir decisiones; evaluación D10 y revisión humana antes de D11.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E), RAG (E) descriptivo; bitácora 10 min con scheduler/runtime existente (N/A), no automatizada.
- **GAP:** `ExecutiveView`, `LogCut`; ficha sin fuente; hecho sin recibo; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a Alfonso, fundador, Juan y profesionales; vista con fuentes y cobertura; bitácora reproducible y sin spam.

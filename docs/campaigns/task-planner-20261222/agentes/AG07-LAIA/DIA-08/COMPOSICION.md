# LAIA — descomposición técnica granular D08

Ventana D08 (08:00–16:50), ocho sprints originales. Fuente [DIA-08 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-08.md), storytelling `agntiapro-tenant@fc55e715.../01-LAIA/DIA-08.md` y dirección D08. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, scheduler y proveedores. LAIA no crea otro orquestador, tablero ni store.

## L-08-1 · Leer cartera y compromisos vigentes
- **Objetivo:** situación actual de cartera y compromisos vigentes (G activo, F en aceptación, H propuesto, A–E en seguimiento).
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `query_business` sobre `EngagementEligibility`, `AcceptanceStatus`, `CollectionState`, `ProductionStatus` y cartera (condicionales); `[D A]` agrupa por encargo con estado confirmado y fuente; separa vigente, propuesto y cerrado; 2) `[C A] llm_generate` `current-state@v1` → `CurrentState{asOf, commitments[{engagementRef, state, acceptanceRef?, obligationsState?, productionRefs[], confirmation:"confirmada"|"parcial"|"sin_confirmar", unknowns[]}], proposedRefs[], gaps[]}`; 3) `[P E] save_artifact` situación actual; sin recibo no es confirmado.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), `query_business` (E).
- **GAP:** `CurrentState`; estado sin recibo; compromiso sin fecha; encargo huérfano.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y Pedro; Task Planner estado real; LAIA no convierte propuesta en compromiso.

## L-08-2 · Anticipar demanda comercial
- **Objetivo:** escenarios de demanda comercial anticipada con Marcos y datos de Ventas (H, I, K, L, M).
- **Cadena:** 1) `[L E]` `QualifiedPortfolio`, `SegmentAudit`, `OfferDraft`, `ExpansionReview`, `FunnelMeasure` y `NegotiationStep` (condicionales); `[D A]` agrupa por segmento y etapa con denominadores, separa escenario de hecho; no usa cupos artificiales; 2) `[C A] llm_generate` `commercial-demand@v1` → `CommercialDemand{scenarios[{scenarioRef, segments[], pipelineBasisRefs[], assumptions[], evidenceRefs[], confidence, unknowns[]}], hiringRefs?, constraints[], decisionNeeded[]}`; 3) `[P E] save_artifact` escenarios; sin base ⇒ `insuficiente`.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cálculos; `preparar-propuesta-piloto` no.
- **Capacidades:** `files.ts` (E), `query_business` (E); sin cálculo financiero propio.
- **GAP:** `CommercialDemand`; etapa sin instrumentar; cartera joven; escenario tomado como ingreso.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Alfonso; Documentos con supuestos; LAIA no aprueba gasto.

## L-08-3 · Contrastar capacidad productiva
- **Objetivo:** recursos y restricciones contrastando capacidad productiva de Pedro y worker.
- **Cadena:** 1) `[L E]` `DemonstratedCapacity`, `CapacityConstraints`, `ProductionStatus`, `LatencyMeasure`, `ReworkMeasure` y `CapacityObserved` (condicionales); `[D A]` cruza entregas activas (G, F, H propuesto), throughput medido y recursos; capacidad no medida ⇒ `unknown`; 2) `[C A] llm_generate` `production-capacity@v1` → `ProductionCapacity{asOf, services[{serviceRef, measuredThroughput?, maxDeliveries?, activeWorkRefs[], constraintsRefs[], unknowns[]}], sharedResources[], risks[], coverage}`; 3) `[P E] save_artifact` recursos y restricciones; no reasigna ni detiene entregas.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** tareas/runtime nativos (E), worker (E), `files.ts` (E); `code_run` (E) estado incierto se reconcilia.
- **GAP:** `ProductionCapacity`; throughput sin recibo; cuello de botella sin evidencia; recurso compartido.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Alfonso; Task Planner estado real; LAIA no oculta bloqueos.

## L-08-4 · Contrastar liquidez y gasto
- **Objetivo:** límites acreditados contrastando liquidez y gasto con Antonio y PG.
- **Cadena:** 1) `[L E]` `AccreditedLiquidity`, `ProjectedLiquidity`, `IncrementalSpend`, `AcquisitionOptions`, `CollectionState` y `CostCoverage` (condicionales); `[D A]` separa caja acreditada de previsión; la aritmética es de Antonio; gasto solo si está aprobado; 2) `[C A] llm_generate` `accredited-limits@v1` → `AccreditedLimits{asOf, cashAvailable?, currency?, committedOutflows?, projectedGap?, spendApprovedRefs[], spendProposedRefs[], limits[], assumptions[], unknowns[]}`; 3) `[P E] save_artifact` límites acreditados; previsión no es liquidez disponible.
- **SOPs nativos:** `conciliacion-mensual` (E/A) de Antonio; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `query_business` (E); sin movimiento de fondos.
- **GAP:** `AccreditedLimits`; cobro no acreditado; gasto sin aprobación; obligación sin cuantificar.
- **Handoffs/UX/bitácora:** a Antonio, Alfonso y fundador; Documentos con fuente y estado; LAIA no autoriza gasto.

## L-08-5 · Relacionar campañas y comunidades
- **Objetivo:** iniciativas relacionando campañas y comunidades de Ana y Carla.
- **Cadena:** 1) `[L E]` `CampaignFamily`, `CampaignState`, `CampaignAsset`, `VariantChecklist`, `CommunityRefresh`, `DistributionQueue` y `RightsRegister` (condicionales); `[D A]` enlaza por familia, activo, versión y canal; excluye datos privados y activos sin derecho; 2) `[C A] llm_generate` `campaign-initiative@v1` → `CampaignInitiatives{items[{initiativeRef, familyRef, assetRefs[], versionRefs[], channelRefs[], communityRefs[], evidenceRefs[], state:"borrador"|"aprobado"|"publicado"|"bloqueado", limits[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` iniciativas; aprobado no es publicado; comunidad no es canal propio.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `verificar-base-contacto` (E/A) aporte.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin publicación.
- **GAP:** `CampaignInitiatives`; recibo sin conciliar; derecho revocado; regla comunitaria ausente.
- **Handoffs/UX/bitácora:** a Ana, Carla y Alfonso; Documentos con estado; LAIA no confunde iniciativa con resultado.

## L-08-6 · Recuperar patrones reutilizables
- **Objetivo:** recursos pertinentes recuperando patrones reutilizables de Juan y RAG.
- **Cadena:** 1) `[L E] retrieve/recall_memory` sobre `KnowledgeCard`, `BusinessSopCandidate`, `ComponentPattern`, `TemplateDraft`, `CandidateMemory` y `RightsRegister` (condicionales); `[D A]` comprueba vigencia, revisión, derechos y ausencia de datos privados; patrón no revisado ⇒ `candidate`; 2) `[C A] llm_generate` `reusable-resources@v1` → `ReusableResources{items[{resourceRef, kind, version, reviewRef?, rightsRefs[], relevance, limits[], status, reusable:boolean|"unknown"}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` recursos pertinentes; no activa RAG ni SOP; decisión de Alfonso.
- **SOPs nativos:** ninguno activa conocimiento; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); cambios RAG001/RAG011 solo candidatos.
- **GAP:** `ReusableResources`; patrón sin revisión; derecho dudoso; dato privado.
- **Handoffs/UX/bitácora:** a Juan, Pedro y Alfonso; Documentos con estado; LAIA separa recurso de activo.

## L-08-7 · Proponer repriorización sin cancelar compromisos
- **Objetivo:** plan candidato que reprioriza la segunda ola sin cancelar compromisos (G, H, A–E).
- **Cadena:** 1) `[L E]` `CurrentState`, `CommercialDemand`, `ProductionCapacity`, `AccreditedLimits`, `CampaignInitiatives`, `ReusableResources`, `ContinuityRisk` y `IncidentMap` (condicionales); `[D A]` propone orden y asignación preliminar comprobando que ningún compromiso vigente se cancela ni queda sin responsable; exclusión explícita de tareas no elegibles; 2) `[C A] llm_generate` `reprioritization@v1` → `Reprioritization{planRef, proposedOrder[{workRef, ownerProposedRef, rationaleRefs[], evidenceRefs[], dependsOn[], reversible}], preservedCommitments[], deferredRefs[], blockers[], unknowns[], decisionNeeded}`; 3) `[P E] save_artifact` + `[P A]` handoff propuesto a responsables y Alfonso; sin reasignar por sí misma.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `revisar-pipeline` (E/A) formato.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); sin scheduler nuevo.
- **GAP:** `Reprioritization`; tarea no elegible; capacidad no medida; reasignación automática prohibida.
- **Handoffs/UX/bitácora:** a Alfonso, Pedro y Marcos; Task Planner estado real; LAIA no reasigna ni cancela.

## L-08-8 · Elevar decisiones y liberar trabajo elegible
- **Objetivo:** continuidad elevando decisiones y liberando trabajo elegible hacia D09.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `Reprioritization`, `DeliveryProofs`, `AcceptanceStatus`, `CollectionState` y recibos del día (condicionales); `[D A]` agrega por referencia y revisión, sin doble conteo; identifica trabajo elegible (alcance, autorización, anticipo y capacidad) y decisiones que bloquean; separa resultado, objetivo y propuesta; 2) `[C A] llm_generate` `executive-view@v1` → `ExecutiveView{asOf, factsRefs[], progress[], blockers[], pendingDecisions[{decisionRef, optionsRefs[], humanDecisionRef?}], eligibleWorkRefs[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` vista ejecutiva; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` entrega activa (G, F) y seguimiento A–E continúan; evaluación D08 y revisión humana antes de D09.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E); bitácora 10 min con scheduler/runtime existente (N/A), no automatizada.
- **GAP:** `ExecutiveView`, `LogCut`; hecho sin fuente; decisión ya tomada; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a Alfonso, fundador y profesionales; vista con fuentes y cobertura; bitácora reproducible y sin spam.

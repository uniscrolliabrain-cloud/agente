# LAIA — descomposición técnica granular D09

Ventana D09 (08:00–16:50), ocho sprints originales. Fuente [DIA-09 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-09.md), storytelling `agntiapro-tenant@fc55e715.../01-LAIA/DIA-09.md` y dirección D09. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, scheduler y proveedores. LAIA no crea otro orquestador, tablero ni store.

## L-09-1 · Leer necesidades profundas de clientes
- **Objetivo:** problemas con evidencia desde necesidades profundas de clientes y Marcos/RAG (I, K, L, N, O).
- **Cadena:** 1) `[L E] save_artifact`/`recall_memory` de `ComplexNeeds`, `ProcessDiagnosis`, `DecisionMap`, `ExplicitSignals` y `HypothesisHandoff` (condicionales); `[D A]` comprueba evidencia y fuente por necesidad, separa necesidad observada de hipótesis; retira datos privados; 2) `[C A] llm_generate` `deep-needs@v1` → `DeepNeeds{asOf, needs[{needRef, clientRef?, description, status:"observada"|"hipotesis", evidenceRefs[], sourceRefs[], unknowns[]}], gaps[], limits[]}`; 3) `[P E] save_artifact` problemas con evidencia; sin fuente no es observada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E), `query_business` (E).
- **GAP:** `DeepNeeds`; necesidad supuesta; hilo no disponible; dato sensible.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Alfonso; Documentos con fuentes; LAIA no convierte hipótesis en hecho.

## L-09-2 · Contrastar solución mínima y ampliada
- **Objetivo:** opciones técnicas contrastando la solución mínima y la ampliada de Pedro y Files.
- **Cadena:** 1) `[L E]` `MinimalIntervention`, `ExpandedJourney`, `TechnicalBrief`, `IntegralDemo` y `ProductionStatus` (condicionales); `[D A]` compara alcance, evidencia y estado (comprobado/propuesta/bloqueado); demo no es producto; no modifica contrato vigente; 2) `[C A] llm_generate` `technical-options@v1` → `TechnicalOptions{options[{optionRef, kind:"minima"|"ampliada", scopeRefs[], evidenceRefs[], status, contractImpact, effortEstimate?, limitations[], unknowns[]}], comparisonBasis, gaps[]}`; 3) `[P E] save_artifact` opciones técnicas; sin prometer disponibilidad.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `auditar-web-lead` (E/A) si aplica.
- **Capacidades:** `files.ts` (E), `webstudio.artifact.inspect` (E/A); sin registro de capacidad nueva.
- **GAP:** `TechnicalOptions`; módulo no comprobado; contrato vigente afectado; dependencia de acceso.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Alfonso; Documentos con estado; LAIA no oculta bloqueos.

## L-09-3 · Relacionar mercado y comunicación
- **Objetivo:** propuesta de valor relacionando mercado y comunicación de Ana y Carla.
- **Cadena:** 1) `[L E]` `DecisionMap`, `MarketAlternatives`, `DiscoveryMessage`, `EvaluationResource`, `ClosingKit` y `ExplicitSignals` (condicionales); `[D A]` enlaza problema–evidencia–mensaje; excluye claims sin prueba y datos privados; 2) `[C A] llm_generate` `value-proposition@v1` → `ValueProposition{hypRef, needsRefs[], marketRefs[], messagesRefs[], evidenceRefs[], claimsVerifiedRefs[], gaps[], limits[], unknowns[]}`; 3) `[P E] save_artifact` propuesta de valor; marketing no es prueba de resultado.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** RAG (E), `files.ts` (E); sin analítica nueva.
- **GAP:** `ValueProposition`; comparación sin prueba; claim sin verificar; muestra pequeña.
- **Handoffs/UX/bitácora:** a Ana, Carla y Alfonso; Documentos con cobertura y límites; LAIA no afirma superioridad.

## L-09-4 · Contrastar economía y riesgo
- **Objetivo:** escenarios económicos contrastando economía y riesgo de las opciones con Antonio y PG.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de `MinimalEconomics`, `ExpandedEconomics`, `MarginSensitivity`, `ValueClaims`, `OptionEconomics` y `BusinessRecommendation` (condicionales); `[D A]` compara escenarios con supuestos explícitos y moneda; la aritmética es de Antonio; separa precio autorizado de hipotético; no suma escenarios como caja; 2) `[C A] llm_generate` `option-economy@v1` → `OptionEconomy{clientRef?, options[{optionRef, cost?, priceAssumed?, margin?, currency?, evidenceRefs[], risks[], confidence, assumptions[], unknowns[]}], comparisonBasis, decisionNeeded[]}`; 3) `[P E] save_artifact` escenarios etiquetados no realizados.
- **SOPs nativos:** `conciliacion-mensual` (E/A) de Antonio; `resumen-negocio` (E) formato.
- **Capacidades:** `query_business` (E), `files.ts` (E); sin cálculo financiero propio.
- **GAP:** `OptionEconomy`; margen sin precio aprobado; coste no medido; riesgo sin base.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Alfonso; Documentos con supuestos; LAIA no aprueba precio ni gasto.

## L-09-5 · Identificar conocimiento faltante
- **Objetivo:** preguntas y fuentes sobre conocimiento faltante con Juan y RAG.
- **Cadena:** 1) `[L E]` `ProfessionalQuestions`, `SectorSources`, `TechnicalSources`, `MarketSources`, `EconomicSources`, `ContradictionCheck` y `CardRelations` (condicionales); `[D A]` agrupa huecos por pregunta, fuente y responsable; separa dato faltante de contradicción; marca antigüedad; 2) `[C A] llm_generate` `knowledge-gaps@v1` → `KnowledgeGaps{gaps[{gapRef, kind:"dato"|"fuente"|"contradiccion"|"antiguedad"|"relacion", question, affectsRefs[], ownerRef, requestedAction, blocking, unknowns[]}], sourcesProposedRefs[], empty:boolean}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y responsables; sin activar RAG ni inventar fuente.
- **SOPs nativos:** `resumen-negocio` (E) formato; `verificar-base-contacto` (E/A) aporte.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); cambios RAG014/RAG018/011/012/024 solo candidatos.
- **GAP:** `KnowledgeGaps`; hueco sin responsable; contradicción sin resolver; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y responsables; Documentos con dependencias; LAIA no consolida conocimiento sin revisión.

## L-09-6 · Comparar impacto y complejidad
- **Objetivo:** alternativas justificadas comparando impacto y complejidad de la cartera de alto valor.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `DeepNeeds`, `TechnicalOptions`, `ValueProposition`, `OptionEconomy`, `KnowledgeGaps`, `ProductionCapacity` y `ContinuityRisk` (condicionales); `[D A]` prioriza por impacto con evidencia, complejidad, capacidad y riesgo; excluye las que ponen en riesgo entregas activas (G, H, I) y atención a clientes; 2) `[C A] llm_generate` `impact-complexity@v1` → `ImpactComplexity{alternatives[{altRef, impactBasisRefs[], complexityRefs[], evidenceRefs[], capacityFit, risks[], blockers[], reversible, decisionNeeded}], recommendedOrderRefs[], unknowns[]}`; 3) `[P E] save_artifact` alternativas justificadas; sin reasignar ni lanzar.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `plan-implementacion-piloto` (E) esfuerzo.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); sin efecto comercial.
- **GAP:** `ImpactComplexity`; impacto no medido; complejidad subestimada; decisión ya tomada.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y Pedro; Task Planner estado real; alternativas con fuente.

## L-09-7 · Mantener reparaciones y entregas actuales
- **Objetivo:** continuidad de reparaciones y entregas actuales mientras se explora alto valor (G, H, I, K).
- **Cadena:** 1) `[L E]` `ProductionStatus`, `IncidentMap`, `EngagementEligibility`, `AcceptanceStatus`, `CollectionFollowup` y recibos (condicionales); `[D A]` distingue trabajo elegible de bloqueado por acceso/anticipo; identifica incidencias y no cancela ni reasigna; no repite efectos inciertos; 2) `[C A] llm_generate` `continuity-status@v1` → `ContinuityStatus{asOf, engagements[{engagementRef, state, eligibleWorkRefs[], blockedRefs[], incidentRefs[], acceptanceRef?, nextStep, unknowns[]}], risks[], independentWorkRefs[]}`; 3) `[P E] save_artifact` continuidad; entregas activas no se detienen por exploraciones.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) contexto; `revisar-pipeline` (E) formato.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); `code_run`/`code_await` (E) estado incierto se reconcilia.
- **GAP:** `ContinuityStatus`; acceso pendiente de I; incidencia sin evidencia; entrega en curso ≠ aceptada.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Alfonso; Task Planner estado por encargo; LAIA registra recibos confirmados.

## L-09-8 · Presentar propuestas de alto valor
- **Objetivo:** decisiones del fundador presentando propuestas de alto valor coordinadas (revisión H y próximos encargos).
- **Cadena:** 1) `[L E]` `DeepNeeds`, `TechnicalOptions`, `ValueProposition`, `OptionEconomy`, `KnowledgeGaps`, `ImpactComplexity`, `ContinuityStatus` y `DeliveryProofs` del día; `[D A]` agrega por referencia y revisión, sin doble conteo; separa resultado, objetivo y propuesta; 2) `[C A] llm_generate` `executive-view@v1` → `ExecutiveView{asOf, factsRefs[], progress[], blockers[], pendingDecisions[{decisionRef, optionsRefs[], humanDecisionRef?}], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` vista ejecutiva; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` coordina revisión H y próximos encargos sin sustituir decisión; evaluación D09 y revisión humana antes de D10.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E); bitácora 10 min con scheduler/runtime existente (N/A), no automatizada.
- **GAP:** `ExecutiveView`, `LogCut`; hecho sin fuente; decisión ya tomada; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a Alfonso, fundador y profesionales; vista con fuentes y cobertura; bitácora reproducible y sin spam.

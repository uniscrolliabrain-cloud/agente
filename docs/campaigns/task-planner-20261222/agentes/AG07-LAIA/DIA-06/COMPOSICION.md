# LAIA — descomposición técnica granular D06

Ventana D06 (08:00–16:50), ocho sprints originales. Fuente [DIA-06 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-06.md), storytelling `agntiapro-tenant@fc55e715.../01-LAIA/DIA-06.md` y dirección D06. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, scheduler y proveedores. LAIA no crea otro orquestador, tablero ni store.

## L-06-1 · Leer alianzas exploratorias
- **Objetivo:** relaciones no contractuales: leer alianzas exploratorias sin convertirlas en acuerdos.
- **Cadena:** 1) `[L E] save_artifact`/`query_business` de `AllyMap`, `ComplementarityHypothesis`, `AgreementOptions` de Marcos y `MutualValue` de Ana (condicionales); `[D A]` comprueba referencias, versión y ausencia de firma/compromiso; etiqueta exploratoria; 2) `[C A] llm_generate` `alliance-read@v1` → `AllianceRead{asOf, alliances[{allyRef, stage:"contacto"|"exploracion"|"negociacion"|"acuerdo"|"descartado", evidenceRefs[], commitments:false, decisionRefs[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` relaciones no contractuales; ninguna alianza se presenta como firmada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `preparar-propuesta-piloto` no.
- **Capacidades:** `files.ts` (E), `query_business` (E); sin firma electrónica.
- **GAP:** `AllianceRead`; etapa sin evidencia; acuerdo verbal; J solo exploratorio.
- **Handoffs/UX/bitácora:** a Marcos, Alfonso y Ana; Documentos con etapa; LAIA separa exploración de compromiso.

## L-06-2 · Relacionar canales y comunidades
- **Objetivo:** opciones de distribución relacionando canales y comunidades de Ana y Carla.
- **Cadena:** 1) `[L E]` `LocalChannelMap`, `CommunityFit`, `RelationMap`, `CommunityContext` y `ChannelCost` (condicionales); `[D A]` relaciona por territorio/tema y excluye fuentes sin permiso de contacto; 2) `[C A] llm_generate` `distribution-options@v1` → `DistributionOptions{options[{optionRef, channelRefs[], communitiesRefs[], evidenceRefs[], costRefs[], attribution:"comprobada"|"parcial"|"insuficiente", participationRuleRefs[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` opciones de distribución; sin valorar relaciones como ventas.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `auditar-web-lead` no.
- **Capacidades:** RAG (E), `files.ts` (E); sin analítica nueva.
- **GAP:** `DistributionOptions`; reglas comunitarias ausentes; atribución insuficiente; coste sin fuente.
- **Handoffs/UX/bitácora:** a Ana, Carla y Alfonso; Documentos con cobertura; LAIA no convierte comunidad en canal propio.

## L-06-3 · Contrastar viabilidad técnica
- **Objetivo:** límites y demos tras contrastar viabilidad técnica con Pedro.
- **Cadena:** 1) `[L E]` `TechnicalDossier`, `ProblemMap`, `AfterHoursDemo`, `PerformanceDiagnosis`, `BookingPaymentFlow` y `PartnerFeasibility` (condicionales); `[D A]` separa demo, diagnóstico, propuesta y bloqueo; verifica evidencia y límites; demo no es producto terminado; 2) `[C A] llm_generate` `technical-feasibility@v1` → `TechnicalFeasibility{options[{optionRef, status:"demo"|"diagnostico"|"propuesta"|"bloqueado", evidenceRefs[], limits[], prerequisites[], accessBlockers[], unknowns[]}], capacityNotesRefs[]}`; 3) `[P E] save_artifact` límites y demos; sin prometer integración ni publicación.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `auditar-web-lead` (E/A) si aplica.
- **Capacidades:** `files.ts` (E), `webstudio.artifact.inspect` (E/A); sin registro de capacidad nueva.
- **GAP:** `TechnicalFeasibility`; dependencia de acceso; demo privada sin validar con cliente; esfuerzo no medido.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Alfonso; Documentos con estado; LAIA no oculta bloqueos.

## L-06-4 · Contrastar economía de colaboración
- **Objetivo:** escenarios de economía de colaboración con Antonio y PG.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de `CollaborationEconomics`, `LiquidityScenario`, `DistributionAlternatives`, `MaintenanceEconomics` y `CashForecast` (condicionales); `[D A]` compara escenarios con supuestos explícitos y moneda; no suma escenarios como caja; la aritmética es de Antonio; 2) `[C A] llm_generate` `collaboration-economy@v1` → `CollaborationEconomy{scenarios[{scenarioRef, refs[], costRefs[], margin?, liquidityRef?, confidence, assumptions[], unknowns[]}], comparisonBasis, decisionNeeded[]}`; 3) `[P E] save_artifact` escenarios etiquetados no realizados.
- **SOPs nativos:** `conciliacion-mensual` (E) de Antonio; `resumen-negocio` (E) formato.
- **Capacidades:** `query_business` (E), `files.ts` (E); sin cálculo financiero propio.
- **GAP:** `CollaborationEconomy`; comisión sin contrato; coste recurrente no medido; liquidez incierta.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Alfonso; Documentos con supuestos; LAIA no aprueba gasto.

## L-06-5 · Identificar requisitos y fuentes
- **Objetivo:** dependencias de requisitos y fuentes identificadas con Juan (obligaciones, permisos, J).
- **Cadena:** 1) `[L E]` `ObligationInventory`, `OfficialRequirement`, `ObligationReview`, `InterventionPermission`, `CollaborationDossier` y `AdminEscalation` (condicionales); `[D A]` comprueba fuente, fecha y estado confirmado/interpretación; enlaza requisito con encargo/opción; 2) `[C A] llm_generate` `requirement-deps@v1` → `RequirementDeps{deps[{depRef, kind:"obligacion"|"permiso"|"administrativa"|"asesor", status:"confirmada"|"supuesta"|"pendiente", sourceRefs[], affectsRefs[], ownerRef, dueOn?, unknowns[]}], advisorQuestions[]}`; 3) `[P E] save_artifact` dependencias; interpretación no es obligación.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `files.ts` (E), `query_business` (E).
- **GAP:** `RequirementDeps`; fuente oficial no leída; permiso de E en revisión del titular; asesor pendiente.
- **Handoffs/UX/bitácora:** a Juan, Antonio y Alfonso; Documentos con fuente y estado; LAIA no da asesoría jurídica.

## L-06-6 · Comparar exploraciones independientes
- **Objetivo:** cartera de hipótesis comparando exploraciones independientes sin sumar como hechos.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `AllianceRead`, `DistributionOptions`, `TechnicalFeasibility`, `CollaborationEconomy` y `RequirementDeps` del día; `[D A]` agrupa hipótesis por opción, evidencia y coste, excluye duplicados, separa lo que requiere decidir; 2) `[C A] llm_generate` `hypothesis-portfolio@v1` → `HypothesisPortfolio{asOf, hypotheses[{hypRef, summary, kind, evidenceRefs[], costRefs[], prerequisites[], status:"exploratoria"|"accesible"|"bloqueada", decisionNeeded}], recommendedOrderRefs[], unknowns[]}`; 3) `[P E] save_artifact` cartera de hipótesis; ninguna se convierte en oferta comprometida.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); sin efecto comercial.
- **GAP:** `HypothesisPortfolio`; evidencia débil; combinación tratada como hecho; coste ausente.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y Pedro; Task Planner estado real; alternativas con fuente.

## L-06-7 · Proteger continuidad de compromisos
- **Objetivo:** riesgos actuales y continuidad de compromisos vigentes (clientes existentes, entregas E/F, seguimiento de encargos).
- **Cadena:** 1) `[L E]` eventos, `IncidentMap`, `ProductionStatus`, `CollectionFollowup`, `AcceptanceStatus` y recibos (condicionales); `[D A]` distingue compromiso vigente de exploración; identifica riesgo de que lo nuevo desplace lo actual; 2) `[C A] llm_generate` `continuity-risk@v1` → `ContinuityRisk{asOf, commitments[{ref, state, dueOn?, evidenceRefs[], riskRefs[]}], currentRisks[{riskRef, scope, evidenceRefs[], mitigation, ownerRef}], independentWorkRefs[], unknowns[]}`; 3) `[P E] save_artifact` riesgos actuales; no detiene ni reasigna; mantiene atención a clientes existentes.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `revisar-pipeline` (E) patrón.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); `code_run`/`code_await` (E) estado incierto se reconcilia.
- **GAP:** `ContinuityRisk`; compromiso sin fecha; incidente sin evidencia; sin reasignación automática.
- **Handoffs/UX/bitácora:** a Alfonso, Pedro y Antonio; Task Planner bloqueos; LAIA no oculta riesgos.

## L-06-8 · Presentar oportunidades al fundador
- **Objetivo:** dossier sin compromiso con oportunidades y decisiones pendientes para el fundador.
- **Cadena:** 1) `[L E]` `HypothesisPortfolio`, `AllianceRead`, `ContinuityRisk` y `DeliveryProofs`/`AcceptanceStatus`/`BalanceFollowup` del día; `[D A]` agrega por referencia y revisión, sin doble conteo; separa resultado, objetivo y propuesta; 2) `[C A] llm_generate` `executive-view@v1` → `ExecutiveView{asOf, factsRefs[], progress[], blockers[], pendingDecisions[{decisionRef, optionsRefs[], humanDecisionRef?}], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` vista ejecutiva; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` entrega en curso no se detiene por nuevas oportunidades; evaluación D06 y revisión humana antes de D07.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E); bitácora 10 min con scheduler/runtime existente (N/A), no automatizada.
- **GAP:** `ExecutiveView`, `LogCut`; hecho sin fuente; decisión ya tomada; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a Alfonso, fundador y profesionales; vista con fuentes y cobertura; bitácora reproducible y sin spam.

# LAIA — descomposición técnica granular D05

Ventana D05 (08:00–16:50), ocho sprints originales. Fuente [DIA-05 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-05.md), storytelling `agntiapro-tenant@fc55e715.../01-LAIA/DIA-05.md` y dirección D05. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, scheduler y proveedores. LAIA no crea otro orquestador, tablero ni store.

## L-05-1 · Comparar conversión por oferta
- **Objetivo:** indicadores con denominadores de conversión por oferta.
- **Cadena:** 1) `[L E] save_artifact`/`query_business` de Marcos (`MatureOpportunity`, `FunnelMeasure`) y `OfferKnowledgeCard` (condicionales); `[D A]` agrupa por oferta y versión, verifica denominador y cobertura, deduplica; 2) `[C A] llm_generate` `offer-conversion@v1` → `OfferConversion{offerRef, periodRef, entrants?, qualified?, proposals?, accepted?, rates?, coverage, evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` indicadores con denominadores; oferta sin datos ⇒ `unknown`.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cálculos; `resumen-negocio` (E) formato.
- **Capacidades:** `query_business` (E), `files.ts` (E); sin analítica nueva.
- **GAP:** `OfferConversion`; embudo no instrumentado; etapas mezcladas; venta atribuida sin evidencia.
- **Handoffs/UX/bitácora:** a Marcos, Alfonso y Ana; vista con fuentes y cobertura; LAIA no convierte intención en venta.

## L-05-2 · Comparar contribución por servicio
- **Objetivo:** economía con cobertura por servicio a partir de Antonio y Pedro.
- **Cadena:** 1) `[L E]` `ServiceContribution`, `UnitCost`, `EngagementEconomics` de Antonio y `ProductionMap` de Pedro (condicionales); `[D A]` agrupa por servicio sin doble conteo; la aritmética es de Antonio; separa medido, estimado y supuesto; 2) `[C A] llm_generate` `margin-compare@v1` → `MarginComparison{serviceRef, periodRef, revenueRecognized?, directCosts?, contribution?, margin?, coverage, basisRefs[], assumptions[], unknowns[]}`; 3) `[P E] save_artifact` economía con cobertura.
- **SOPs nativos:** `conciliacion-mensual` (E/A) de Antonio; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `query_business` (E); sin cálculo financiero propio.
- **GAP:** `MarginComparison`; margen sin cobertura; moneda mixta; coste indirecto sin criterio.
- **Handoffs/UX/bitácora:** a Antonio y Alfonso; Documentos con método y cobertura; LAIA no recalcula importes.

## L-05-3 · Comparar tiempos y retrabajo
- **Objetivo:** capacidad observada comparando tiempos reales y retrabajo.
- **Cadena:** 1) `[L E]` `ReworkMeasure`, recibos y `ProductionMap` de Pedro (condicionales); `[D A]` compara tiempo planificado, real y retrabajo por encargo; datos ausentes ⇒ `unknown`; 2) `[C A] llm_generate` `capacity-observed@v1` → `CapacityObserved{periodRef, engagements[{engagementRef, plannedMinutes?, realMinutes?, reworkMinutes?, evidenceRefs[]}], bottlenecks[], coverage, unknowns[]}`; 3) `[P E] save_artifact` capacidad observada; sin medir ⇒ no se declara capacidad libre.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); Calendar (E condicional).
- **GAP:** `CapacityObserved`; horas no registradas; fallo sin evidencia; capacidad no medida.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Alfonso; Task Planner estado real; alternativas con fuente.

## L-05-4 · Contrastar demanda y confianza
- **Objetivo:** señales verificables de demanda y confianza desde Ana, Carla y PG.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de `CohortComparison`, `IntentSignals`, `FormatComparison` y `QualityCheck` (condicionales); `[D A]` enlaza señal con evidencia y excluye duplicados, datos privados y métricas sin denominador; 2) `[C A] llm_generate` `demand-trust@v1` → `DemandTrust{periodRef, signals[{signalRef, kind:"demanda"|"confianza", sourceRefs[], coverage, verified:boolean, limits[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` señales verificables; interacción no es compra.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin escucha social ni atribución automática.
- **GAP:** `DemandTrust`; fuente no conectada; señal sin denominador; sentimiento tomado como demanda.
- **Handoffs/UX/bitácora:** a Ana, Carla y Alfonso; Documentos con cobertura y límites; LAIA no afirma retorno.

## L-05-5 · Identificar conocimiento que ahorra trabajo
- **Objetivo:** patrones útiles en documentación y RAG que reducen trabajo repetido.
- **Cadena:** 1) `[L E]` `KnowledgeQueue`, `KnowledgeCard`, `GroundedAnswer` y `BusinessSopCandidate` de Juan (condicionales); `[D A]` relaciona preguntas repetidas con respuestas reutilizables, comprueba revisión y retira datos privados; 2) `[C A] llm_generate` `useful-knowledge@v1` → `UsefulKnowledge{patternRef, kind, reuseCountBasis, sourceRefs[], savingHypothesis, privacyChecks[], reviewRef?, gaps[], unknowns[]}`; 3) `[P E] save_artifact` patrones útiles; no activa RAG ni SOP; decisión de Alfonso.
- **SOPs nativos:** ninguno activa conocimiento; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin registro de capacidad.
- **GAP:** `UsefulKnowledge`; ahorro no medido; ficha sin revisión; RAG001/RAG011 solo candidatos.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y Pedro; Documentos con estado; LAIA separa ahorro potencial de medido.

## L-05-6 · Formular combinaciones de crecimiento
- **Objetivo:** hipótesis transversales que combinen demanda, capacidad y conocimiento.
- **Cadena:** 1) `[L E]` `OfferConversion`, `MarginComparison`, `CapacityObserved`, `DemandTrust` y `UsefulKnowledge` del día; `[D A]` comprueba evidencia mínima por combinación y evita sumar hipótesis como hechos; 2) `[C A] llm_generate` `growth-combination@v1` → `GrowthCombination{comboRef, components[{kind, ref}], hypothesis, evidenceRefs[], expectedMechanism, risks[], unknowns[], decisionNeeded}`; 3) `[P E] save_artifact` + `[P A]` handoff por tareas nativas a responsables; sin lanzar campañas ni comprometer capacidad.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** RAG (E), tareas/runtime nativos (E), `files.ts` (E); sin efecto comercial.
- **GAP:** `GrowthCombination`; combinación sin evidencia; coste ausente; decisión ya tomada.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y Pedro; hipótesis con fuentes y desconocidos; no reasigna.

## L-05-7 · Contrastar costes y compromisos
- **Objetivo:** escenarios de costes y compromisos con Antonio y Pedro.
- **Cadena:** 1) `[L E]` `CostBases`, `CashForecast`, `EngagementEligibility` y `ProductionMap` (condicionales); `[D A]` cruza obligaciones (anticipos/saldos), compromisos de producción y costes con moneda explícita; importes y cálculos son de Antonio; 2) `[C A] llm_generate` `cost-commitment@v1` → `CostCommitment{scenarioRef, asOf, commitments[{kind, ref, dueOn?, amount?, currency?, evidenceRefs[]}], capacityRisks[], unknowns[], assumptions[]}`; 3) `[P E] save_artifact` escenarios etiquetados; sin inventar caja ni beneficio.
- **SOPs nativos:** `conciliacion-mensual` (E) de Antonio; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), Kernel/aprobaciones (E) referencia; Calendar (E condicional).
- **GAP:** `CostCommitment`; compromiso sin fecha; coste sin fuente; capacidad ya comprometida.
- **Handoffs/UX/bitácora:** a Antonio, Pedro y Alfonso; Documentos con supuestos y estado; sin decisión automática.

## L-05-8 · Presentar prioridades y mantener entregas
- **Objetivo:** decisiones pendientes y entrega en curso simultáneas (producción y captación).
- **Cadena:** 1) `[L E]` `IncidentMap`, `ReleasedCapacity`, `DeliveryProofs`/`AcceptanceStatus`/`BalanceFollowup` y `GrowthCombination` del día; `[D A]` agrega por referencia y revisión, sin doble conteo; separa resultado, objetivo y propuesta; 2) `[C A] llm_generate` `executive-view@v1` → `ExecutiveView{asOf, factsRefs[], progress[], blockers[], pendingDecisions[{decisionRef, optionsRefs[], humanDecisionRef?}], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` vista ejecutiva; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` entrega en curso no se detiene por nuevas hipótesis; evaluación D05 y revisión humana antes de D06.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E); bitácora 10 min con scheduler/runtime existente (N/A), no automatizada.
- **GAP:** `ExecutiveView`, `LogCut`; hecho sin fuente; decisión ya tomada; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a Alfonso, fundador y profesionales; vista con fuentes y cobertura; bitácora reproducible y sin spam.

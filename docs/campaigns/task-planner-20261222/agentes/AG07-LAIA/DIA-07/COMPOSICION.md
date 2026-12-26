# LAIA — descomposición técnica granular D07

Ventana D07 (08:00–16:50), ocho sprints originales. Fuente [DIA-07 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-07.md), storytelling `agntiapro-tenant@fc55e715.../01-LAIA/DIA-07.md` y dirección D07. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, scheduler y proveedores. LAIA no crea otro orquestador, tablero ni store.

## L-07-1 · Reconstruir cronología real
- **Objetivo:** hechos y ausencias de la semana a partir de registros y recibos.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre eventos, recibos, `AccreditedTimeline` y `DeliveryProofs`/`AcceptanceStatus` (condicionales); `[D A]` ordena por fecha y `ref`, deduplica y marca hechos sin recibo como ausencias; no asciende intención a hecho; 2) `[C A] llm_generate` `real-timeline@v1` → `RealTimeline{periodRef, facts[{at, kind, ref, evidenceRefs[], confirmed:boolean}], absences[{expected, reason, ownerRef}], unknowns[]}`; 3) `[P E] save_artifact` hechos y ausencias; solo con recibo es hecho.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), eventos/store PG (E) como hechos, tareas/runtime nativos (E).
- **GAP:** `RealTimeline`; recibo ausente; eventos dispersos; doble conteo.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y Juan; vista con evidencia y cobertura; LAIA no convierte plan en hecho.

## L-07-2 · Contrastar cartera y conversiones
- **Objetivo:** balance comercial contrastando cartera y conversiones de Marcos con PG.
- **Cadena:** 1) `[L E]` `FunnelMeasure`, `LossAnalysis`, `ProposalPatterns`, `CommercialReconciliation` y `SecondWavePlan` (condicionales); `[D A]` agrupa por etapa y versión, verifica denominador y cobertura, separa oportunidad cualificada de impresión; 2) `[C A] llm_generate` `commercial-balance@v1` → `CommercialBalance{periodRef, stages[{stage, count, denominator, rate?, basisRefs[], unknowns[]}], qualifiedOpportunities?, lossesByReason?, gaps[], limits[]}`; 3) `[P E] save_artifact` balance comercial; sin denominador ⇒ `unknown`.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cálculos; `resumen-negocio` (E) formato.
- **Capacidades:** `query_business` (E), `files.ts` (E); sin analítica nueva.
- **GAP:** `CommercialBalance`; etapa no instrumentada; motivo desconocido; conversión sin fuente.
- **Handoffs/UX/bitácora:** a Marcos, Alfonso y Ana; Documentos con fuentes y cobertura; LAIA no suma intenciones como ventas.

## L-07-3 · Contrastar calidad y capacidad
- **Objetivo:** balance productivo contrastando calidad y capacidad de Pedro con Files.
- **Cadena:** 1) `[L E]` `ProductionTimeline`, `LatencyMeasure`, `FailureAnalysis`, `ProductionStatus`, `CapacityObserved` y `ProductionEconomics` (condicionales); `[D A]` agrupa por encargo y revisión, separa ejecución, espera y retrabajo; verifica recibos y bloqueos; 2) `[C A] llm_generate` `production-balance@v1` → `ProductionBalance{periodRef, engagements[{engagementRef, state, plannedMinutes?, realMinutes?, reworkMinutes?, receiptRefs[], blockedRefs[], unknowns[]}], bottlenecks[], qualityFindings[], coverage}`; 3) `[P E] save_artifact` balance productivo; sin medición ⇒ `unknown`.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), `code_run`/`code_await` (E) estado incierto se reconcilia.
- **GAP:** `ProductionBalance`; recibo incierto; causa no observada; horas no medidas.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Alfonso; Task Planner estado real; LAIA no oculta bloqueos.

## L-07-4 · Contrastar demanda y relaciones
- **Objetivo:** balance de mercado contrastando demanda y relaciones de Ana y Carla.
- **Cadena:** 1) `[L E]` `MessageFunnel`, `AttributionReview`, `ReceptionSignals`, `NeedsMap`, `CommunityMeasure`, `LeadFeedback` y `CommunityEconomics` (condicionales); `[D A]` enlaza señal con fuente, separa alcance, relación y contribución, excluye datos personales y métricas sin denominador; 2) `[C A] llm_generate` `market-balance@v1` → `MarketBalance{periodRef, demand[{signalRef, sourceRefs[], coverage, verified}], relations[{relationRef, state, evidenceRefs[], commercialOutcome?}], gaps[], limits[], unknowns[]}`; 3) `[P E] save_artifact` balance de mercado; relación ≠ venta; interacción ≠ compra.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin escucha social ni atribución automática.
- **GAP:** `MarketBalance`; atribución insuficiente; muestra pequeña; fuente no conectada.
- **Handoffs/UX/bitácora:** a Ana, Carla y Alfonso; Documentos con cobertura y límites; LAIA no afirma retorno real.

## L-07-5 · Contrastar caja y contribución
- **Objetivo:** balance económico contrastando caja y contribución de Antonio con PG.
- **Cadena:** 1) `[L E]` `CashTimeline`, `ReconciliationDiff`, `WeeklyEconomics`, `TermsVariance`, `AcquisitionWeek` y `WeeklyBalance` (condicionales); `[D A]` agrupa por encargo y servicio sin doble conteo; la aritmética es de Antonio; separa acreditado, pendiente, previsto y propuesto; 2) `[C A] llm_generate` `economic-balance@v1` → `EconomicBalance{periodRef, cash[{ref, amount?, currency?, state, evidenceRefs[]}], contribution[{serviceRef, value?, coverage, basisRefs[], unknowns[]}], variances[], attributionSummary, gaps[], limits[]}`; 3) `[P E] save_artifact` balance económico; sin recibo no es caja.
- **SOPs nativos:** `conciliacion-mensual` (E/A) de Antonio; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `query_business` (E); sin cálculo financiero propio.
- **GAP:** `EconomicBalance`; margen sin cobertura; pago no acreditado; coste recurrente sin fuente.
- **Handoffs/UX/bitácora:** a Antonio, Alfonso y fundador; Documentos con método y cobertura; LAIA no recalcula importes.

## L-07-6 · Contrastar memoria y fuentes
- **Objetivo:** lagunas y aprendizaje contrastando memoria y fuentes de Juan con RAG.
- **Cadena:** 1) `[L E]` `AccreditedTimeline`, `FactLabel`, `GapDependencies`, `CandidateMemory` y `KnowledgeQueue` (condicionales); `[D A]` comprueba evidencia por ficha, etiqueta hecho/previsto/hipótesis y detecta lagunas; retira datos privados; 2) `[C A] llm_generate` `memory-balance@v1` → `MemoryBalance{factsCountBasis?, gaps[{gapRef, kind, affectsRefs[], ownerRef, blocking}], learnings[{learningRef, evidenceRefs[], reviewRef?, limits[]}], unknowns[]}`; 3) `[P E] save_artifact` lagunas y aprendizaje; no activa RAG ni SOP; decisión de Alfonso.
- **SOPs nativos:** ninguno activa conocimiento; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); cambios RAG001/RAG011 solo candidatos.
- **GAP:** `MemoryBalance`; ficha sin fuente; aprendizaje no revisado; dato privado.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y responsables; Documentos con estado; LAIA separa memoria candidata de activo.

## L-07-7 · Proponer segunda ola basada en evidencia
- **Objetivo:** alternativas de segunda ola (K, L, M) basadas en evidencia, sin detener producción.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `CommercialBalance`, `ProductionBalance`, `MarketBalance`, `EconomicBalance`, `MemoryBalance`, `SecondWavePlan` y `CampaignCandidate` (condicionales); `[D A]` agrupa alternativas por segmento con evidencia, coste y capacidad; excluye las que comprometen entregas activas (F) y atención a clientes; 2) `[C A] llm_generate` `second-wave-options@v1` → `SecondWaveOptions{asOf, options[{optionRef, segmentRef, evidenceRefs[], costRefs[], capacityFit, risks[], blockers[], reversible, decisionNeeded}], recommendedOrderRefs[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff por tareas nativas; sin lanzar campañas ni comprometer capacidad.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** RAG (E), tareas/runtime nativos (E), `files.ts` (E); sin efecto comercial.
- **GAP:** `SecondWaveOptions`; evidencia débil; coste ausente; ambición tratada como hecho.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y Pedro; hipótesis con fuentes y desconocidos; LAIA no reasigna.

## L-07-8 · Presentar balance sin detener operación
- **Objetivo:** informe de balance y continuidad sin detener la operación; prepara la segunda semana.
- **Cadena:** 1) `[L E]` `RealTimeline`, `CommercialBalance`, `ProductionBalance`, `MarketBalance`, `EconomicBalance`, `MemoryBalance` y `IncidentMap` del día; `[D A]` agrega por referencia y revisión, sin doble conteo; separa resultado, objetivo y propuesta; 2) `[C A] llm_generate` `executive-view@v1` → `ExecutiveView{asOf, factsRefs[], progress[], blockers[], pendingDecisions[{decisionRef, optionsRefs[], humanDecisionRef?}], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` vista ejecutiva; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` entregas activas (F) y continua; evaluación D07 y revisión humana antes de D08.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E); bitácora 10 min con scheduler/runtime existente (N/A), no automatizada.
- **GAP:** `ExecutiveView`, `LogCut`; hecho sin fuente; decisión ya tomada; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a Alfonso, fundador y profesionales; vista con fuentes y cobertura; bitácora reproducible y sin spam.

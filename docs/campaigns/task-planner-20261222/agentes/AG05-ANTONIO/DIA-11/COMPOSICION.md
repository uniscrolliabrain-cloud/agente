# Antonio — descomposición técnica granular D11

Ventana D11 (08:00–16:50), ocho sprints originales. Fuente [DIA-11 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-11.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-11.md` y dirección D11 (reputación y continuidad; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; A2 es una ampliación ficticia. Importes en decimal exacto y moneda explícita.

## ANT-11-1 · 08:00–08:50 · Recuperar evidencias de calidad y reputación
- **Objetivo:** fuentes de calidad y reputación conciliadas para su lectura económica.
- **Cadena:** 1) `[L E]` Files/PG sobre `EvidencePack`, `AcceptanceStatus`, `CollectionState` y `AttributionReport` (condicionales); `[D A]` resuelve referencias y revisión; separa evidencia verificada de afirmación de cliente; importes en decimal exacto; 2) `[C A] llm_generate` `quality-evidence@v1` → `QualityEvidence{evidenceRef, items[{itemRef, kind, sourceRef, verified:boolean, costRefs[], notes}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` fuentes; sin coste inventado.
- **SOPs nativos:** `conciliacion-mensual` (E) patrón de lectura; `revisar-pipeline` (E) no aplica.
- **Capacidades:** `files.ts` (E), PG (E), `clientes.case.read` (E, binding).
- **GAP:** `QualityEvidence`; coste sin recibo; evidencia y afirmación mezcladas; moneda ambigua.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con fuente; LAIA contrasta calidad con prueba.

## ANT-11-2 · 09:00–09:50 · Relacionar activos y oportunidades sin inferir causalidad
- **Objetivo:** atribución condicionada relacionando activos y oportunidades sin causalidad.
- **Cadena:** 1) `[L E]` Marketing, PG, `AssetBrief`, `OpportunityRecord` e `IntakeItem` (condicionales); `[D A]` cruza por cohorte, canal y periodo; calcula tasas con denominador explícito; marca datos incompletos; no atribuye conversión a un activo; 2) `[C A] llm_generate` `attribution-conditions@v1` → `AttributionReport{reportRef, period, cohorts[], links[{assetRef, opportunityRefs[], contactRefs[], uncertainty}], causalClaim:false, gaps[], unknowns[]}`; 3) `[P E] save_artifact` atribución condicionada; sin correlación presentada como causa.
- **SOPs nativos:** `revisar-pipeline` (E/A) agregado; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `/api/analytics/overview` (E), `query_business` (E).
- **GAP:** `AttributionReport`; cohorte sin definir; nexo no registrado; dato personal fuera de ámbito.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con periodo; LAIA registra señal no causal.

## ANT-11-3 · 10:00–10:50 · Comparar negociación y conversión con Marcos
- **Objetivo:** indicadores comparando negociación y conversión con Marcos (L, M, N, P, Q).
- **Cadena:** 1) `[L E]` Ventas, PG, `OfferDraft`/`AdditionalOffer`, `AdvanceCondition` y `OpportunityRecord` (condicionales); `[D A]` cuenta oportunidades reales por etapa; calcula conversión y valor propuesto en decimal exacto; distingue propuesta, aceptación y cobro; 2) `[C A] llm_generate` `pipeline-indicators@v1` → `PipelineIndicators{reportRef, period, stages[{stage, count, value, currency}], rates[{from, to, rate, denominator}], gaps[], evidenceRefs[]}`; 3) `[P E] save_artifact` indicadores + `[P A]` handoff a Marcos; sin previsión de cierre.
- **SOPs nativos:** `revisar-pipeline` (E/A); `conciliacion-mensual` (E) no aplica a pipeline.
- **Capacidades:** PG (E), `sales.quote.calculate` (A) solo con snapshot y aprobación; Ventas (E).
- **GAP:** `PipelineIndicators`; etapa sin registro; tasa sin denominador; oportunidad contada dos veces.
- **Handoffs/UX/bitácora:** a Marcos, Alfonso y LAIA; Documentos con periodo; LAIA distingue pipeline de ingreso.

## ANT-11-4 · 11:00–11:50 · Comparar retrabajo y capacidad liberada con Pedro
- **Objetivo:** mediciones de retrabajo y capacidad liberada con Pedro.
- **Cadena:** 1) `[L E]` recibos, PG, `TestEvidence`, `DeliveryStatus` y registros de tareas (condicionales); `[D A]` cuenta por encargo: tareas repetidas, rechazos, retrabajo y tiempo efectivo; solo con recibos y estados registrados; sin estimar tiempo no medido; 2) `[C A] llm_generate` `rework-measure@v1` → `ReworkMeasure{measureRef, engagementRef, period, reworkItems[{taskRef, reason, evidenceRef}], reworkHours, releasedCapacityHours, sampling, gaps[], unknowns[]}`; 3) `[P E] save_artifact` mediciones + `[P A]` handoff a Pedro y LAIA; sin cifra sin recibo.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica a medición; `conciliacion-mensual` (E) patrón de exactitud.
- **Capacidades:** PG (E), recibos (E), runtime/worker (E) solo lectura de estado; tareas nativas (E).
- **GAP:** `ReworkMeasure`; tiempo no registrado; motivo sin categoría; capacidad liberada estimada como hecho.
- **Handoffs/UX/bitácora:** a Pedro, Alfonso y LAIA; Documentos con fuente; LAIA contrasta retrabajo con calidad.

## ANT-11-5 · 12:00–12:50 · Comparar contribución de contenidos y relaciones
- **Objetivo:** hipótesis económicas comparando contribución de contenidos y relaciones.
- **Cadena:** 1) `[L E]` PG, `ContentFamily`, `AssetBrief`, `RecurringQuestionMap`, `CandidateOpportunity` y `QualityEvidence` (condicionales); `[D A]` estima coste y esfuerzo de contenidos y relaciones con supuestos explícitos; separa coste observado de supuesto; no atribuye contribución causal; 2) `[C A] llm_generate` `content-economics@v1` → `ContentEconomics{economicsRef, period, lines[{lineRef, kind:\"contenido\"|\"relacion\", observedCost, assumedCost, currency, basis, uncertainty}], hypotheses[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` hipótesis económicas; sin decisión de inversión.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) patrón de exactitud.
- **Capacidades:** PG (E), `files.ts` (E), `marketing_segment_audience` (A) solo referencia.
- **GAP:** `ContentEconomics`; coste supuesto como observado; contribución causal; moneda sin declarar.
- **Handoffs/UX/bitácora:** a Ana, Carla, Alfonso y LAIA; Documentos con supuestos; LAIA registra hipótesis no hecho.

## ANT-11-6 · 13:00–13:50 · Mantener liquidez y saldos pendientes
- **Objetivo:** estado actual de liquidez y saldos pendientes (A2 anticipo, K saldo, I saldo solicitado).
- **Cadena:** 1) `[L E] query_business`/PG sobre `CollectionState`, `Invoice`, `PaymentRecord`, `AdvanceCondition` y `CommercialTerms` (condicionales); `[D A]` concilia por encargo: previsto, facturado, cobrado y pendiente en decimal exacto; anticipo abonado ≠ saldo cobrado; solicitud de saldo ≠ cobro; 2) `[C A] llm_generate` `liquidity-state@v1` → `LiquidityState{stateRef, asOf, engagements[{engagementRef, currency, invoiced, collected, pending, advances[], overdueDays?}], cashPosition, gaps[], unknowns[]}`; 3) `[P E] save_artifact` estado actual + `[P A]` handoff a fundador; sin emitir cobro ni prometer pago.
- **SOPs nativos:** `conciliacion-mensual` (E/A) con aritmética exacta; `recordar-pago-vencido` (E) solo verifica deuda real, no cobra.
- **Capacidades:** PG (E), `query_business` (E), `sales.quote.calculate` (A) solo cálculo con aprobación; sin pasarela de pago.
- **GAP:** `LiquidityState`; pago previsto como cobrado; solicitud como deuda; conciliación sin extracto; moneda mixta.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y LAIA; Documentos con fecha de corte; LAIA separa cobro confirmado de pendiente.

## ANT-11-7 · 15:00–15:50 · Consolidar prácticas útiles con Juan
- **Objetivo:** procedimientos candidatos consolidando prácticas útiles con Juan.
- **Cadena:** 1) `[L E]` Files, RAG, `ReworkMeasure`, `LiquidityState`, `PracticeCandidate` y `NarrativeSOP` (condicionales); `[D A]` vincula cada práctica con evidencia de resultado y responsable; solo prácticas con uso registrado; separa práctica validada de propuesta; 2) `[C A] llm_generate` `practice-candidate@v1` → `PracticeCandidate{candidateRef, practice, evidenceRefs[], ownerRef, status:\"validada\"|\"propuesta\", conditions[], exceptions[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan; sin diseñar software ni activar SOP.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; ninguno se activa.
- **Capacidades:** `files.ts` (E), RAG (E), `save_artifact` (E).
- **GAP:** `PracticeCandidate`; práctica sin resultado; propuesta presentada como validada; responsable ausente.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y LAIA; Documentos con versión; LAIA contrasta práctica con recibo.

## ANT-11-8 · 16:00–16:50 · Proponer reasignación de recursos al fundador
- **Objetivo:** decisiones propuestas sobre reasignación de recursos y márgenes.
- **Cadena:** 1) `[L E]` `LiquidityState`, `PipelineIndicators`, `ReworkMeasure`, `ContentEconomics` y `MarginSnapshot` (condicionales); `[D A]` compara márgenes y capacidad con aritmética exacta; calcula escenarios con supuestos explícitos; solo propone, no decide; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}` y `MarginSnapshot{snapshotRef, asOf, margins[{engagementRef, revenue, cost, margin, currency, basis}], gaps[]}`; 3) `[P E] save_artifact` opciones + `[P A]` handoff a fundador; decisión humana con registro.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `sales.quote.calculate` (A) solo con snapshot y aprobación; Kernel/aprobaciones nativas (E).
- **GAP:** `DecisionOption`, `MarginSnapshot`; margen sin base de coste; escenario como previsión; decisión atribuida sin registro.
- **Handoffs/UX/bitácora:** a fundador, Alfonso y LAIA; Documentos con versión; `humanDecisionRef` vacío hasta aprobación registrada.

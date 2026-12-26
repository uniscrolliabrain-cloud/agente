# Antonio — descomposición técnica granular D12

Ventana D12 (08:00–16:50), ocho sprints originales. Fuente [DIA-12 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-12.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-12.md` y dirección D12 (alianzas y expansión; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias. Importes en decimal exacto y moneda explícita.

## ANT-12-1 · 08:00–08:50 · Leer nuevos sectores y alianzas
- **Objetivo:** oportunidades exploratorias leyendo nuevos sectores y alianzas.
- **Cadena:** 1) `[L E]` Ventas, Clientes, `MarketScan`, `PartnerCandidate` y `RecurringQuestionMap` (condicionales); `[D A]` clasifica cada oportunidad como exploratoria y marca si tiene ingreso, coste o compromiso ya registrado; sin cifra inventada; 2) `[C A] llm_generate` `exploratory-opportunity@v1` → `ExploratoryOpportunity{opportunityRef, kind, sourceRefs[], potentialRevenueBasis?, costBasis?, status:\"exploratoria\"|\"descartada\", unknowns[]}`; 3) `[P E] save_artifact` oportunidades exploratorias; sin previsión.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `conciliacion-mensual` (E) no aplica.
- **Capacidades:** `query_business` (E), PG (E), `files.ts` (E).
- **GAP:** `ExploratoryOpportunity`; oportunidad contada como ingreso; fuente sin fecha; alcance sin moneda.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con estado; LAIA separa exploración de contrato.

## ANT-12-2 · 09:00–09:50 · Estimar ingresos por escenarios
- **Objetivo:** previsiones etiquetadas de ingresos por escenarios.
- **Cadena:** 1) `[L E]` PG, `ExploratoryOpportunity`, `OfferKnowledgeCard` y `EconomicScenario` (condicionales); `[D A]` calcula escenarios en decimal exacto con moneda y supuestos; etiqueta cada cifra como previsión, nunca como facturación ni caja; rango mínimo/máximo con base; 2) `[C A] llm_generate` `revenue-forecast@v1` → `RevenueForecast{forecastRef, scenarioRef, currency, label:\"prevision\", lines[{lineRef, amount, basis, assumptionsRefs[]}], range{low, high}, confidence, unknowns[]}`; 3) `[P E] save_artifact` previsiones etiquetadas; sin promesa de ingreso.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `sales.quote.calculate` (A) solo con snapshot y aprobación; `files.ts` (E).
- **GAP:** `RevenueForecast`; previsión sin etiqueta; rango sin base; ingreso futuro como hecho.
- **Handoffs/UX/bitácora:** a Marcos, Ana, Alfonso y LAIA; Documentos con supuestos; LAIA separa previsión de caja.

## ANT-12-3 · 10:00–10:50 · Estimar costes y capacidad con Pedro
- **Objetivo:** restricciones de coste y capacidad estimadas con Pedro.
- **Cadena:** 1) `[L E]` PG, tareas nativas, `CommitmentStatus`, `SustainabilityScenario` y `ReworkMeasure` (condicionales); `[D A]` estima coste de entrega y capacidad reservada para compromisos existentes; capacidad libre = medida menos comprometida; si no hay medición de capacidad ⇒ supuesto explícito; 2) `[C A] llm_generate` `capacity-constraint@v1` → `CapacityConstraint{constraintRef, conceptRef, currency, deliveryCost, maintenanceCost, capacityNeeded, capacityFree?, assumptions[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro y LAIA; sin reservar recursos.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), tareas nativas (E), `files.ts` (E).
- **GAP:** `CapacityConstraint`; capacidad libre supuesta; coste de entrega sin fuente; reserva implícita.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y LAIA; Documentos con supuestos; LAIA registra restricción de capacidad.

## ANT-12-4 · 11:00–11:50 · Comparar piloto pequeño y alcance mayor
- **Objetivo:** escenarios comparando pilotos pequeños y alcance mayor.
- **Cadena:** 1) `[L E]` `MarketExperiment`, `EconomicScenario`, `CapacityConstraint`, `RevenueForecast` y recibos de coste (condicionales); `[D A]` cálculo determinista en decimal con moneda: coste fijo, coste variable, ingreso potencial e inversión por escenario; separa observado de supuesto; compara con y sin reutilización; 2) `[C A] llm_generate` `scenario-comparison@v1` → `ScenarioComparison{comparisonRef, currency, scenarios[{scenarioRef, scopeKind:\"piloto\"|\"alcance_mayor\", fixedCost, variableCost, potentialRevenue, investment, assumptions[], evidenceRefs[]}], tradeoffs[], risks[], unknowns[]}`; 3) `[P E] save_artifact` escenarios + `[P A]` handoff a Marcos, Pedro y LAIA; sin decisión.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `sales.quote.calculate` (A) solo con snapshot y aprobación; `files.ts` (E).
- **GAP:** `ScenarioComparison`; inversión sin base; ingreso potencial como cobro; escenario sin supuestos.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; Documentos con supuestos; LAIA compara escenarios sin decidir.

## ANT-12-5 · 12:00–12:50 · Evaluar adquisición y distribución
- **Objetivo:** costes condicionados de adquisición y distribución.
- **Cadena:** 1) `[L E]` Marketing, PG, `TestPlan`, `ExpansionEconomics`, `ContentEconomics` y `CommunityContext` (condicionales); `[D A]` coste por canal con moneda y base; separa coste de producción de coste de distribución y adquisición; canal sin permiso no se presume gratuito; 2) `[C A] llm_generate` `acquisition-cost@v1` → `AcquisitionCost{costRef, channel, currency, productionCost, distributionCost, acquisitionCost, basis, permissionRef?, uncertainty, unknowns[]}`; 3) `[P E] save_artifact` costes condicionados + `[P A]` handoff a Ana, Carla y LAIA; sin contratar ni gastar.
- **SOPs nativos:** `resumen-negocio` (E) formato; `auditar-web-lead` (E) no aplica.
- **Capacidades:** PG (E), `marketing_segment_audience` (A) solo referencia; `files.ts` (E).
- **GAP:** `AcquisitionCost`; canal sin permiso; coste de distribución supuesto como observado; moneda ambigua.
- **Handoffs/UX/bitácora:** a Ana, Carla y LAIA; Documentos con supuestos; LAIA separa coste de inversión.

## ANT-12-6 · 13:00–13:50 · Revisar implicaciones administrativas con Juan
- **Objetivo:** requisitos administrativos revisados con Juan para alianzas y expansión.
- **Cadena:** 1) `[L E]` Files, `PartnershipDossier`, `CollaborationOffer`, `CommercialTerms` y `PracticeCandidate` (condicionales); `[D A]` enumera requisitos identificados (documentación, permisos, facturación, protección de datos, marca) con fuente; un requisito sin fuente queda `pendiente`; no es asesoría jurídica; 2) `[C A] llm_generate` `admin-requirement@v1` → `AdminRequirement{requirementRef, partnerRef?, kind, description, sourceRefs[], status:\"identificado\"|\"pendiente\"|\"no_aplica\", ownerSuggestion, unknowns[]}`; 3) `[P E] save_artifact` requisitos + `[P A]` handoff a Juan y LAIA; sin emitir documentos.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste; `plan-implementacion-piloto` (E) pasos.
- **Capacidades:** `files.ts` (E), RAG (E), `save_artifact` (E).
- **GAP:** `AdminRequirement`; requisito supuesto; alianza sin implicaciones administrativas revisadas; fuente caducada.
- **Handoffs/UX/bitácora:** a Juan, Marcos y LAIA; Documentos con estado; LAIA registra requisito pendiente.

## ANT-12-7 · 15:00–15:50 · Comprobar continuidad de caja actual
- **Objetivo:** riesgos y obligaciones comprobando la continuidad de caja actual.
- **Cadena:** 1) `[L E] query_business`/PG sobre `CollectionState`, `PaymentRecord`, `LiquidityState`, `CommercialTerms` y `AdvanceCondition` (condicionales); `[D A]` concilia por encargo en decimal exacto: L anticipo pagado, I saldo pagado, A2 saldo pagado, K saldo pagado, M anticipo solicitado (no cobrado); calcula posición y obligaciones con fecha; separa caja real de cobro previsto; 2) `[C A] llm_generate` `cash-continuity@v1` → `CashContinuity{continuityRef, asOf, cashPosition, currency, obligations[{ref, dueAt, amount, state}], expectedInflows[{ref, amount, basis, certainty}], risks[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` riesgos y obligaciones + `[P A]` handoff a fundador y LAIA; sin mover fondos.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `recordar-pago-vencido` (E) solo verifica deuda real, no cobra.
- **Capacidades:** PG (E), `query_business` (E), `sales.quote.calculate` (A) solo cálculo con aprobación; sin pasarela.
- **GAP:** `CashContinuity`; solicitud como cobro; caja real mezclada con prevista; obligación sin fecha.
- **Handoffs/UX/bitácora:** a fundador, Alfonso y LAIA; Documentos con fecha de corte; LAIA separa caja de cobro esperado.

## ANT-12-8 · 16:00–16:50 · Presentar alternativas al fundador y LAIA
- **Objetivo:** dossier de expansión con alternativas para el fundador y LAIA.
- **Cadena:** 1) `[L E]` `RevenueForecast`, `CapacityConstraint`, `ScenarioComparison`, `AcquisitionCost`, `AdminRequirement` y `CashContinuity` (condicionales); `[D A]` ordena alternativas por inversión, retorno potencial, riesgo y obligaciones; separa hecho, supuesto y previsión; ninguna alternativa se aprueba; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}` y `ExpansionDossier{dossierRef, windowRef, options[], cashGuardrail, decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA y Alfonso; decisión humana con registro.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `files.ts` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `ExpansionDossier`; alternativa sin coste; previsión como hecho; `humanDecisionRef` sin registro.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con versión; `decisionNeeded` explícito.

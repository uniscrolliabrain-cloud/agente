# Antonio — descomposición técnica granular D08

Ventana D08 (08:00–16:50), ocho sprints originales. Fuente [DIA-08 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-08.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-08.md` y dirección D08. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, banca, asesoría y proveedores. Importes en decimal exacto o unidades menores y moneda explícita. G y H son hipótesis narrativas.

## ANT-08-1 · Determinar liquidez disponible acreditada
- **Objetivo:** saldo y compromisos reales determinando la liquidez disponible acreditada.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `BankMovement`, `LedgerReconciliation`, `CostCoverage`, `CollectionFollowup` y obligaciones (condicionales); `[D A]` suma solo movimientos acreditados con aritmética exacta y moneda; separa efectivo disponible de cobros previstos (anticipo H, saldo F); 2) `[C A] llm_generate` `accredited-liquidity@v1` → `AccreditedLiquidity{asOf, movementsRefs[], availableCash?, currency, committedOutflows?, netAvailable?, obligationsRefs[], restrictions[], unknowns[]}`; 3) `[P E] save_artifact` saldo y compromisos; sin extracto no hay caja acreditada.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); sin banco asumido.
- **GAP:** `AccreditedLiquidity`; movimiento sin extracto; obligación sin cuantificar; moneda mixta.
- **Handoffs/UX/bitácora:** a LAIA, Juan y Alfonso; Documentos con estado; LAIA usa solo límites acreditados.

## ANT-08-2 · Leer cartera y ritmos posibles de contratación
- **Objetivo:** escenarios de ritmos posibles de contratación a partir de la cartera (H, I, K, L, M).
- **Cadena:** 1) `[L E]` `MatureOpportunity`, `QualifiedPortfolio`, `OfferDraft` y `ExpansionReview` (condicionales); `[D A]` modela ritmos de contratación por probabilidad y fecha declarada, separados por escenario; no suma cartera como ingreso; 2) `[C A] llm_generate` `hiring-rhythm@v1` → `HiringRhythm{scenarios[{scenarioRef, name, hiresRefs[], startDates[], costsRefs[], assumptions[], evidenceRefs[], unknowns[]}], capacityNotesRefs[], hiringConstraints[]}`; 3) `[P E] save_artifact` escenarios etiquetados no realizados.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), tareas/runtime nativos (E); sin nóminas ni contratación real.
- **GAP:** `HiringRhythm`; coste laboral no confirmado; contratación sin aprobación; ingresos futuros inciertos.
- **Handoffs/UX/bitácora:** a Alfonso, LAIA y Marcos; Documentos con supuestos; decisión humana explícita.

## ANT-08-3 · Estimar capacidad y costes con Pedro
- **Objetivo:** restricciones de capacidad y costes de la segunda ola estimadas con Pedro.
- **Cadena:** 1) `[L E]` `DemonstratedCapacity`, `CapacityObserved`, `UnitCost`, `ProductionStatus` y límites de recursos (condicionales); `[D A]` calcula coste incremental y capacidad máxima por servicio con aritmética exacta; lo no medido ⇒ `unknown`; 2) `[C A] llm_generate` `capacity-constraints@v1` → `CapacityConstraints{periodRef, services[{serviceRef, maxDeliveries?, measuredThroughput?, incrementalCost?, currency?, constraintsRefs[], unknowns[]}], sharedResources[], limits[]}`; 3) `[P E] save_artifact` restricciones; capacidad no medida no se afirma.
- **SOPs nativos:** `plan-implementacion-piloto` (E) esfuerzo; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar; tareas/runtime nativos (E).
- **GAP:** `CapacityConstraints`; throughput sin medición; recurso compartido; coste marginal no observado.
- **Handoffs/UX/bitácora:** a Pedro, LAIA y Alfonso; Documentos con método; capacidad medida solo con recibos.

## ANT-08-4 · Proyectar entradas y salidas por fecha
- **Objetivo:** previsión separada de caja proyectando entradas y salidas por fecha.
- **Cadena:** 1) `[L E]` `AccreditedLiquidity`, `CashFlowScenario`, `CollectionFollowup`, `AdvanceCondition`, `CostCommitment` y obligaciones (condicionales); `[D A]` proyecto con aritmética exacta y moneda: entradas esperadas (saldo F, anticipo H, otros) y salidas comprometidas por fecha; cada línea con supuesto y estado; separa caja real de previsión; 2) `[C A] llm_generate` `projected-liquidity@v1` → `ProjectedLiquidity{asOf, inflows[{ref, expectedOn?, amount?, currency?, basis, confidence}], outflows[{ref, dueOn?, amount?, currency?, basis, confidence}], balanceByDate?, minimumLiquidity?, assumptions[], unknowns[]}`; 3) `[P E] save_artifact` previsión separada de caja; no es caja acreditada.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar; sin asesoría financiera automatizada.
- **GAP:** `ProjectedLiquidity`; fecha de cobro incierta; impuestos/fees no modelados; previsión tomada como real.
- **Handoffs/UX/bitácora:** a Alfonso, LAIA y Juan; Documentos con supuestos y desconocidos; no sustituye asesor.

## ANT-08-5 · Comparar iniciativas de adquisición
- **Objetivo:** alternativas de iniciativas de adquisición comparando coste, atribución y evidencia.
- **Cadena:** 1) `[L E]` `AcquisitionWeek`, `DistributionAlternatives`, `InvestmentOrganic`, `CampaignState` y gasto efectivamente aprobado (condicionales); `[D A]` compara iniciativas con coste atribuible y cobertura; si falta atribución ⇒ `unknown`; separa propuesto/autorizado/comprometido/caja; 2) `[C A] llm_generate` `acquisition-options@v1` → `AcquisitionOptions{options[{optionRef, channels[], spend?, currency?, attribution:"comprobada"|"parcial"|"insuficiente", expectedBasis, assumptions[], risks[], unknowns[]}], comparisonBasis}`; 3) `[P E] save_artifact` alternativas; coincidencia temporal no es prueba.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `files.ts` (E).
- **GAP:** `AcquisitionOptions`; atribución insuficiente; comisión de aliado sin pactar; gasto no aprobado.
- **Handoffs/UX/bitácora:** a Ana, Carla y Marcos; Documentos con estado de atribución; sin afirmar retorno real.

## ANT-08-6 · Evaluar gasto incremental y opción sin gasto
- **Objetivo:** escenarios de contribución comparando gasto incremental con opción sin gasto.
- **Cadena:** 1) `[L E]` `ProjectedLiquidity`, `CapacityConstraints`, `AcquisitionOptions`, `DistributionCost` y `DistributionAlternatives` (condicionales); `[D A]` modela escenario con gasto incremental y escenario sin gasto con contribución esperada, liquidez mínima y supuestos explícitos; aritmética exacta; 2) `[C A] llm_generate` `incremental-spend@v1` → `IncrementalSpend{scenarios[{scenarioRef, kind:"incremental"|"sin_gasto", incrementalSpend?, currency?, contribution?, liquidityImpactRef, assumptions[], evidenceRefs[], risks[], unknowns[]}], limits[], decisionNeeded}`; 3) `[P E] save_artifact` escenarios de contribución etiquetados; sin gasto comprometido.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E); sin movimiento de fondos.
- **GAP:** `IncrementalSpend`; contribución esperada sin base; gasto no aprobado; coste de oportunidad no medido.
- **Handoffs/UX/bitácora:** a Alfonso, Ana y LAIA; Documentos con supuestos; decisión humana explícita.

## ANT-08-7 · Mantener conciliación y obligaciones
- **Objetivo:** estado actual de conciliación y obligaciones (G, H, F y recurrentes).
- **Cadena:** 1) `[L E]` `LedgerReconciliation`, `CollectionFollowup`, `AdvanceCondition`, `ReconciliationDiff` y obligaciones (condicionales); `[D A]` concilia G recibido; prepara condiciones H sin emitir; registra saldo F y anticipo H solo cuando esté acreditado; conciliar por id estable; 2) `[S E/A] recordar-pago-vencido` solo como borrador tras deuda verificada y sin doble envío; `[S E/A] conciliacion-mensual` con aritmética exacta; 3) `[C A] llm_generate` `collection-state@v1` → `CollectionState{asOf, engagements[{engagementRef, obligations[{kind, state:"previsto"|"solicitado"|"facturado"|"acreditado"|"discrepancia", amount?, currency?, dueOn?, evidenceRefs[]}], discrepancy?, unknowns[]}], totals?}`; 4) `[P E] save_artifact` estado actual.
- **SOPs nativos:** `conciliacion-mensual` (E/A), `recordar-pago-vencido` (E/A).
- **Capacidades:** `files.ts` (E), `vm.factura` (E) borrador sandbox; sin pasarela asumida.
- **GAP:** `CollectionState`; pago no acreditado; movimiento duplicado; recordatorio no enviado aquí.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; Documentos con estado; hecho registrado solo con recibo.

## ANT-08-8 · Presentar límites y decisiones al fundador
- **Objetivo:** plan condicionado con límites financieros y decisiones para el fundador.
- **Cadena:** 1) `[L E]` `AccreditedLiquidity`, `HiringRhythm`, `CapacityConstraints`, `ProjectedLiquidity`, `AcquisitionOptions`, `IncrementalSpend` y `CollectionState` del día; `[D A]` agrupa por opción y comprueba supuestos y cobertura; coste sin fuente se marca; separa aprobado, propuesto y condicionado; 2) `[C A] llm_generate` `conditional-plan@v1` → `ConditionalPlan{planRef, limits[{kind, value?, currency?, basisRefs[]}], options[{optionRef, summary, investment?, currency?, conditions[], risks[], evidenceRefs[], reversible, decisionNeeded}], recommendedOrder?, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Alfonso, LAIA y fundador; sin aprobar ni comprometer gasto.
- **SOPs nativos:** `resumen-negocio` (E) formato; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E); sin efecto financiero.
- **GAP:** `ConditionalPlan`; liquidez insuficiente; condición sin fuente; evaluación D08 y corte LAIA; propuesta D09 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, fundador y LAIA; plan con fuentes y desconocidos; decisión humana explícita.

# Antonio — descomposición técnica granular D07

Ventana D07 (08:00–16:50), ocho sprints originales. Fuente [DIA-07 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-07.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-07.md` y dirección D07. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, banca, asesoría y proveedores. Importes en decimal exacto o unidades menores y moneda explícita.

## ANT-07-1 · Reconstruir anticipos y saldos acreditados
- **Objetivo:** cronología de caja de anticipos y saldos acreditados esta semana (A–D, E, F).
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `BankMovement`, `LedgerReconciliation`, `AdvanceCondition`, `BalanceFollowup` y `PaymentTerms` (condicionales); `[D A]` ordena movimientos por fecha y id estable, separa previsto, solicitado, facturado y acreditado; conciliar exige movimiento recibido; 2) `[C A] llm_generate` `cash-timeline@v1` → `CashTimeline{periodRef, movements[{at, movementRef, amount, currency, engagementRef?, state:"acreditado"|"pendiente"|"discrepancia", evidenceRefs[]}], obligationsState[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` cronología de caja; solo es cobro el movimiento confirmado.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); sin banco asumido.
- **GAP:** `CashTimeline`; movimiento sin extracto; pago parcial; duplicado por id distinto.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Documentos con estado; LAIA usa solo hechos acreditados.

## ANT-07-2 · Conciliar facturación y movimientos
- **Objetivo:** diferencias entre facturación emitida y movimientos recibidos.
- **Cadena:** 1) `[L E]` `BalanceDocument`, `AdvanceDocument`, `BankMovement` y recibos (condicionales); `[D A]` cruza por importe, fecha y referencia, marca diferencias y estados (conciliado, pendiente, discrepancia, incierto); correcciones trazables; 2) `[S E/A] conciliacion-mensual` (`query_business×2→llm_generate→save_artifact`) sustituyendo aritmética LLM por cálculo exacto; 3) `[C A] llm_generate` `reconciliation-diff@v1` → `ReconciliationDiff{periodRef, items[{documentRef, movementRef?, expectedAmount, observedAmount?, currency, difference?, state, evidenceRefs[]}], totals, unknowns[]}`; 4) `[P E] save_artifact` diferencias; ambiguos ⇒ revisión manual.
- **SOPs nativos:** `conciliacion-mensual` (E/A), `recordar-pago-vencido` (E/A) solo tras deuda verificada.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `ReconciliationDiff`; extracto incompleto; doble imputación; movimiento sin documento.
- **Handoffs/UX/bitácora:** a Juan, Marcos y LAIA; Documentos con diferencia y fuente; hecho solo con recibo.

## ANT-07-3 · Reconstruir costes y obligaciones
- **Objetivo:** cobertura económica de costes y obligaciones de la semana.
- **Cadena:** 1) `[L E]` recibos, facturas de proveedor, `CostBases`, `CostCommitment`, `ObligationInventory` y `AdminImplications` (condicionales); `[D A]` clasifica coste directo, suscripción recurrente y obligación fiscal con moneda y fecha; lo no documentado ⇒ `unknown`; 2) `[C A] llm_generate` `cost-coverage@v1` → `CostCoverage{periodRef, items[{itemRef, kind, amount?, currency?, dueOn?, sourceRefs[], confirmed:boolean}], coveragePct?, gaps[], obligationsRefs[], unknowns[]}`; 3) `[P E] save_artifact` cobertura económica; separa pagado, previsto y dudoso.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); sin sistema contable asumido.
- **GAP:** `CostCoverage`; coste sin recibo; obligación supuesta no confirmada; impuestos pendientes de asesor.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y LAIA; Documentos con cobertura; interpretación no es obligación.

## ANT-07-4 · Calcular contribución y retrabajo
- **Objetivo:** indicadores reales que combinen contribución y retrabajo de los trabajos de la semana.
- **Cadena:** 1) `[L E]` `CashTimeline`, `SupportCostBreakdown`, `ReworkMeasure`, `LatencyMeasure`, `UnitCost` y recibos (condicionales); `[D A]` calcula por encargo: ingresos reconocidos, costes directos, contribución, minutos de retrabajo y coste de retrabajo con aritmética exacta y moneda; sin medición ⇒ `unknown`; 2) `[C A] llm_generate` `weekly-economics@v1` → `WeeklyEconomics{periodRef, engagements[{engagementRef, revenueRecognized?, directCosts?, contribution?, reworkMinutes?, reworkCost?, currency, evidenceRefs[], unknowns[]}], serviceTotals?, coverage}`; 3) `[P E] save_artifact` indicadores reales; contribución ≠ beneficio contable ni caja.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `WeeklyEconomics`; horas no medidas; coste indirecto sin criterio; retrabajo no registrado.
- **Handoffs/UX/bitácora:** a Pedro, LAIA y Alfonso; Documentos con método y cobertura.

## ANT-07-5 · Comparar hipótesis con condiciones comerciales
- **Objetivo:** desviaciones entre hipótesis económicas y condiciones comerciales reales.
- **Cadena:** 1) `[L E]` `OfferDraft` versión aceptada, `CommercialTerms`, `PriceScenario`, `LiquidityScenario`, `InvestmentOptions` y condiciones acordadas (condicionales); `[D A]` compara supuesto vs condición pactada (precio, alcance, 50/50, recurrencia, comisión); toda diferencia se documenta; 2) `[C A] llm_generate` `terms-variance@v1` → `TermsVariance{engagementRef, items[{concept, assumedRef, agreedRef, variance, impact?, currency?, explanation, evidenceRefs[]}], unknowns[], reviewRef?}`; 3) `[P E] save_artifact` desviaciones con fuente; hipótesis no es condición.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) referencia; `revisar-pipeline` (E) patrón.
- **Capacidades:** `sales.quote.calculate` (A) solo referencia con snapshot; `files.ts` (E).
- **GAP:** `TermsVariance`; condición verbal; hipótesis sin versión; cambio de alcance no registrado.
- **Handoffs/UX/bitácora:** a Marcos, Juan y Alfonso; Documentos con desviaciones; LAIA registra propuesta de corrección.

## ANT-07-6 · Evaluar adquisición y distribución
- **Objetivo:** atribución de adquisición y distribución de la semana (campañas, canales, aliados).
- **Cadena:** 1) `[L E]` `MessageFunnel`, `AttributionReview`, `ChannelCost`, `DistributionAlternatives` y gasto autorizado (condicionales); `[D A]` calcula gasto por canal y coste por resultado solo con atribución comprobada; si no ⇒ `unknown`; moneda explícita; 2) `[C A] llm_generate` `acquisition-week@v1` → `AcquisitionWeek{periodRef, channels[{channelRef, spend?, currency?, outcomes?, costPerOutcome?, attribution:"comprobada"|"parcial"|"insuficiente", evidenceRefs[], assumptions[], unknowns[]}], totals?, limits[]}`; 3) `[P E] save_artifact` atribución; coincidencia temporal no es prueba.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `files.ts` (E).
- **GAP:** `AcquisitionWeek`; atribución insuficiente; comisión de aliado sin pactar; gasto no aprobado.
- **Handoffs/UX/bitácora:** a Ana, Carla y Marcos; Documentos con estado de atribución; sin afirmar retorno real.

## ANT-07-7 · Revisar consistencia documental con Juan
- **Objetivo:** incidencias de consistencia documental revisadas con Juan (facturas, aceptaciones, recibos).
- **Cadena:** 1) `[L E]` `Files`, `EconomicDiscrepancy`, `EconomicConsistency`, `AcceptanceRecord` y documentos emitidos (condicionales); `[D A]` comprueba versión, importe, titular, fecha y referencia entre documentos; discrepancia documentada, no culpa imputada; 2) `[C A] llm_generate` `document-incidents@v1` → `DocumentIncidents{items[{incidentRef, kind, documentsRefs[], expectedRef, observedRef, difference?, severity, nextStep, ownerRef}], unknowns[]}`; 3) `[P E] save_artifact` incidencias + handoff a Juan; sin corregir documentos sin aprobación.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `verificar-base-contacto` no.
- **Capacidades:** `inspect_pdf` (E), `files.ts` (E), `vm.factura` (E) borrador sandbox.
- **GAP:** `DocumentIncidents`; documento ilegible; versión antigua; falta de firma o recibo.
- **Handoffs/UX/bitácora:** a Juan, Marcos y LAIA; Documentos con evidencia; corrección es propuesta.

## ANT-07-8 · Presentar prioridades sin detener cobros
- **Objetivo:** balance semanal con prioridades económicas sin detener cobros en curso (F, G).
- **Cadena:** 1) `[L E]` `CashTimeline`, `ReconciliationDiff`, `CostCoverage`, `WeeklyEconomics`, `TermsVariance`, `AcquisitionWeek` y `DocumentIncidents` del día; `[D A]` agrega por referencia y revisión, sin doble conteo; separa acreditado, pendiente, previsto y propuesto; 2) `[S E/A] resumen-negocio` (`query_business×3→llm_generate→save_artifact→prepare_email?`) con agregados deterministas previos; 3) `[C A] llm_generate` `weekly-balance@v1` → `WeeklyBalance{periodRef, factsRefs[], priorities[{priorityRef, rationaleRefs[], evidenceRefs[], ownerRef, decisionNeeded}], optionsNext[], unknowns[], reviewRef?}`; 4) `[P E] save_artifact` + handoff a Alfonso, LAIA y fundador; sin emitir ni cobrar.
- **SOPs nativos:** `resumen-negocio` (E/A), `recordar-pago-vencido` (E/A) solo borrador elegible.
- **Capacidades:** `files.ts` (E), Kernel/aprobaciones (E) referencia; sin efecto financiero.
- **GAP:** `WeeklyBalance`; cobro sin movimiento acreditado; prioridad sin coste; evaluación D07 y corte LAIA; propuesta D08 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, LAIA y fundador; balance con fuentes y desconocidos; decisión humana explícita.

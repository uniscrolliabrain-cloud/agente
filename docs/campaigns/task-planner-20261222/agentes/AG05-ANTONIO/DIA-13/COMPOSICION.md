# Antonio — descomposición técnica granular D13

Ventana D13 (08:00–16:50), ocho sprints originales. Fuente [DIA-13 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-13.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-13.md` y dirección D13 (caja y cartera futura; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; L, M, N, O, P, Q y R son referencias ficticias. Importes en decimal exacto y moneda explícita.

## ANT-13-1 · 08:00–08:50 · Reconstruir caja y cobros pendientes
- **Objetivo:** posición actual de caja conciliada y cobros pendientes.
- **Cadena:** 1) `[L E] query_business`/PG sobre `CashPosition`, `PaymentRecord`, `CollectionState`, `InvoiceRecord` y `AdvanceCondition` (condicionales); `[D A]` concilia por encargo en decimal exacto con moneda: M anticipo pagado; L saldo pagado y aceptado; N solicitud de anticipo no cobrada; I, K y anteriores según recibo; separa caja real de cobro pendiente; 2) `[C A] llm_generate` `cash-position@v1` → `CashPosition{positionRef, asOf, currency, balances[{accountRef?, amount, sourceRef}], pendingCollections[{engagementRef, amount, state, dueAt?, evidenceRef?}], discrepancies[], unknowns[]}`; 3) `[P E] save_artifact` posición actual; sin mover fondos ni emitir cobros.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `recordar-pago-vencido` (E) solo verifica deuda real, no cobra.
- **Capacidades:** PG (E), `query_business` (E), `files.ts` (E); sin pasarela de pago.
- **GAP:** `CashPosition`; solicitud como cobro; cobro pendiente como caja; discrepancia sin resolver.
- **Handoffs/UX/bitácora:** a LAIA, Marcos, Alfonso y fundador; Documentos con fecha de corte; LAIA separa caja de pendiente.

## ANT-13-2 · 09:00–09:50 · Inventariar costes comprometidos y obligaciones
- **Objetivo:** calendario económico de costes comprometidos y obligaciones.
- **Cadena:** 1) `[L E]` PG, Files, `CommercialTerms`, `MaintenanceItem`, `CapacityConstraint` y `ObligationRecord` (condicionales); `[D A]` por obligación: importe, moneda, fecha, periodicidad y fuente; separa coste comprometido de estimado; sin importe inventado; vencimientos ordenados; 2) `[C A] llm_generate` `cost-calendar@v1` → `CostCalendar{calendarRef, asOf, currency, obligations[{obligationRef, kind, amount, dueAt, recurring:boolean, committed:boolean, sourceRef}], totals, gaps[], unknowns[]}`; 3) `[P E] save_artifact` calendario económico + `[P A]` handoff a Juan y LAIA; sin pagar ni comprometer.
- **SOPs nativos:** `conciliacion-mensual` (E) exactitud; `recordar-pago-vencido` (E) no cobra.
- **Capacidades:** PG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `CostCalendar`; coste estimado como comprometido; obligación sin fecha; moneda ambigua.
- **Handoffs/UX/bitácora:** a Juan, LAIA y Marcos; Documentos con fecha de corte; LAIA registra vencimientos verificados.

## ANT-13-3 · 10:00–10:50 · Leer oportunidades maduras
- **Objetivo:** previsiones etiquetadas de oportunidades maduras.
- **Cadena:** 1) `[L E]` Ventas, PG, `PriorityPortfolio`, `RenewalOption`, `AdvanceCondition` y `OpportunityRecord` (condicionales); `[D A]` por oportunidad madura (N, O, P, Q, R): ingreso potencial y base; Q y R sin contrato ni condiciones firmadas; etiqueta cada cifra como previsión; sin contar solicitud de anticipo como ingreso; 2) `[C A] llm_generate` `mature-forecast@v1` → `MatureForecast{forecastRef, scenarioRef, currency, label:\\\"prevision\\\", items[{ref, stage, potentialRevenue, basis, certainty, conditions[], unknowns[]}], range{low, high}}`; 3) `[P E] save_artifact` previsiones etiquetadas; sin promesa de ingreso.
- **SOPs nativos:** `resumen-negocio` (E) formato; `revisar-pipeline` (E) patrón.
- **Capacidades:** `query_business` (E), PG (E), `files.ts` (E).
- **GAP:** `MatureForecast`; previsión sin etiqueta; R contada como contrato; rango sin base.
- **Handoffs/UX/bitácora:** a Marcos, LAIA y fundador; Documentos con supuestos; LAIA separa previsión de caja.

## ANT-13-4 · 11:00–11:50 · Estimar inversiones productivas con Pedro
- **Objetivo:** escenarios de inversión productiva estimados con Pedro.
- **Cadena:** 1) `[L E]` PG, `ResourceForecast`, `ComponentVersion`, `FocalDiagnosis`, `DemandForecast` y `CostCalendar` (condicionales); `[D A]` calcula en decimal con moneda el coste de capacidad, mantenimiento y reparación por escenario; separa inversión única de recurrente; una mejora sin prueba queda condicionada; sin reservar recursos; 2) `[C A] llm_generate` `productive-investment@v1` → `ProductiveInvestment{investmentRef, currency, scenarios[{scenarioRef, scope, oneOffCost, recurringCost, capacityGainBasis, assumptions[], evidenceRefs[]}], risks[], unknowns[]}`; 3) `[P E] save_artifact` escenarios + `[P A]` handoff a Pedro, LAIA y fundador; sin decidir.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `sales.quote.calculate` (A) solo con snapshot y aprobación, `files.ts` (E).
- **GAP:** `ProductiveInvestment`; inversión sin base; coste recurrente omitido; capacidad no medida.
- **Handoffs/UX/bitácora:** a Pedro, LAIA y fundador; Documentos con supuestos; LAIA separa inversión de gasto corriente.

## ANT-13-5 · 12:00–12:50 · Comparar inversión comercial con Ana y Carla
- **Objetivo:** alternativas de inversión comercial comparadas con Ana y Carla.
- **Cadena:** 1) `[L E]` Marketing, PG, `ContinuityCampaign`, `EditorialPlan`, `ContentInventory` y `AcquisitionCost` (condicionales); `[D A]` coste de producción, distribución y adquisición por canal con moneda; canal sin permiso no se presume gratuito; separa coste observado de supuesto; campañas vigentes no se interrumpen; 2) `[C A] llm_generate` `commercial-investment@v1` → `CommercialInvestment{comparisonRef, currency, alternatives[{alternativeRef, channel, productionCost, distributionCost, acquisitionCost, basis, permissionRef?, evidenceRefs[]}], tradeoffs[], risks[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Ana, Carla, LAIA y fundador; sin contratar ni gastar.
- **SOPs nativos:** `resumen-negocio` (E) formato; `auditar-web-lead` (E) no aplica.
- **Capacidades:** PG (E), `marketing_segment_audience` (A) solo referencia, `files.ts` (E).
- **GAP:** `CommercialInvestment`; canal sin permiso; coste supuesto como observado; moneda ambigua.
- **Handoffs/UX/bitácora:** a Ana, Carla, LAIA y fundador; Documentos con supuestos; LAIA separa coste de inversión comercial.

## ANT-13-6 · 13:00–13:50 · Calcular liquidez tras compromisos por escenario
- **Objetivo:** sensibilidad de liquidez tras compromisos por escenario.
- **Cadena:** 1) `[L E]` PG, `CashPosition`, `CostCalendar`, `MatureForecast`, `ProductiveInvestment`, `CommercialInvestment` y `CashContinuity` (condicionales); `[D A] cálculo determinista`: aritmética exacta en decimal con moneda; liquidez = caja conciliada menos obligaciones por fecha, con cobros esperados etiquetados por certeza; escenarios base, conservador y con inversión; sin `llm_generate` para cifras; 2) `[C A] llm_generate` `liquidity-sensitivity@v1` → `LiquiditySensitivity{sensitivityRef, asOf, currency, scenarios[{scenarioRef, openingCash, committedOutflows[], expectedInflows[{ref, amount, certainty, basis}], closingCash, minimumBuffer, risks[]}], redFlags[], unknowns[]}`; 3) `[P E] save_artifact` sensibilidad + `[P A]` handoff a fundador, LAIA y Alfonso; sin mover fondos.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `recordar-pago-vencido` (E) no cobra.
- **Capacidades:** PG (E), `code_run`/`code_await` (E, efecto gobernado con claim) para cálculo reproducible, `files.ts` (E).
- **GAP:** `LiquiditySensitivity`; liquidez calculada por LLM; cobro esperado como cierto; obligación sin fecha.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con fecha de corte; LAIA separa escenario de obligación.

## ANT-13-7 · 15:00–15:50 · Mantener seguimiento de encargos
- **Objetivo:** continuidad del seguimiento económico de encargos activos (M, L, N, I, K y anteriores).
- **Cadena:** 1) `[L E]` PG, runtime (E, solo lectura de estado), `CostCalendar`, `RenewalOption` y `LiquiditySensitivity` (condicionales); `[D A]` por encargo: cobrado, pendiente, vencimiento y coste asociado; M cobra saldo tras aceptación; N con solicitud de anticipo no cobrada; L con saldo pagado; registra discrepancias sin resolver; 2) `[C A] llm_generate` `engagement-tracking@v1` → `EngagementTracking{trackingRef, asOf, currency, items[{engagementRef, invoicedRef?, collected, pending, dueAt?, state, discrepancy?}], discrepancies[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos, Juan y LAIA; sin emitir facturas ni cobros.
- **SOPs nativos:** `conciliacion-mensual` (E/A) exactitud; `recordar-pago-vencido` (E) solo verifica deuda real, no cobra.
- **Capacidades:** PG (E), runtime (E, lectura), `sales.quote.calculate` (A) solo referencia.
- **GAP:** `EngagementTracking`; M saldo como cobrado; N anticipo como ingreso; discrepancia oculta.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Documentos con estado; LAIA registra seguimiento sin cobro.

## ANT-13-8 · 16:00–16:50 · Presentar opciones de reinversión al fundador
- **Objetivo:** decisión pendiente de reinversión presentada al fundador.
- **Cadena:** 1) `[L E]` `CashPosition`, `CostCalendar`, `MatureForecast`, `ProductiveInvestment`, `CommercialInvestment`, `LiquiditySensitivity` y `EngagementTracking` (condicionales); `[D A]` ordena opciones por inversión, retorno potencial, riesgo de liquidez y obligaciones; respeta colchón mínimo; separa hecho, supuesto y previsión; ninguna opción se aprueba; 2) `[C A] llm_generate` `reinvestment-options@v1` → `ReinvestmentOptions{optionsRef, windowRef, currency, options[{optionRef, summary, investment, expectedEffectBasis, liquidityImpact, risks[], evidenceRefs[], reversible}], cashGuardrail, decisionNeeded, humanDecisionRef?, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA y Alfonso; decisión humana con registro.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `files.ts` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `ReinvestmentOptions`; opción sin coste; previsión como hecho; `humanDecisionRef` sin registro.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con versión; `decisionNeeded` explícito.

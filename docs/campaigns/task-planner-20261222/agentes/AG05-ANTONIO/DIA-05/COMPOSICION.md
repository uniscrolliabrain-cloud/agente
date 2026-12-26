# Antonio — descomposición técnica granular D05

Ventana D05 (08:00–16:50), ocho sprints originales. Fuente [DIA-05 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-05.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-05.md` y dirección D05. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, banca y proveedores. Importes en decimal exacto o unidades menores y moneda explícita.

## ANT-05-1 · Calcular contribución por servicio
- **Objetivo:** comparativa con cobertura de contribución por servicio.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `EngagementEconomics`, `BalanceFollowup` y `ServiceEconomics` (condicionales); `[D A]` agrupa por servicio y calcula contribución = ingreso reconocido − costes directos asignados, con aritmética exacta y moneda explícita; no es beneficio contable ni caja; 2) `[C A] llm_generate` `service-contribution@v1` → `ServiceContribution{serviceRef, periodRef, revenueRecognized?, directCosts?, contribution?, margin?, coverage, evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` comparativa con cobertura; servicio sin datos ⇒ `unknown`.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar; `sales.quote.calculate` (A) solo referencia.
- **GAP:** `ServiceContribution`; ingresos no reconocidos; coste indirecto sin criterio; mezcla de monedas.
- **Handoffs/UX/bitácora:** a LAIA, Pedro y Marcos; Documentos con método y fuente.

## ANT-05-2 · Comparar esfuerzo y coste directo
- **Objetivo:** coste unitario a partir de esfuerzo medido y coste directo.
- **Cadena:** 1) `[L E]` `ReworkMeasure`, recibos y horas registradas de Pedro (condicionales); `[D A]` calcula coste unitario por entrega/hora con aritmética exacta; esfuerzo no medido ⇒ `unknown`, no media inventada; 2) `[C A] llm_generate` `unit-cost@v1` → `UnitCost{serviceRef, engagementRefs[], effortMinutes?, directCost?, unitCost?, currency, methodRef, assumptions[], unknowns[]}`; 3) `[P E] save_artifact` coste unitario con método.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `UnitCost`; horas no medidas; tarifas internas ausentes; coste ≠ precio.
- **Handoffs/UX/bitácora:** a Pedro (causa) y LAIA; Documentos con método y cobertura.

## ANT-05-3 · Identificar coste de soporte y revisiones
- **Objetivo:** desglose del coste de soporte y revisiones separado del coste de entrega.
- **Cadena:** 1) `[L E]` `FixEvidence`, `ChangeReceipt`, tareas de soporte y consumos de asistencia (condicionales); `[D A]` clasifica por entrega, corrección incluida y cambio fuera de alcance; agrupa y suma exacto; 2) `[C A] llm_generate` `support-cost@v1` → `SupportCostBreakdown{engagementRef?, periodRef, items[{itemRef, kind:"soporte"|"revision"|"cambio", minutes?, cost?, currency?, evidenceRefs[]}], totals?, unknowns[]}`; 3) `[P E] save_artifact` desglose con fuentes; lo incluido no se cobra dos veces.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `plan-implementacion-piloto` (E) alcance y reversión.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); tareas/runtime nativos (E).
- **GAP:** `SupportCostBreakdown`; consumo sin registro; cambio fuera de alcance sin aprobación.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y LAIA; tabla con tipo y fuente.

## ANT-05-4 · Estimar ahorro por reutilización con Pedro
- **Objetivo:** escenarios no realizados de ahorro por reutilización con Pedro.
- **Cadena:** 1) `[L E]` `ComponentPattern`, `FormTemplate`, `BookingTemplate` de Pedro y tiempos reales (condicionales); `[D A]` calcula escenario base y sensible con supuestos explícitos y rango; etiqueta claramente no realizado; 2) `[C A] llm_generate` `reuse-savings@v1` → `ReuseSavings{patternRef, baselineMinutes?, reuseMinutes?, savingsMinutes?, savingsCost?, currency, scenarios[{name, assumptions[], result?}], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` escenarios no realizados.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `ReuseSavings`; ahorro tomado como real; patrón no validado; supuesto sin fuente.
- **Handoffs/UX/bitácora:** a Pedro, LAIA y Alfonso; etiqueta "estimación" visible; no se suma a resultados.

## ANT-05-5 · Comparar oportunidades de mayor valor con Marcos
- **Objetivo:** opciones económicas para las oportunidades de mayor valor con Marcos.
- **Cadena:** 1) `[L E]` `MatureOpportunity`, `PackageOffer` y `EffortEstimate` (condicionales); `[D A]` compara valor, esfuerzo, margen y riesgo con supuestos explícitos; no ordena por ingreso potencial como si fuera cobrado; 2) `[K A] sales.quote.calculate` 1.0.0 solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; si falta ⇒ `blocked` sin cifra; 3) `[C A] llm_generate` `value-options@v1` → `ValueOptions{opportunityRefs[], options[{optionRef, valueBasis, effortRefs[], marginRefs[], riskRefs[], quoteResultRef?}], assumptions[], unknowns[]}`; 4) `[P E] save_artifact` opciones económicas.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `revisar-pipeline` (E) patrón.
- **Capacidades:** `sales.quote.calculate` (A), `files.ts` (E).
- **GAP:** `ValueOptions`; potencial no es ingreso; precio/margen solo con aprobación; sin snapshot no hay cifra.
- **Handoffs/UX/bitácora:** a Marcos y Alfonso; Documentos con versión; decisión humana explícita.

## ANT-05-6 · Comparar canales de demanda con Ana y Carla
- **Objetivo:** coste atribuible por canal de demanda, contrastado con Ana y Carla.
- **Cadena:** 1) `[L E]` `AcquisitionAttribution`, `MarketingDataRead`, `FormatComparison` y gasto autorizado (condicionales); `[D A]` asigna gasto solo donde hay atribución suficiente; si no ⇒ `unknown`; separa coste propuesto/autorizado/comprometido/caja; 2) `[C A] llm_generate` `channel-cost@v1` → `ChannelCost{channelRef, periodRef, spend?, currency, attributedOutcomes?, costPerOutcome?, attribution:"comprobada"|"parcial"|"insuficiente", assumptions[], unknowns[]}`; 3) `[P E] save_artifact` coste atribuible; coincidencia temporal no es prueba.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `marketing_segment_audience` (A) no es medición.
- **GAP:** `ChannelCost`; atribución insuficiente; moneda mixta; aprobación de gasto de Alfonso.
- **Handoffs/UX/bitácora:** a Ana, Carla y Alfonso; estado de atribución explícito; sin afirmar retorno real.

## ANT-05-7 · Mantener anticipos, saldos y obligaciones
- **Objetivo:** seguimiento real de anticipos, saldos y obligaciones tras los cobros de D05 (D anticipo de C, B saldo, E anticipo).
- **Cadena:** 1) `[L E]` `AdvanceCondition`, `BalanceFollowup`, `LedgerReconciliation` y movimientos recibidos (condicionales); `[D A]` separa previsto, solicitado, facturado y acreditado; concilia movimiento por id estable; 2) `[S E/A] recordar-pago-vencido` solo como borrador tras deuda verificada y sin doble envío; 3) `[C A] llm_generate` `collection-followup@v1` → `CollectionFollowup{engagementRef, obligations[{kind:"anticipo"|"saldo"|"recurrente", state:"previsto"|"solicitado"|"facturado"|"acreditado"|"discrepancia", amount?, currency?, dueOn?, evidenceRefs[]}], unknowns[]}`; 4) `[P E] save_artifact` seguimiento real.
- **SOPs nativos:** `recordar-pago-vencido` (E/A), `conciliacion-mensual` (E/A).
- **Capacidades:** `files.ts` (E), `vm.factura` (E) borrador sandbox; sin pasarela asumida.
- **GAP:** `CollectionFollowup`; pago no acreditado; movimiento duplicado; recordatorio no enviado aquí.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; cola con estado; hecho registrado solo con recibo.

## ANT-05-8 · Proponer expansión de servicios rentables
- **Objetivo:** hipótesis y decisiones sobre expansión de servicios rentables, sin ejecutar.
- **Cadena:** 1) `[L E]` `ServiceContribution`, `UnitCost`, `ReuseSavings`, `ValueOptions` y `ChannelCost` del día; `[D A]` agrupa por servicio y comprueba evidencia; rentabilidad sin cobertura se marca insuficiente; 2) `[C A] llm_generate` `service-expansion@v1` → `ServiceExpansion{proposals[{serviceRef, rationaleRefs[], evidenceRefs[], marginRefs[], capacityRefs[], risks[], unknowns[], decisionNeeded}], recommendedOrder[], reviewRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a Alfonso, Marcos y LAIA; no fija precios ni amplía alcance.
- **SOPs nativos:** `resumen-negocio` (E) formato; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E); sin efecto comercial.
- **GAP:** `ServiceExpansion`; margen sin fuente; servicio no repetible; evaluación D05 y corte LAIA; propuesta D06 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y LAIA; hipótesis separadas de decisión; bitácora reproducible.

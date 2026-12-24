# Antonio — descomposición técnica granular D14

Ventana D14 (08:00–16:50), ocho sprints originales. Fuente [DIA-14 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-14.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-14.md` y dirección D14 (una empresa en marcha; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias. Importes en decimal exacto y moneda explícita.

## ANT-14-1 · 08:00–08:50 · Mantener ciclo de cobros y entregas
- **Objetivo:** actividad actual de cobros y entregas con importe, moneda, fecha, fuente y estado reales.
- **Cadena:** 1) `[L E]` PG, tareas nativas, `PaymentRecord`, `CollectionState` y `AdvanceCondition` (condicionales); `[D A]` concilia por encargo en decimal exacto con moneda: N abona anticipo e inicia; M paga saldo; L con saldo pagado conserva seguimiento; O–R sin cobro; separa previsión, facturación, caja y contribución; un importe desconocido no se completa; 2) `[C A] llm_generate` `cycle-status@v1` → `CycleStatus{statusRef, asOf, currency, items[{engagementRef, invoicedRef?, amount, state, dueAt?, sourceRef, pendingDecision?}], discrepancies[], unknowns[]}`; 3) `[P E] save_artifact` estado; sin emitir ni mover fondos.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `recordar-pago-vencido` (E) solo verifica deuda real, no cobra.
- **Capacidades:** PG (E), `query_business` (E), `files.ts` (E); sin pasarela de pago.
- **GAP:** `CycleStatus`; anticipo solicitado como cobrado; moneda sin declarar; importe estimado como real.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; Documentos con fecha de corte; LAIA separa cobro confirmado de pendiente.

## ANT-14-2 · 09:00–09:50 · Reconstruir caja y facturación de quincena
- **Objetivo:** estados separados de caja, facturación y cobros de la quincena.
- **Cadena:** 1) `[L E]` PG, Files, `CashPosition`, `InvoiceRecord`, `PaymentRecord` y `AcceptanceRecord` (condicionales); `[D A]` aritmética exacta con moneda: caja observada, facturado, cobrado y pendiente son magnitudes distintas; N anticipo cobrado; M saldo cobrado; L saldo pagado; cobro sin recibo queda incierto y no se suma; 2) `[C A] llm_generate` `cash-billing-rebuild@v1` → `CashBillingRebuild{rebuildRef, windowRef, currency, cashObserved, invoiced[], collected[], pending[], items[{engagementRef, amount, state, receiptRef?, evidenceRefs[]}], discrepancies[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan, LAIA y fundador; sin inventar movimientos.
- **SOPs nativos:** `conciliacion-mensual` (E/A); `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `files.ts` (E), `save_artifact` (E), `code_run`/`code_await` (E) para cálculo reproducible.
- **GAP:** `CashBillingRebuild`; pendiente como cobrado; recibo ausente; moneda mixta.
- **Handoffs/UX/bitácora:** a Juan, LAIA y fundador; Documentos con fecha de corte; LAIA registra magnitudes separadas.

## ANT-14-3 · 10:00–10:50 · Conciliar movimientos y documentos
- **Objetivo:** diferencias pendientes identificadas conciliando movimientos y documentos.
- **Cadena:** 1) `[L E]` PG, Files, `BankMovement`, `InvoiceRecord` y `PaymentRecord` (condicionales); `[D A]` empareja por importe, fecha, referencia y contraparte; cada diferencia con causa candidata y evidencia; sin banco conectado la conciliación queda limitada a fuentes registradas; un movimiento sin documento no se marca conciliado; 2) `[C A] llm_generate` `reconciliation-review@v1` → `ReconciliationReview{reviewRef, asOf, currency, matched[{movementRef, documentRef, amount, evidenceRefs[]}], differences[{diffRef, movementRef?, documentRef?, amount, kind, causeCandidate?, evidenceRefs[], status}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y LAIA; sin corregir ni borrar movimientos.
- **SOPs nativos:** `conciliacion-mensual` (E/A) exactitud; `recordar-pago-vencido` (E) no cobra.
- **Capacidades:** PG (E), `files.ts` (E), `import_pdf`/`inspect_pdf` (E) para documentos, `save_artifact` (E).
- **GAP:** `ReconciliationReview`; diferencia oculta; movimiento marcado conciliado sin documento; banco no conectado asumido.
- **Handoffs/UX/bitácora:** a Juan, LAIA y fundador; Documentos con fecha de corte; LAIA registra diferencias sin resolver.

## ANT-14-4 · 11:00–11:50 · Calcular costes contribución y obligaciones
- **Objetivo:** indicadores con cobertura de costes, contribución y obligaciones.
- **Cadena:** 1) `[L E]` PG, `CostCalendar`, `CashBillingRebuild`, `ReconciliationReview` y `ObligationRecord` (condicionales); `[D A]` aritmética exacta con moneda: contribución = cobrado menos coste observado, con cobertura declarada; coste estimado separado; obligación sin fecha queda pendiente; N y M no se promedian con O–R sin ingreso; 2) `[C A] llm_generate` `contribution-costs@v1` → `ContributionCosts{costsRef, asOf, currency, items[{engagementRef, collected, costObserved, costEstimated?, contributionVerified?, coverage, evidenceRefs[]}], obligations[{obligationRef, amount, dueAt?, committed, sourceRef}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro, LAIA y fundador; sin calcular precios.
- **SOPs nativos:** `conciliacion-mensual` (E/A) exactitud; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `code_run`/`code_await` (E) cálculo reproducible, `files.ts` (E).
- **GAP:** `ContributionCosts`; contribución sin coste; cobertura omitida; obligación sin fecha.
- **Handoffs/UX/bitácora:** a Pedro, LAIA y fundador; Documentos con fecha de corte; LAIA separa coste de contribución.

## ANT-14-5 · 12:00–12:50 · Evaluar contribución de cada especialidad
- **Objetivo:** aprendizaje colectivo sobre la contribución económica de cada especialidad.
- **Cadena:** 1) `[L E]` PG, recibos, `ContributionCosts`, `ResultsMeasure` y `TechnicalEconomics` de Pedro (condicionales); `[D A]` por especialidad y encargo: ingreso verificado, coste, margen y evidencia; muestra insuficiente queda como hipótesis; O–R no tienen contribución verificada; sin recibos no hay informe de éxito; 2) `[C A] llm_generate` `specialty-contribution@v1` → `SpecialtyContribution{contributionRef, asOf, currency, items[{specialty, engagementRef, verifiedRevenue?, cost?, margin?, basis, confidence, evidenceRefs[]}], hypotheses[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro, LAIA y fundador; sin decidir ampliaciones.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), recibos runtime (E), `files.ts` (E).
- **GAP:** `SpecialtyContribution`; margen sin coste; especialidad con muestra mínima; ingreso previsto como verificado.
- **Handoffs/UX/bitácora:** a Pedro, LAIA y fundador; Documentos con supuestos; LAIA registra contribución condicionada.

## ANT-14-6 · 13:00–13:50 · Consolidar evidencias y criterios con Juan
- **Objetivo:** patrimonio económico con evidencias y criterios consolidados junto a Juan.
- **Cadena:** 1) `[L E]` Files, RAG, `CashBillingRebuild`, `ReconciliationReview`, `ContributionCosts` y `SpecialtyContribution` (condicionales); `[D A]` cada criterio exige fuente, periodo y recibo; excluye datos bancarios sensibles innecesarios; separa práctica contable validada de propuesta; no activa SOP; 2) `[C A] llm_generate` `finance-patrimony@v1` → `FinancePatrimony{patrimonyRef, criteria[{criterionRef, description, sourceRefs[], evidenceRefs[], state}], cards[{cardRef, topic, factRefs[], sourceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y LAIA; sin publicar ni activar.
- **SOPs nativos:** `conciliacion-mensual` (E) exactitud; `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** `files.ts` (E), RAG (E), `save_artifact` (E).
- **GAP:** `FinancePatrimony`; criterio sin fuente; dato sensible expuesto; propuesta como práctica validada.
- **Handoffs/UX/bitácora:** a Juan, LAIA y fundador; Documentos con versión; LAIA registra patrimonio candidato.

## ANT-14-7 · 15:00–15:50 · Presentar balance al fundador y LAIA
- **Objetivo:** informe verificable con balance económico, límites y decisiones abiertas.
- **Cadena:** 1) `[L E]` `CycleStatus`, `CashBillingRebuild`, `ReconciliationReview`, `ContributionCosts`, `SpecialtyContribution` y `FinancePatrimony` (condicionales); `[D A]` separa caja observada, facturación, cobro, contribución verificada y previsión; N y M con cobro confirmado; O–R sin ingreso verificado; discrepancias visibles; 2) `[C A] llm_generate` `finance-balance@v1` → `FinanceBalance{balanceRef, windowRef, currency, facts[], verified[], pending[], openDecisions[], discrepancies[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA y Alfonso; sin declarar beneficio no verificado.
- **SOPs nativos:** `resumen-negocio` (E/A) narrativa sobre cifras calculadas; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** `save_artifact` (E), PG (E), `files.ts` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `FinanceBalance`; previsión como caja; discrepancia omitida; moneda ambigua.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con fecha de corte; `decisionNeeded` explícito.

## ANT-14-8 · 16:00–16:50 · Preparar siguiente quincena sin detener operación
- **Objetivo:** escenarios abiertos para la siguiente quincena sin detener cobros ni entregas.
- **Cadena:** 1) `[L E]` PG, Ventas, `FinanceBalance`, `CostCalendar`, `OpportunityRecord` y `ObligationRecord` (condicionales); `[D A]` aritmética exacta con moneda por escenario: caja inicial, entradas previstas etiquetadas, obligaciones con fecha y colchón mínimo; O–R en cartera no son entradas ciertas; N y M en producción conservan seguimiento; 2) `[C A] llm_generate` `next-window-scenarios@v1` → `NextWindowScenarios{scenariosRef, windowRef, currency, scenarios[{scenarioRef, openingCash, expectedInflows[{ref, amount, certainty, basis}], committedOutflows[], closingCash, minimumBuffer, risks[]}], redFlags[], decisionNeeded, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA, Marcos y Alfonso; sin mover fondos ni prometer cobros.
- **SOPs nativos:** `conciliacion-mensual` (E/A) exactitud; `recordar-pago-vencido` (E) no cobra.
- **Capacidades:** PG (E), `query_business` (E), `code_run`/`code_await` (E) cálculo reproducible, `files.ts` (E).
- **GAP:** `NextWindowScenarios`; previsión como caja; obligación sin fecha; O–R como ingreso cierto.
- **Handoffs/UX/bitácora:** a fundador, LAIA, Marcos y Alfonso; Documentos con supuestos; `decisionNeeded` explícito.

# Antonio — descomposición técnica granular D02

Ventana D02 (08:00–16:50), ocho sprints originales. Fuente [DIA-02 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-02.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-02.md` y dirección D02. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, banca y proveedores. Importes en decimal exacto o unidades menores y moneda explícita.

## ANT-02-1 · Leer propuestas activas de Marcos
- **Objetivo:** leer propuestas activas de Marcos y construir la cola económica.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de propuestas activas (`OfferDraft` versión, revisión); `[D A]` deduplica por `offerRef` y revisión, ordena por vencimiento; 2) `[C A] llm_generate` `economic-queue@v1` → `EconomicQueue{offerRef, revision, leadRef, status, missingRefs[], priorityReason, unknowns[]}`; 3) `[P E] save_artifact` cola económica; propuesta activa no es venta ni ingreso.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `sales.quote.calculate` (A) solo si aporta snapshot aprobado; ninguna contable instalada.
- **GAP:** `EconomicQueue`; propuesta sin alcance/versión; falta precio autorizado ⇒ `unknown`.
- **Handoffs/UX/bitácora:** a Marcos y LAIA; cola con estado y fuente; no confundir propuesta con caja.

## ANT-02-2 · Estimar costes directos y revisión por encargo
- **Objetivo:** desglose de costes directos por encargo con estimaciones de Pedro y supuestos explícitos.
- **Cadena:** 1) `[L E]` `EffortEstimate`/`ScopeOption` de Pedro y `EconomicQueue` (condicionales); `[D A]` suma costes directos con aritmética exacta, valida unidades/rol/moneda y separa estimado de medido; 2) `[C A] llm_generate` `direct-cost@v1` → `DirectCostBreakdown{scopeRef, revision, lines[{concept, amount, currency, sourceRef}], assumptions[], unknowns[], ownerRef}`; 3) `[P E] save_artifact` desglose con fuente y confianza.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto de alcance; `preparar-propuesta-piloto` no.
- **Capacidades:** `files.ts` (E) para recibos; `vm.facturacion` (E) auxiliar (hasta 100 filas, `total/count/unpaid`), no libro contable.
- **GAP:** `DirectCostBreakdown`; rol sin tarifa o recibo inexistente ⇒ `unknown`; alcance cambiado invalida revisión.
- **Handoffs/UX/bitácora:** a Pedro (confirmar supuestos) y Marcos (coste); tabla con fuente, moneda y estado.

## ANT-02-3 · Estimar mantenimiento y riesgo
- **Objetivo:** escenarios condicionados de mantenimiento y riesgo con evidencia.
- **Cadena:** 1) `[L E]` contratos, recibos y `Commitment` del día (`Files`/`import_pdf`/`inspect_pdf`, condicionales); `[D A]` deduplica por proveedor/periodo/importe y calcula recurrencias; 2) `[C A] llm_generate` `maintenance-risk@v1` → `MaintenanceScenario{scenarioRef, scopeRef, recurringCosts[], riskRefs[], assumptions[], unknowns[], decisionNeeded}`; 3) `[P E] save_artifact` escenarios condicionados; si falta importe, cualitativo sin cifra inventada.
- **SOPs nativos:** `resumen-negocio` (E) formato; `recordar-pago-vencido` (E/A) no se ejecuta.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); `vm.facturacion` (E auxiliar).
- **GAP:** `MaintenanceScenario`; contrato caducado; servicio sin importe; sin cancelar ni contratar.
- **Handoffs/UX/bitácora:** a Juan (contratos) y Alfonso (decisión); riesgo con evidencia y mitigación propuesta.

## ANT-02-4 · Calcular margen y sensibilidad
- **Objetivo:** comparativas de margen y sensibilidad con cálculo determinista; precio candidato, no aprobado.
- **Cadena:** 1) `[L E]` `DirectCostBreakdown`, `MaintenanceScenario` y alcance validado; 2) `[D A]` cálculo exacto del margen y sensibilidad a horas, coste/hora, reserva y margen objetivo; valida `0 ≤ m < 1`, componente ausente, división por cero, moneda y decimales; 3) `[P E] save_artifact` → `PriceScenario{scenarioRef, scopeRef, currency, hours?, costRate?, directCosts[], riskReserve?, targetMargin?, price?, validations[], approvedBy?}` y tabla comparativa; 4) `[A A]` precio candidato pendiente de aprobación de Alfonso; no es oferta ni aceptación.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) destino; no calcula precio.
- **Capacidades:** `sales.quote.calculate` 1.0.0 (A: `requestRef`, `revision`, `snapshotDigest`, aprobación; calcula, no acepta ni cobra); fórmula por código, no LLM.
- **GAP:** `PriceScenario`; impuestos pendientes de revisión profesional; redondeo fiscal no inventado; snapshot aprobado.
- **Handoffs/UX/bitácora:** a Marcos (propuesta) y Alfonso (aprobación); alternativas con supuestos y sensibilidad, no aprobadas.

## ANT-02-5 · Separar coste marginal y total
- **Objetivo:** bases de cálculo que separan coste marginal, coste total y contribución sin mezclar monedas.
- **Cadena:** 1) `[L E]` movimientos, `EconomicSnapshot` y costes directos/indirectos por recurso; `[D A]` imputa solo asignaciones explícitas y calcula marginal vs total vs contribución con aritmética exacta; no confundir con beneficio contable ni caja; 2) `[C A] llm_generate` `cost-bases@v1` → `CostBases{scopeRef, revision, marginalCost?, totalCost?, contribution?, allocatedRefs[], exclusions[], unknowns[]}`; 3) `[P E] save_artifact` bases de cálculo con fuente y método.
- **SOPs nativos:** `conciliacion-mensual` (E/A) sustituye su cálculo LLM por aritmética exacta; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E auxiliar).
- **GAP:** `CostBases`; coste indirecto sin criterio documentado ⇒ `unknown`; moneda distinta sin conversión documentada.
- **Handoffs/UX/bitácora:** a Pedro (estimación) y Alfonso (decisión); método visible en Documentos.

## ANT-02-6 · Comparar captación con Ana y Carla
- **Objetivo:** hipótesis de adquisición comparables (orgánico/pagado) sin gasto ni proveedor activo.
- **Cadena:** 1) `[L E]` `InvestmentScenario`/`MeasurementPlan` de Ana y supuestos de Carla (condicionales); `[D A]` CAC solo con gasto atribuible y clientes atribuibles; denominador cero o atribución insuficiente ⇒ `unknown`; separa coste propuesto/autorizado/comprometido/caja; 2) `[C A] llm_generate` `acquisition-hypothesis@v1` → `AcquisitionScenario{scenarioRef, campaignKey, spend?, range?, currency, expectedClients?, cac?, assumptions[], unknowns[], decisionNeeded}`; el LLM explica, no calcula ni decide; 3) `[P E] save_artifact` comparación condicional.
- **SOPs nativos:** `resumen-negocio` (E) contexto; `revisar-pipeline` (E/A) si hay agregados.
- **Capacidades:** `sales.quote.calculate` (A) no aplica a CAC; sin capacidad de gasto.
- **GAP:** `AcquisitionScenario`; atribución por coincidencia temporal prohibida; moneda mixta; aprobación de gasto de Alfonso.
- **Handoffs/UX/bitácora:** a Ana, Carla y Alfonso; hipótesis etiquetadas; no afirmar CAC ni retorno real.

## ANT-02-7 · Preparar documentación de anticipo con Juan
- **Objetivo:** borradores vinculados de documentación de anticipo (50%) con alcance, hitos e impuestos pendientes.
- **Cadena:** 1) `[L E]` `PaymentTerms`/`PriceScenario` y propuesta de Marcos (condicionales); `[D A]` valida porcentajes (suman 100), moneda y condición de hito; separa borrador/aprobado/recibo; 2) `[K A] vm.factura` borrador sandbox (`client, amount, concept?, period?` → `number, client, amount, vat, total, path`), con aprobación (`writes:true`) y `reviewRequired`; 3) `[C A] llm_generate` `advance-doc@v1` → `AdvanceDocument{termsRef, offerRef, draftRef, amountDue?, currency, dueOn, approvalRef?, unknowns[]}`; 4) `[P E] save_artifact` + `[P A]` handoff a Juan para expediente; sin emisión ni cobro.
- **SOPs nativos:** `recordar-pago-vencido` (E/A) referencia; `preparar-propuesta-piloto` (E) contexto.
- **Capacidades:** `vm.factura` (E/A, sandbox, aprobación), `files.ts` (E), `sales.quote.calculate` (A) solo con snapshot.
- **GAP:** `AdvanceDocument`; factura sin contrato; pago parcial; impuestos pendientes; emisión/cobro son operaciones separadas.
- **Handoffs/UX/bitácora:** a Juan (documentos) y Marcos; borradores con estado y aprobación pendiente; LAIA registra propuesta.

## ANT-02-8 · Revisar condiciones antes de aceptación
- **Objetivo:** decisiones pendientes antes de aceptación: condiciones, caja, margen, riesgos y consecuencia de impago.
- **Cadena:** 1) `[L E]` `PaymentTerms`, `PriceScenario`, `CostBases`, `EconomicSnapshot` y `CommercialTerms` (condicionales); `[D A]` comprueba coherencia de cifras y compromisos sin recalcular márgenes por LLM; 2) `[C A] llm_generate` `pre-acceptance@v1` → `PreAcceptanceReview{offerRef, termsRef, factsRefs[], openRisks[], decisionNeeded[], approvalRef?, unknowns[]}`; 3) `[P E] save_artifact` decisiones pendientes; `[A A]` aceptación explícita del cliente/Marcos y aprobación de condiciones son actos separados de Antonio.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E/A) solo con aritmética exacta.
- **Capacidades:** `sales.quote.calculate` (A) cálculo confirmado no es aceptación; `vm.factura` (E) borrador.
- **GAP:** `PreAcceptanceReview`; caja no confirmada; aceptación y acceso son asuntos distintos (Juan); evaluación D02 sin emitir ni pagar.
- **Handoffs/UX/bitácora:** a Alfonso (decisión), Marcos y Juan; corte LAIA con cursor y sin spam.

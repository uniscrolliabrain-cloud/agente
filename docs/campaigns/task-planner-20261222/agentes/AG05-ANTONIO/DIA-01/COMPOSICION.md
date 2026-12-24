# Antonio — descomposición técnica granular D01

Ventana D01 (08:00–16:50), ocho sprints originales. Fuente [DIA-01 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-01.md) y storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-01.md`. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, banca y proveedores. Importes siempre en decimal exacto o unidades menores y moneda explícita.

## ANT-01-1 · Inventariar recursos y saldos acreditados
- **Objetivo:** inventario de caja inicial con fecha, moneda, fuente y cobertura; separa real, pendiente y previsión.
- **Cadena:** 1) `[L E]` movimientos y recibos autorizados (`Files` para originales con hash); si no hay fuente, vacío y solicitud de evidencia; 2) `[D A]` normaliza y deduplica por id estable; calcula saldos con aritmética decimal exacta; separa saldo acreditado, pendientes y compromisos; 3) `[C A] llm_generate` solo redacta observaciones sobre cifras calculadas; 4) `[P E] save_artifact` → `EconomicSnapshot{asOf, currency, sourceRefs[], balances[], committedOutflows[], pendingInflows[], coverage, unknowns[]}`.
- **SOPs nativos:** `resumen-negocio` (E) solo narrativa; `conciliacion-mensual` (E) se sustituye su cálculo LLM por aritmética exacta.
- **Capacidades:** `files.ts` (E: hash, `fsync`, rename), `vm.facturacion` (E: hasta 100 filas, salida `total/count/unpaid`, auxiliar, no libro contable).
- **GAP:** fuente bancaria no asumida; `EconomicSnapshot`; movimiento duplicado, moneda distinta, cobertura parcial.
- **Handoffs/UX/bitácora:** a LAIA y Alfonso; tarjeta con fuente, fecha y estado; ninguna cifra es objetivo.

## ANT-01-2 · Identificar compromisos y costes de herramientas
- **Objetivo:** inventario de compromisos y costes desde documentos y recibos autorizados; separa confirmado, comprometido y propuesto.
- **Cadena:** 1) `[L E] import_pdf`/`inspect_pdf` + `Files` para originales; `[C A] llm_generate` extrae conceptos y propone `Commitment{commitmentKey, providerRef?, concept, amount, currency, dueDate?, status:"proposed"|"authorized"|"committed"|"paid"|"disputed"|"cancelled", evidenceRef?, unknowns[]}`; 2) `[D A]` deduplica por proveedor/periodo/importe; valida fechas y moneda; 3) `[P E] save_artifact` tabla con vencimiento, fuente y estado; 4) `[A A]` ninguna cancelación ni pago; si falta importe → `unknown`.
- **SOPs nativos:** `recordar-pago-vencido` (E/A) no se ejecuta; posible aviso solo tras deuda verificada.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); ninguna bancaria.
- **GAP:** `Commitment`; recibo duplicado; fecha vencida; servicio sin importe; contratos en Drive/GitHub condicionales.
- **Handoffs/UX/bitácora:** a Juan (documentos) y Alfonso (decisión de gasto); sin pago ni cancelación.

## ANT-01-3 · Estimar esfuerzo por servicio con Pedro
- **Objetivo:** escenarios de esfuerzo por servicio con horas estimadas, medición y supuestos separados.
- **Cadena:** 1) `[L E] recall_memory` alcance y estimaciones de Pedro (condicionales); 2) `[D A]` valida unidades, roles y moneda; separa horas estimadas de mediciones; 3) `[C A] llm_generate` `effort-estimate@v1` → `EffortEstimate{scopeRef, revision, roles[], hours?, directCosts[], assumptions[], unknowns[], ownerRef}`; 4) `[P E] save_artifact`; `[K A] sales.quote.calculate` solo como referencia de campos, nunca coste real.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto de alcance; `preparar-propuesta-piloto` no.
- **Capacidades:** `sales.quote.calculate` (A condicional); sin tarifas inventadas.
- **GAP:** horas o rol sin tarifa → `unknown`; alcance cambiado invalida revisión; moneda distinta no se suma sin conversión documentada.
- **Handoffs/UX/bitácora:** a Pedro (confirmar supuestos) y Marcos (alcance); escenarios etiquetados con fuente y confianza.

## ANT-01-4 · Calcular precios candidatos por margen
- **Objetivo:** cálculo determinista de precio candidato con parámetros validados; sin impuestos ni redondeo fiscal inventados.
- **Cadena:** 1) `[L E]` escenario de esfuerzo/costes validado; 2) `[D A]` fórmula exacta `(horas × coste/hora + costes directos + reserva) / (1 − margen objetivo)`; valida `0 ≤ m < 1`, componente ausente, división por cero, moneda y decimales; 3) `[P E] save_artifact` → `PriceScenario{scenarioRef, scopeRef, currency, hours?, costRate?, directCosts[], riskReserve?, targetMargin?, price?, validations[], approvedBy?}`; 4) `[A A]` precio candidato requiere aprobación de Alfonso; una salida no es oferta aprobada ni aceptación.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) como destino de propuesta; no calcula precio.
- **Capacidades:** `sales.quote.calculate` 1.0.0 (A: `requestRef`, `revision`, `snapshotDigest`, aprobación; calcula, no acepta ni cobra), `vm.propuesta` (A, borrador HTML sandbox).
- **GAP:** `PriceScenario`; snapshot aprobado; impuestos pendientes de revisión profesional; fórmula por código, no LLM.
- **Handoffs/UX/bitácora:** a Marcos (propuesta) y Alfonso (aprobación); alternativas no aprobadas con supuestos y sensibilidad.

## ANT-01-5 · Comparar adquisición orgánica y pagada con Ana y Carla
- **Objetivo:** comparar escenarios orgánico y pagado sin gasto ni proveedor activo; CAC solo con denominador documentado.
- **Cadena:** 1) `[L E]` escenarios de Ana/Carla y restricciones de caja; 2) `[D A]` cálculo determinista de rangos y CAC con gasto atribuible y clientes atribuibles; si falta denominador → `unknown`; separa coste propuesto/autorizado/comprometido/caja; 3) `[C A] llm_generate` `acquisition-scenario@v1` → `AcquisitionScenario{scenarioRef, campaignKey, spend?, range?, currency, expectedClients?, cac?, assumptions[], unknowns[], decisionNeeded}`; el LLM explica, no calcula ni decide; 4) `[P E] save_artifact`.
- **SOPs nativos:** `resumen-negocio` (E) contexto; `sales.quote.calculate` no aplica a CAC.
- **Capacidades:** ninguna de gasto; gasto solo por autorización explícita de Alfonso.
- **GAP:** `AcquisitionScenario`; atribución insuficiente; moneda mixta; nunca afirmar retorno real.
- **Handoffs/UX/bitácora:** a Ana/Carla y Alfonso; comparación condicional; sin afirmar CAC ni retorno real.

## ANT-01-6 · Preparar condiciones 50/50 con Marcos
- **Objetivo:** condiciones 50% anticipado y 50% al aceptar entrega para propuesta de Marcos; sin emitir ni cobrar.
- **Cadena:** 1) `[L E]` alcance, hitos y propuesta de Marcos (condicional); 2) `[D A]` valida porcentajes (suman 100), moneda, ámbito y condiciones; separa borrador/aprobado/recibo; 3) `[P E] save_artifact` → `PaymentTerms{termsRef, scopeRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 4) `[K A] vm.factura` como borrador sandbox (`client, amount, concept?, period?` → `number, client, amount, vat, total, path`), con aprobación; `sales.quote.calculate` solo con snapshot aprobado; `[A A]` emisión y cobro son operaciones distintas.
- **SOPs nativos:** `recordar-pago-vencido` (E/A) referencia; `preparar-propuesta-piloto` (E) contexto.
- **Capacidades:** `vm.factura` (E/A, `writes:true`, requiere aprobación, borrador), `sales.quote.calculate` (A condicional), `files.ts` (E).
- **GAP:** `PaymentTerms`; impuestos pendientes; recibo de pago; no hay emisión ni cobro en planificación.
- **Handoffs/UX/bitácora:** a Marcos, Pedro (no ejecutar sin anticipo) y Juan (documentos); condiciones candidatas con aprobación pendiente.

## ANT-01-7 · Identificar gastos evitables y riesgos
- **Objetivo:** analizar gastos recurrentes, duplicados, compromisos y riesgos; opciones de ahorro sin cancelar ni contratar.
- **Cadena:** 1) `[L E]` recibos, contratos y `Commitment` del día; 2) `[D A]` deduplica por proveedor/periodo/importe; calcula ahorro potencial vs confirmado; 3) `[C A] llm_generate` `expense-risk@v1` → `ExpenseRisk{riskRef, item, amount?, currency, likelihood?, impact?, evidenceRefs[], mitigation, unknowns[]}`; 4) `[P E] save_artifact` lista con estado, riesgo y fuente.
- **SOPs nativos:** `resumen-negocio` (E) narrativa; `conciliacion-mensual` (E/A) solo como referencia.
- **Capacidades:** `files.ts` (E); `vm.facturacion` (E) auxiliar; ninguna de contratación.
- **GAP:** `ExpenseRisk`; importe ausente → `unknown`; contrato caducado; ahorro no confirmado hasta recibo.
- **Handoffs/UX/bitácora:** a Juan (contratos) y Alfonso (decisión); sin acciones externas; LAIA registra propuesta, no ahorro.

## ANT-01-8 · Presentar decisiones al fundador y LAIA
- **Objetivo:** dossier económico del día con hechos de caja, escenarios, compromisos, riesgos, discrepancias y decisiones pendientes.
- **Cadena:** 1) `[L E]` artefactos y recibos del día (`EconomicSnapshot`, `Commitment`, `PriceScenario`, `PaymentTerms`, `ExpenseRisk`); 2) `[D A]` agregador determinista por id y revisión; excluye dobles conteos; `[C A]` LLM solo redacta `EconomicDossier{dayRef, factsRefs[], scenariosRefs[], risks[], pendingDecisions[], unknownAmounts[], narrative?}`; 3) `[P E] save_artifact` + proyecciones Cartera/Analítica; 4) `[P A]` handoffs a Alfonso y LAIA; Juan archiva evidencia.
- **SOPs nativos:** `resumen-negocio` (E) como formato de informe; `conciliacion-mensual` (E/A) reutilizable solo con aritmética exacta.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E auxiliar); ninguna de emisión/pago.
- **GAP:** `EconomicDossier`; cifra sin fuente; pago no acreditado; dossier parcial; evaluación D01 sin emitir ni pagar.
- **Handoffs/UX/bitácora:** dossier con estados y fuente; corte LAIA con cursor y sin spam; no atribuir aprobación al fundador.

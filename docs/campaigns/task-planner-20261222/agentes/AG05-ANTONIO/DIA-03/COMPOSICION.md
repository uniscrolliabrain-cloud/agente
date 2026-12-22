# Antonio — descomposición técnica granular D03

Ventana D03 (08:00–16:50), ocho sprints originales. Fuente [DIA-03 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-03.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-03.md` y dirección D03. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, banca y proveedores. Importes en decimal exacto o unidades menores y moneda explícita.

## ANT-03-1 · Leer aceptaciones explícitas
- **Objetivo:** leer aceptaciones explícitas y obtener encargos candidatos con evidencia.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `AcceptanceRecord`, `OfferDraft` y `PaymentTerms` (condicionales); `[D A]` relaciona `engagementRef`, revisión, moneda y periodo; comprueba aceptación explícita, no promesa verbal; 2) `[C A] llm_generate` `accepted-engagements@v1` → `AcceptedEngagements{engagementRef, offerRef, revision, acceptedAt?, acceptedBy?, termsRef?, missingRefs[], unknowns[]}`; 3) `[P E] save_artifact` encargos candidatos; sin evidencia queda `pending`.
- **SOPs nativos:** `resumen-negocio` (E) formato; `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); ninguna de cobro.
- **GAP:** `AcceptedEngagements`; aceptación ≠ pago; revisión caducada; importes no confirmados.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; cola con evidencia; no confundir aceptación con ingreso.

## ANT-03-2 · Preparar documento de anticipo conforme a condiciones
- **Objetivo:** borrador verificable de documento de anticipo (50%) conforme a condiciones.
- **Cadena:** 1) `[L E]` `PaymentTerms`/`PriceScenario` y aceptación; `[D A]` valida porcentajes (suman 100), moneda, hito e impuestos pendientes; separa borrador/aprobado/recibo; 2) `[K E/A] vm.factura` (`client, amount, concept?, period?` → `number, client, amount, vat, total, path`, `writes:true`, requiere aprobación, `reviewRequired`) y `vm.facturacion` (hasta 100 filas, `total/count/unpaid`, auxiliar) como borrador sandbox; 3) `[P E] save_artifact` + `files.ts` → `AdvanceDocument{termsRef, offerRef, draftRef, amountDue, currency, dueOn, approvalRef?, unknowns[]}`; 4) `[A A]` sin emisión ni cobro en planificación.
- **SOPs nativos:** `recordar-pago-vencido` (E/A) referencia; `conciliacion-mensual` (E) no sustituye borrador.
- **Capacidades:** `vm.factura` (E/A), `vm.facturacion` (E), `files.ts` (E); `sales.quote.calculate` (A) solo con snapshot.
- **GAP:** `AdvanceDocument`; factura sin contrato; impuestos pendientes de revisión profesional; redondeo fiscal no inventado.
- **Handoffs/UX/bitácora:** a Marcos y Juan; Documentos con estado; aprobación nativa antes de cualquier efecto.

## ANT-03-3 · Consultar ingresos recibidos por fuente autorizada
- **Objetivo:** movimientos acreditados desde extracto autorizado o registro; sin banco asumido.
- **Cadena:** 1) `[L E] import_pdf`/`inspect_pdf` + `files.ts` para extracto/justificante autorizado; `[D A]` normaliza movimiento con id, fecha, moneda e importe exacto, deduplica por id estable; si no hay fuente ⇒ vacío y solicitud de evidencia; 2) `[C A] llm_generate` solo redacta observaciones sobre cifras calculadas; 3) `[P E] save_artifact` `BankMovement{id, sourceRef, date, amount, currency, concept?, confirmed, unknowns[]}` y movimientos acreditados.
- **SOPs nativos:** `conciliacion-mensual` (E) se sustituye su cálculo LLM por aritmética exacta; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); pasarela/banca no asumida.
- **GAP:** `BankMovement`; movimiento duplicado; moneda distinta; fuente ausente ⇒ pendiente.
- **Handoffs/UX/bitácora:** a LAIA y Pedro; tarjeta con fuente y fecha; ingreso solo acreditado.

## ANT-03-4 · Conciliar anticipo con encargo e importe
- **Objetivo:** asignaciones o discrepancias entre movimiento acreditado y anticipo/encargo.
- **Cadena:** 1) `[L E]` `BankMovement`, `AdvanceDocument` y `AcceptedEngagements`; 2) `[D A]` candidatos de asignación por importe, moneda, fecha y referencia; asignación atómica e idempotente por revisión; ambiguos ⇒ revisión manual; 3) `[P E] save_artifact` → `LedgerReconciliation{movementRef, sourceRef, amount, currency, date, candidateRefs[], assignmentRef?, state:"conciliado"|"pendiente"|"discrepancia"|"incierto", difference?, reviewedBy?}`; 4) `[S E/A] conciliacion-mensual` como referencia, cálculo exacto por código; correcciones trazables.
- **SOPs nativos:** `conciliacion-mensual` (E/A), `recordar-pago-vencido` (E/A) solo tras deuda verificada.
- **Capacidades:** `files.ts` (E); `vm.facturacion` (E) auxiliar; no libro contable.
- **GAP:** `LedgerReconciliation`; pago parcial; doble imputación; movimiento sin encargo; sin banco ⇒ no conciliar.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; estado y diferencia visibles; hecho registrado solo con recibo.

## ANT-03-5 · Comunicar condición económica a Pedro
- **Objetivo:** handoff sin otorgar autorización técnica: comunicar condición económica a Pedro.
- **Cadena:** 1) `[L E]` `LedgerReconciliation`, `AdvanceStatus` y `CommercialTerms`; `[D A]` comprueba que el estado sea acreditado/conciliado antes de comunicar; 2) `[C A] llm_generate` `economic-condition@v1` → `EconomicCondition{engagementRef, state:"pendiente"|"acreditado"|"parcial"|"discrepancia", movementRefs[], amountConfirmed?, currency, limitations[], unknowns[]}`; 3) `[P A]` handoff a Pedro por tareas nativas con refs y criterio; `[P E] save_artifact`; Pedro decide elegibilidad técnica, Antonio no autoriza intervención.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no ejecuta; `resumen-negocio` (E) formato.
- **Capacidades:** tareas/runtime nativos (E); `files.ts` (E); sin efecto de pago.
- **GAP:** `EconomicCondition`; condición parcial; discrepancia abierta; condición económica ≠ autorización técnica.
- **Handoffs/UX/bitácora:** a Pedro y LAIA; Task Planner estado; LAIA registra hecho confirmado.

## ANT-03-6 · Prever costes y saldos futuros
- **Objetivo:** flujo condicionado con costes y saldos futuros separados de caja confirmada.
- **Cadena:** 1) `[L E]` `EconomicSnapshot`, `Commitment` y `CostBases` (condicionales); `[D A]` proyecta por escenario y fecha con decimal exacto; separa saldo acreditado, compromisos y previsión; no gasta ingresos previstos; 2) `[C A] llm_generate` `cash-forecast@v1` → `CashForecast{asOf, currency, balancesRefs[], committedOutflows[], pendingInflows[], scenarios[{name, assumptions[], amounts}], unknowns[]}`; 3) `[P E] save_artifact` flujo condicionado.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E/A) aritmética exacta.
- **Capacidades:** `files.ts` (E); `vm.facturacion` (E) auxiliar; sin capacidad bancaria.
- **GAP:** `CashForecast`; moneda distinta sin conversión; importe ausente ⇒ `unknown`; previsión no es caja.
- **Handoffs/UX/bitácora:** a Alfonso y LAIA; escenarios etiquetados; no comprometer gasto.

## ANT-03-7 · Preparar seguimiento de anticipos pendientes
- **Objetivo:** borradores elegibles de seguimiento de anticipos pendientes, sin envío automático.
- **Cadena:** 1) `[L E]` `AdvanceDocument`, `LedgerReconciliation` y estado de oposición/contacto (condicionales); `[D A]` exige deuda verificada, vencimiento, canal y permiso vigente; 2) `[S E/A] recordar-pago-vencido` (`query_business→llm_generate→prepare_email`) adaptado; Gmail condicional; 3) `[P E] save_artifact` borradores con `debtRef`, `amount`, `currency`, `dueDate`, `status:"draft"|"blocked"`; 4) `[A A]` envío es operación separada con recibo único; no usar `primer-contacto` para cobros.
- **SOPs nativos:** `recordar-pago-vencido` (E/A); `verificar-base-contacto` (E/A) referencia; `follow-up-3-dias` (E) patrón.
- **Capacidades:** Gmail (E condicional), `files.ts` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `PaymentReminderDraft`; importe exacto; pago no acreditado no se reclama como pagado; tono sin amenazas; incertidumbre no se repite.
- **Handoffs/UX/bitácora:** a Juan y Marcos; bandeja borrador/bloqueado; LAIA solo registra recibo confirmado.

## ANT-03-8 · Revisar liquidez real y obstáculos con Marcos
- **Objetivo:** estado actual de liquidez real y obstáculos, sin ingresos ficticios.
- **Cadena:** 1) `[L E] query_business`/`EconomicSnapshot`/`LedgerReconciliation` y `Save_artifact` de Marcos (condicionales); `[D A]` agrega saldos acreditados, anticipos conciliados, pendientes y discrepancias, sin doble conteo; 2) `[S E/A] revisar-pipeline` (`query_business→llm_generate→save_artifact`) solo narra cifras calculadas; `[C A]` síntesis con `factRefs`; 3) `[P E] save_artifact` estado actual; 4) `[P A]` handoff a Marcos y LAIA.
- **SOPs nativos:** `revisar-pipeline` (E/A), `resumen-negocio` (E) formato; `conciliacion-mensual` (E/A) aritmética exacta.
- **Capacidades:** ninguna de efecto; `files.ts` (E), `vm.facturacion` (E auxiliar).
- **GAP:** `LiquidityReview`; cobro no acreditado; discrepancia sin revisar; evaluación D03 sin emitir ni pagar.
- **Handoffs/UX/bitácora:** a Marcos, Alfonso y LAIA; estado con fuente y moneda; corte LAIA con cursor y sin spam.

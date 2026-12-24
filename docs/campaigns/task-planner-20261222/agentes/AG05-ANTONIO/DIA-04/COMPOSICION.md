# Antonio — descomposición técnica granular D04

Ventana D04 (08:00–16:50), ocho sprints originales. Fuente [DIA-04 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-04.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-04.md` y dirección D04. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, banca y proveedores. Importes en decimal exacto o unidades menores y moneda explícita.

## ANT-04-1 · Leer entregas y aceptación explícita
- **Objetivo:** saldos elegibles: leer entregas y aceptación explícita antes de reclamar saldo.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `DeliveryPack`, `AcceptanceRecord` y `PaymentTerms` (condicionales); `[D A]` relaciona `engagementRef`, revisión, moneda y periodo; exige aceptación explícita, criterios aplicables y ausencia de discrepancia abierta; 2) `[C A] llm_generate` `eligible-balances@v1` → `EligibleBalance{engagementRef, termsRef, acceptanceRef?, balancePct, amountDue?, currency, eligible:boolean, blockerRefs[], unknowns[]}`; 3) `[P E] save_artifact` saldos elegibles; entrega o prueba no es aceptación.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios; `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); ninguna de cobro.
- **GAP:** `EligibleBalance`; aceptación parcial; discrepancia abierta; importe no confirmado.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; cola con evidencia; no confundir aceptación con caja.

## ANT-04-2 · Contrastar documentos y encargo con Juan
- **Objetivo:** expediente consistente: contrastar documentos y encargo con Juan.
- **Cadena:** 1) `[L E]` `CommercialDossier`, `ProposalAcceptanceLink`, `ScopeRequirements` y `EligibleBalance` (condicionales); `[D A]` comprueba coherencia de versión, alcance, aceptación y términos; marca discrepancia; 2) `[C A] llm_generate` `economic-consistency@v1` → `EconomicConsistency{engagementRef, versionMatch:boolean, termsMatch:boolean, findings[], missingRefs[], unknowns[]}`; 3) `[P E] save_artifact` expediente consistente o con discrepancias abiertas.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); `clientes.case.read` (E).
- **GAP:** `EconomicConsistency`; dos versiones; documento duplicado; condición sin contrato.
- **Handoffs/UX/bitácora:** a Juan, Marcos y Pedro; expediente con discrepancias visibles.

## ANT-04-3 · Preparar documento de saldo
- **Objetivo:** borrador sin duplicados del documento de saldo conforme a condiciones.
- **Cadena:** 1) `[L E]` `EligibleBalance` y `AdvanceDocument`/`BankMovement` previos (condicionales); `[D A]` calcula saldo restante con aritmética exacta y evita duplicar documento ya emitido; separa borrador/aprobado/recibo; 2) `[K E/A] vm.factura` (`client, amount, concept?, period?` → `number, client, amount, vat, total, path`, `writes:true`, aprobación, `reviewRequired`) y `vm.facturacion` (hasta 100 filas, `total/count/unpaid`, auxiliar) en sandbox; 3) `[P E] save_artifact` + `files.ts` → `BalanceDocument{termsRef, acceptanceRef, draftRef, amountDue, currency, dueOn, approvalRef?, unknowns[]}`; 4) `[A A]` sin emisión ni cobro en planificación.
- **SOPs nativos:** `recordar-pago-vencido` (E/A) referencia; `conciliacion-mensual` (E) no sustituye borrador.
- **Capacidades:** `vm.factura` (E/A), `vm.facturacion` (E), `files.ts` (E); `sales.quote.calculate` (A) no es cobro.
- **GAP:** `BalanceDocument`; factura sin contrato; impuestos pendientes; redondeo fiscal no inventado.
- **Handoffs/UX/bitácora:** a Marcos, Juan y Pedro; Documentos con estado; aprobación nativa antes de efecto.

## ANT-04-4 · Conciliar cobros recibidos
- **Objetivo:** asignaciones acreditadas de cobros recibidos (A y otros) a encargo e importe.
- **Cadena:** 1) `[L E] import_pdf`/`inspect_pdf` + `files.ts` sobre extractos/justificantes autorizados; `[D A]` normaliza movimiento (id, fecha, moneda, importe exacto), deduplica por id estable; candidatos por importe, fecha y referencia; 2) `[P E] save_artifact` → `LedgerReconciliation{movementRef, sourceRef, amount, currency, date, candidateRefs[], assignmentRef?, state:"conciliado"|"pendiente"|"discrepancia"|"incierto", difference?, reviewedBy?}`; 3) `[S E/A] conciliacion-mensual` como referencia con aritmética exacta; ambiguos ⇒ revisión manual; correcciones trazables.
- **SOPs nativos:** `conciliacion-mensual` (E/A); `recordar-pago-vencido` (E/A) solo tras deuda verificada.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), `vm.facturacion` (E) auxiliar; banco/pasarela no asumidos.
- **GAP:** `LedgerReconciliation`; pago parcial; doble imputación; movimiento sin encargo; sin fuente ⇒ no conciliar.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; estado y diferencia visibles; hecho registrado solo con recibo.

## ANT-04-5 · Comparar coste previsto y real
- **Objetivo:** desviaciones entre coste previsto y real del encargo, sin inventar importes.
- **Cadena:** 1) `[L E]` `CostBases`/`PriceScenario` previos y recibos reales (`files.ts`, condicionales); `[D A]` compara por línea con aritmética exacta y moneda explícita; importe ausente ⇒ `unknown`; 2) `[C A] llm_generate` `cost-variance@v1` → `CostVariance{engagementRef, revision, lines[{concept, planned?, actual?, variance?, sourceRefs[]}], totalVariance?, unknowns[], assumptions[]}`; 3) `[P E] save_artifact` desviaciones con fuente y responsable.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar; `sales.quote.calculate` (A) solo referencia.
- **GAP:** `CostVariance`; coste real sin recibo; rol sin tarifa; moneda mixta sin conversión.
- **Handoffs/UX/bitácora:** a Pedro (causa técnica) y LAIA; tabla con fuente y estado; previsión separada de real.

## ANT-04-6 · Medir retrabajo y contribución con Pedro
- **Objetivo:** economía por encargo: medir retrabajo y contribución con Pedro.
- **Cadena:** 1) `[L E]` `FixEvidence`/`ChangeReceipt` de Pedro y `EffortEstimate`/`CostBases`; `[D A]` calcula horas reales de retrabajo por caso (si existen recibos/registros), contribución = ingresos reconocidos − costes directos asignados; no confundir con beneficio contable ni caja; 2) `[C A] llm_generate` `engagement-economics@v1` → `EngagementEconomics{engagementRef, revenueRecognized?, directCosts?, contribution?, reworkMinutes?, evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` economía por encargo; sin mediciones ⇒ `unknown`.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar; RAG (E) no es prueba.
- **GAP:** `EngagementEconomics`; horas no medidas; coste indirecto sin criterio; retrabajo sin registro.
- **Handoffs/UX/bitácora:** a Pedro (causa) y LAIA; Documentos con método y fuente.

## ANT-04-7 · Contrastar adquisición con Ana
- **Objetivo:** atribución condicionada de adquisición contrastada con Ana.
- **Cadena:** 1) `[L E]` `MeasurePlan`/`AttributionReview` de Ana y gasto autorizado (condicionales); `[D A]` CAC solo con gasto atribuible y clientes atribuibles; denominador cero o atribución insuficiente ⇒ `unknown`; separa coste propuesto/autorizado/comprometido/caja; 2) `[C A] llm_generate` `acquisition-attribution@v1` → `AcquisitionAttribution{campaignKey, spend?, currency, attributedClients?, cac?, attribution:"comprobada"|"parcial"|"insuficiente", assumptions[], unknowns[]}`; 3) `[P E] save_artifact` atribución condicionada; sin coincidencia temporal como venta.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `sales.quote.calculate` (A) no aplica a CAC.
- **GAP:** `AcquisitionAttribution`; atribución insuficiente; moneda mixta; aprobación de gasto de Alfonso.
- **Handoffs/UX/bitácora:** a Ana, Marcos y Alfonso; estado explícito de atribución; sin afirmar CAC ni retorno real.

## ANT-04-8 · Elevar discrepancias y dependencias a LAIA
- **Objetivo:** acciones pendientes: elevar discrepancias y dependencias a LAIA con evidencia.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `LedgerReconciliation`, `CostVariance` y `EconomicConsistency` (condicionales); `[D A]` agrupa discrepancias por encargo, importe y responsable, sin duplicar; 2) `[C A] llm_generate` `economic-escalation@v1` → `EconomicEscalation{escalationRef, items[{itemRef, kind:"discrepancia"|"dependencia"|"riesgo", engagementRef, amount?, currency?, ownerRef, evidenceRefs[], blocking, nextAction}], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA y responsables; no decide ni cancela pagos.
- **SOPs nativos:** `resumen-negocio` (E) formato; `recordar-pago-vencido` (E/A) referencia.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); Kernel/aprobaciones (E) como referencia.
- **GAP:** `EconomicEscalation`; discrepancia sin responsable; importe sin fuente; evaluación D04 sin emitir ni pagar.
- **Handoffs/UX/bitácora:** a LAIA, Marcos, Pedro y Juan; corte LAIA con cursor y sin spam; propuesta D05 sin iniciar.

# Antonio — descomposición técnica granular D10

Ventana D10 (08:00–16:50), ocho sprints originales. Fuente [DIA-10 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-10.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-10.md` y dirección D10. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, banca, asesoría y proveedores. Importes en decimal exacto o unidades menores y moneda explícita. H, I, K, L y A2 son hipótesis narrativas.

## ANT-10-1 · Leer necesidades de clientes activos
- **Objetivo:** ampliaciones candidatas a partir de necesidades económicas de clientes activos.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `ClientMap`, `ExpansionOpportunity`, `ServiceContribution`, `MaintenanceEconomics` y solicitudes reales (condicionales); `[D A]` relaciona necesidad expresada con encargo vigente y coste; lo ya contratado se marca `incluida`; sin solicitud real no hay candidata; 2) `[C A] llm_generate` `expansion-candidates@v1` → `ExpansionCandidates{asOf, candidates[{candidateRef, clientRef, engagementRef?v, needRefs[], requestEvidenceRefs[], alreadyInContract:boolean, costBasisRefs[], unknowns[]}], excluded[{ref, reason}]}`; 3) `[P E] save_artifact` ampliaciones candidatas; necesidad no es venta.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); sin CRM universal.
- **GAP:** `ExpansionCandidates`; solicitud supuesta; mejora innecesaria; ampliación ya incluida.
- **Handoffs/UX/bitácora:** a Marcos y LAIA; Documentos con evidencia; LAIA separa necesidad de contrato.

## ANT-10-2 · Separar nuevo encargo de contrato original
- **Objetivo:** referencias independientes que separen el nuevo encargo (A2) del contrato original.
- **Cadena:** 1) `[L E]` `AdditionalOffer`, `CommercialTerms` vigentes, `AcceptanceRecord` y `ScopeLimit` (condicionales); `[D A]` exige `engagementRef` nuevo y `parentEngagementRef` explícito; comprueba que ninguna partida del contrato original se duplique; condiciones propias (anticipo, saldo, alcance); 2) `[C A] llm_generate` `engagement-separation@v1` → `EngagementSeparation{items[{newEngagementRef, parentEngagementRef, priceRefs[], conditionsRefs[], overlapCheck:"ok"|"solape", overlapItems[], evidenceRefs[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` referencias independientes; sin renumerar ni mezclar asientos.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `conciliacion-mensual` (E/A) aritmética.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); `vm.factura` (E) borrador sandbox.
- **GAP:** `EngagementSeparation`; partida duplicada; referencia reutilizada; condición heredada sin acuerdo.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Documentos con referencias; LAIA no suma ampliación como contrato original.

## ANT-10-3 · Estimar coste marginal de reutilización
- **Objetivo:** escenarios de coste marginal de reutilización (componentes, pruebas, guías) con Pedro.
- **Cadena:** 1) `[L E]` `ComponentPattern`, `TestSuiteCandidate`, `GuideConsolidation`, `UnitCost` y tiempos medidos (condicionales); `[D A]` calcula coste marginal = coste de adaptar menos ahorro por reutilización comprobada, con aritmética exacta y moneda; ahorro no medido ⇒ `unknown`; 2) `[C A] llm_generate` `marginal-reuse@v1` → `MarginalReuse{patternRef?, items[{itemRef, adaptationCost?, reuseSaving?, marginalCost?, currency?, basisRefs[], measured:boolean, unknowns[]}], scenarios[{name, assumptions[], result?}], limits[]}`; 3) `[P E] save_artifact` escenarios etiquetados no realizados.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `MarginalReuse`; ahorro no medido; patrón no validado; moneda explícita.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y LAIA; Documentos con supuestos; ahorro estimado no se suma a resultados.

## ANT-10-4 · Evaluar mantenimiento opcional
- **Objetivo:** economía de continuidad del mantenimiento opcional (por encargo, sin obligar).
- **Cadena:** 1) `[L E]` `MaintenanceEconomics`, `SupportCostBreakdown`, `ServiceContribution` y recibos de soporte (condicionales); `[D A]` calcula coste marginal de mantenimiento y contribución esperada por encargo; aritmética exacta; lo no medido ⇒ `unknown`; separa contrato base de mantenimiento; 2) `[C A] llm_generate` `maintenance-continuity@v1` → `MaintenanceContinuity{items[{engagementRef, scopeIncluded[], scopeExcluded[], costPerPeriod?, currency?, contribution?, assumptions[], evidenceRefs[], unknowns[]}], optional:true, limits[]}`; 3) `[P E] save_artifact` economía de continuidad; mantenimiento no se presenta como obligatorio.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar; `sales.quote.calculate` (A) solo con snapshot.
- **GAP:** `MaintenanceContinuity`; coste de soporte no medido; SLA sin definir; recurrencia sin condiciones.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Pedro; Documentos con método; decisión de ofrecerlo es de Marcos/fundador.

## ANT-10-5 · Contrastar recursos de relación con Ana y Carla
- **Objetivo:** coste atribuible de recursos de relación (guías, casos, comunicación) con Ana y Carla.
- **Cadena:** 1) `[L E]` `UsageOrientation`, `ContinuityResources`, `MaintenanceContinuity`, `AcquisitionWeek` y gasto autorizado (condicionales); `[D A]` asigna solo coste atribuible (producción de material, canal, tiempo medido); sin atribución ⇒ `unknown`; separa coste propuesto/autorizado/comprometido/caja; 2) `[C A] llm_generate` `relationship-cost@v1` → `RelationshipCost{items[{resourceRef, kind, cost?, currency?, attributable:boolean, attributionBasisRefs[], assumptions[], unknowns[]}], totals?, limits[]}`; 3) `[P E] save_artifact` coste atribuible; coincidencia temporal no es prueba.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `files.ts` (E).
- **GAP:** `RelationshipCost`; atribución insuficiente; coste de producción no medido; gasto no aprobado.
- **Handoffs/UX/bitácora:** a Ana, Carla y Marcos; Documentos con estado de atribución; sin afirmar retorno real.

## ANT-10-6 · Preparar condiciones y documentos con Juan
- **Objetivo:** borradores de condiciones y documentos de la ampliación (A2) y otros encargos con Juan.
- **Cadena:** 1) `[L E]` `EngagementSeparation`, `AdditionalOffer`, `CommercialTerms`, `ScopeLimit` y `DocumentQueue` (condicionales); `[D A]` comprueba coherencia de importe, condiciones, fechas y referencias entre propuesta, aceptación y documentos; borrador sin emitir; 2) `[K A] vm.factura` (`client, amount, concept?, period?` → `number, client, amount, vat, total, path`, `writes:true`, aprobación, `reviewRequired`) y `vm.facturacion` (auxiliar) en sandbox; 3) `[C A] llm_generate` `terms-documents@v1` → `TermsDocuments{items[{itemRef, engagementRef, docType, draftRef?, amount?, currency?, vatStatus, coherence:"ok"|"discrepancia", evidenceRefs[], approvalRef?, unknowns[]}], findings[], gaps[]}`; 4) `[P E] save_artifact` + `files.ts` borradores con Juan; sin emitir ni enviar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `conciliacion-mensual` (E/A) aritmética.
- **Capacidades:** `vm.factura` (E/A), `vm.facturacion` (E), `files.ts` (E), `inspect_pdf` (E).
- **GAP:** `TermsDocuments`; impuestos pendientes de asesor; tipo fiscal no determinado; documento sin aprobación.
- **Handoffs/UX/bitácora:** a Juan, Marcos y Alfonso; Documentos con estado; aprobación nativa antes de efecto.

## ANT-10-7 · Conciliar anticipos y saldos de cada encargo
- **Objetivo:** asignaciones independientes conciliando anticipos y saldos por encargo (I, K, H, A2, A–F).
- **Cadena:** 1) `[L E]` `CollectionState`, `LedgerReconciliation`, `AdvanceCondition`, `EngagementSeparation` y movimientos (condicionales); `[D A]` imputa cada movimiento a un único `engagementRef` con aritmética exacta y moneda; anticipos I/K acreditados, saldo H pagado, anticipo A2 solicitado; sin asignación doble ni mezcla con contrato original; 2) `[S E/A] conciliacion-mensual` con aritmética exacta; `[S E/A] recordar-pago-vencido` solo borrador tras deuda verificada; 3) `[C A] llm_generate` `independent-assignments@v1` → `IndependentAssignments{asOf, engagements[{engagementRef, parentEngagementRef?, obligations[{kind, state, amount?, currency?, movementRefs[], dueOn?, evidenceRefs[]}], discrepancy?, unknowns[]}], totals?}`; 4) `[P E] save_artifact` asignaciones independientes.
- **SOPs nativos:** `conciliacion-mensual` (E/A), `recordar-pago-vencido` (E/A).
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), `vm.facturacion` (E) auxiliar; sin pasarela asumida.
- **GAP:** `IndependentAssignments`; movimiento sin identificar; pago no acreditado; asignación duplicada.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Documentos con estado; hecho registrado solo con recibo.

## ANT-10-8 · Mantener apoyo a captación nueva
- **Objetivo:** cartera económica de captación nueva (M, N y otros) sin descuidar clientes actuales.
- **Cadena:** 1) `[L E]` `BalancedPipeline`, `AcquisitionOptions`, `ProjectedLiquidity`, `IncrementalSpend` y `LiquidityScenario` (condicionales); `[D A]` valora coste y liquidez de captación nueva separada de ampliación; sin aprobar gasto; previsión separada de caja; 2) `[C A] llm_generate` `new-business-economics@v1` → `NewBusinessEconomics{asOf, opportunities[{opportunityRef, costRefs[], expectedBasis, liquidityImpactRef, attribution, assumptions[], unknowns[]}], options[], limits[], decisionNeeded[]}`; 3) `[P E] save_artifact` cartera económica; sin aprobar ni comprometer gasto.
- **SOPs nativos:** `resumen-negocio` (E) formato; `revisar-pipeline` (E/A) patrón.
- **Capacidades:** `files.ts` (E); sin efecto financiero.
- **GAP:** `NewBusinessEconomics`; atribución insuficiente; gasto no aprobado; evaluación D10 y corte LAIA; propuesta D11 sin iniciar.
- **Handoffs/UX/bitácora:** a Marcos, Alfonso y LAIA; Documentos con fuentes y desconocidos; decisión humana explícita.

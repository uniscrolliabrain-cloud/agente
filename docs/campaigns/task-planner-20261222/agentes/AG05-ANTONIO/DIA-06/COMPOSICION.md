# Antonio — descomposición técnica granular D06

Ventana D06 (08:00–16:50), ocho sprints originales. Fuente [DIA-06 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-06.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-06.md` y dirección D06. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, banca, asesoría y proveedores. Importes en decimal exacto o unidades menores y moneda explícita.

## ANT-06-1 · Leer necesidades de ampliación reales
- **Objetivo:** candidatos de ampliación a partir de necesidades reales, no de mejoras innecesarias.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `MatureOpportunity`, `ProblemMap`, `AcceptanceRecord` y consumos recurrentes (condicionales); `[D A]` relaciona necesidad declarada con encargo existente y evidencia; lo no pedido se etiqueta mejora no necesaria; 2) `[C A] llm_generate` `expansion-candidates@v1` → `ExpansionCandidates{candidates[{candidateRef, engagementRef, needRefs[], evidenceRefs[], requestedByRef?, recurrenceEvidence?, unknowns[]}], excluded[{ref, reason}]}`; 3) `[P E] save_artifact` candidatos; necesidad no es venta.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); sin CRM universal.
- **GAP:** `ExpansionCandidates`; necesidad supuesta; recurrencia sin datos; ampliar alcance sin aprobación.
- **Handoffs/UX/bitácora:** a Marcos y Pedro; Documentos con evidencia; LAIA separa petición de propuesta.

## ANT-06-2 · Evaluar mantenimiento opcional
- **Objetivo:** coste y contribución del mantenimiento opcional, sin venderlo como obligatorio.
- **Cadena:** 1) `[L E]` `SupportCostBreakdown`, `UnitCost`, `ServiceEconomics` y recibos de soporte (condicionales); `[D A]` calcula coste marginal y contribución del mantenimiento con aritmética exacta; lo no medido ⇒ `unknown`; 2) `[C A] llm_generate` `maintenance-economics@v1` → `MaintenanceEconomics{serviceRef, periodRef, costPerPeriod?, currency, scopeIncluded[], scopeExcluded[], contribution?, assumptions[], unknowns[], optional:true}`; 3) `[P E] save_artifact` coste y contribución; mantenimiento separado del contrato base.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar; `sales.quote.calculate` (A) solo con snapshot.
- **GAP:** `MaintenanceEconomics`; coste de soporte no medido; SLA sin definir; cobro recurrente no modelado aparte.
- **Handoffs/UX/bitácora:** a Marcos y Pedro; Documentos con método; decisión de ofrecerlo es de Marcos/fundador.

## ANT-06-3 · Evaluar colaboración con Marcos
- **Objetivo:** escenarios sin compromiso de colaboración con Marcos (aliados y provisional J).
- **Cadena:** 1) `[L E]` `ValueExchangeModel`, `MutualValue`, `ServiceContribution` y `UsageRights` (condicionales); `[D A]` modela escenarios de comisión, intercambio o subcontratación con supuestos explícitos y rango; sin comisión sin contrato; 2) `[C A] llm_generate` `collaboration-economics@v1` → `CollaborationEconomics{modelRef, allyRef, scenarios[{scenarioRef, structure, revenueShareRefs[], costRefs[], margin?, currency?, assumptions[], risks[], reversible}], unknowns[], decisionNeeded}`; 3) `[P E] save_artifact` escenarios sin compromiso; etiqueta no realizada.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `resumen-negocio` (E) formato.
- **Capacidades:** `sales.quote.calculate` (A) solo con snapshot; `files.ts` (E).
- **GAP:** `CollaborationEconomics`; comisión no pactada; responsabilidad fiscal; exclusividad.
- **Handoffs/UX/bitácora:** a Marcos, Juan y Alfonso; Documentos con supuestos; ninguna obligación creada.

## ANT-06-4 · Comparar distribución con Ana y Carla
- **Objetivo:** alternativas de adquisición comparando canales con Ana y Carla.
- **Cadena:** 1) `[L E]` `ChannelCost`, `DistributionCost`, `AcquisitionAttribution` y gasto autorizado (condicionales); `[D A]` compara coste atribuible y cobertura; si falta atribución ⇒ `unknown`; separa coste propuesto/autorizado/comprometido/caja; 2) `[C A] llm_generate` `distribution-alternatives@v1` → `DistributionAlternatives{alternatives[{altRef, channels[], spend?, currency?, attribution:"comprobada"|"parcial"|"insuficiente", expectedBasis, assumptions[], unknowns[]}], comparisonBasis}`; 3) `[P E] save_artifact` alternativas de adquisición; coincidencia temporal no es prueba.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `files.ts` (E).
- **GAP:** `DistributionAlternatives`; atribución insuficiente; comisión de aliado; gasto no aprobado.
- **Handoffs/UX/bitácora:** a Ana, Carla y Alfonso; Documentos con estado de atribución; sin afirmar retorno real.

## ANT-06-5 · Calcular liquidez requerida por escenario
- **Objetivo:** flujos condicionados de liquidez requerida por escenario (incluye J y costes recurrentes).
- **Cadena:** 1) `[L E]` `CashFlowScenario`, `CashForecast`, `CollectionFollowup`, `CostCommitment` y `MaintenanceEconomics` (condicionales); `[D A]` proyecta cobros previstos (anticipo E, saldo D, saldo E tras aceptación) y pagos comprometidos con fechas, aritmética exacta y moneda; hipótesis explícitas; sin inventar cobros no acreditados; 2) `[C A] llm_generate` `liquidity-scenario@v1` → `LiquidityScenario{scenarioRef, asOf, inflows[{ref, expectedOn?, amount?, currency?, basis, confidence}], outflows[{ref, dueOn?, amount?, currency?, basis, confidence}], balanceByDate?, minimumLiquidity?, assumptions[], unknowns[]}`; 3) `[P E] save_artifact` flujos condicionados etiquetados.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar; sin asesoría financiera automatizada.
- **GAP:** `LiquidityScenario`; fecha de cobro incierta; impuestos/fees no modelados; escenario ≠ caja real.
- **Handoffs/UX/bitácora:** a Alfonso, Juan y LAIA; Documentos con supuestos y desconocidos; no sustituye asesor.

## ANT-06-6 · Contrastar implicaciones administrativas con Juan
- **Objetivo:** requisitos pendientes tras contrastar implicaciones administrativas (colaboración, recurrencia) con Juan.
- **Cadena:** 1) `[L E]` `ObligationRecord`, `FiscalRequirement`, `Files` y `CollaborationEconomics` (condicionales); `[D A]` separa obligación confirmada de interpretación; marca fuentes fechadas y pendientes de asesor; 2) `[C A] llm_generate` `admin-implications@v1` → `AdminImplications{scenarioRef, items[{itemRef, topic, sourceRefs[], confirmed:boolean, requirement, pendingQuestion?, ownerRef}], questionsForAdvisor[], unknowns[]}`; 3) `[P E] save_artifact` requisitos pendientes; sin asesoría fiscal propia ni afirmar obligación sin fuente.
- **SOPs nativos:** `revisar-pipeline` (E) formato; `verificar-base-contacto` (E/A) no aplica.
- **Capacidades:** `files.ts` (E), `read_web` (E) fuentes oficiales; RAG (E) descriptivo.
- **GAP:** `AdminImplications`; obligación estatal no verificada; fecha de vigencia; cambio normativo.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y Marcos; Documentos con fuentes; asesor humano para confirmar.

## ANT-06-7 · Mantener seguimiento de encargos actuales
- **Objetivo:** continuidad del seguimiento real de anticipos, saldos y obligaciones (E, F, saldo E tras aceptación).
- **Cadena:** 1) `[L E]` `LedgerReconciliation`, `CollectionFollowup`, `AdvanceCondition` y movimientos (condicionales); `[D A]` separa previsto, solicitado, facturado y acreditado; concilia por id estable; no reemplaza seguimiento de encargos activos; 2) `[S E/A] recordar-pago-vencido` solo como borrador tras deuda verificada y sin doble envío; 3) `[C A] llm_generate` `collection-followup@v1` → `CollectionFollowup{engagementRef, obligations[{kind, state, amount?, currency?, dueOn?, evidenceRefs[]}], unknowns[]}`; 4) `[P E] save_artifact` seguimiento real.
- **SOPs nativos:** `recordar-pago-vencido` (E/A), `conciliacion-mensual` (E/A).
- **Capacidades:** `files.ts` (E), `vm.factura` (E) borrador sandbox; sin pasarela asumida.
- **GAP:** `CollectionFollowup`; pago no acreditado; movimiento duplicado; recordatorio no enviado aquí.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; cola con estado; hecho registrado solo con recibo.

## ANT-06-8 · Presentar inversiones y alternativas al fundador
- **Objetivo:** decisiones sobre inversiones y alternativas, con opciones económicas y liquidez.
- **Cadena:** 1) `[L E]` `CollaborationEconomics`, `LiquidityScenario`, `DistributionAlternatives`, `MaintenanceEconomics` y `AdminImplications` del día; `[D A]` agrupa por opción y comprueba supuestos y cobertura; coste sin fuente se marca; 2) `[C A] llm_generate` `investment-options@v1` → `InvestmentOptions{options[{optionRef, summary, investment?, currency?, liquidityRef, risks[], evidenceRefs[], reversible, unknowns[], decisionNeeded}], recommendedOrder?, reviewRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a Alfonso y fundador; sin aprobar ni comprometer gasto.
- **SOPs nativos:** `resumen-negocio` (E) formato; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E); sin efecto financiero.
- **GAP:** `InvestmentOptions`; liquidez insuficiente; supuesto no validado; evaluación D06 y corte LAIA; propuesta D07 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, fundador y LAIA; opciones con fuentes y desconocidos; decisión humana explícita.

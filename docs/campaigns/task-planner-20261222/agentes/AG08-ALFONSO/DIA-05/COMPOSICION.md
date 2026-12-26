# Alfonso — descomposición técnica granular de perspectivas D05

Ventana D05 (08:00–16:50), ocho perspectivas de dirección `D05-V01…V08`; no son sprints propios. Fuente [dirección D05](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-05.md) (la cartera empieza a crecer; escenario ficticio) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso prepara opciones para el fundador; no autoriza ni registra capacidades. `NOT_RUN` runtime, aprobaciones y proveedores. A–I son hipótesis narrativas, no clientes reales.

## D05-V01 · 08:00–08:50 · Apertura: D paga anticipo, C saldo, B segunda revisión
- **Perspectiva:** con D pagando anticipo, C aceptando y pagando saldo y B en segunda revisión, fijar foco semanal: producción y captación en paralelo; E/F cierres en preparación y H/G abiertas.
- **Cadena:** 1) `[L E]` `save_artifact`, `AdvanceCondition`, `LedgerReconciliation`, `AcceptanceStatus` y `DeliveryMap` (condicionales); `[D A]` separa pago previsto/acreditado, aceptación, entrega y apertura comercial; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` cabecera de dirección; `[A none]` ninguna aprobación simulada.
- **Piezas:** Kernel/aprobaciones nativas (E) para registrar decisión real; `verificar-base-contacto` (E/A) no aplica a accesos.
- **GAP:** `DirectionBrief`; anticipo no acreditado; saldo sin recibo; escenario tomado como hecho.
- **Handoffs/UX/bitácora:** a fundador, Pedro y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D05-V02 · 09:00–09:50 · Segunda revisión de B y demo de reserva móvil de D
- **Perspectiva:** qué evidencia demuestra que la segunda revisión de B está lista y que la reserva móvil con colisiones de D cumple; separar prueba, aceptación y cobro.
- **Cadena:** 1) `[L E]` `DeliverableReadiness`, `TestReceipt`, `BookingTemplate`, `FixEvidence` y `AcceptancePlan` (condicionales); `[D A]` exige recibo, baseline y casos de colisión observados; prueba parcial queda pendiente; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` revisión con huecos; demo y prueba no son aceptación.
- **Piezas:** `plan-implementacion-piloto` (E/A) criterios y reversión; Kernel/aprobaciones (E) para decisiones de alcance.
- **GAP:** `OfferReview`, `ScopeLimit`; recibo incierto; concurrencia no probada; alcance ilimitado.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Juan; revisión trazable sin declarar entrega terminada.

## D05-V03 · 10:00–10:50 · Capacidad para E, F y nuevas demandas (H, G, I)
- **Perspectiva:** si la capacidad alcanza para cerrar E y F, mantener H y G y abrir I sin sobreventa; qué se ofrece en paquetes reutilizables.
- **Cadena:** 1) `[L E]` `ReleasedCapacity`, `CapacityObserved`, `CapacityReview`, `FunnelMeasure` y `ServiceContribution` (condicionales); `[D A]` relaciona capacidad, compromisos y margen sin recalcular; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot y aprobación; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; capacidad no medida; coste desconocido ⇒ `unknowns`; cuello de botella sin evidencia.
- **Handoffs/UX/bitácora:** petición a Pedro, Antonio y LAIA; a fundador; opciones explícitas sin decisión atribuida.

## D05-V04 · 11:00–11:50 · Oferta de F sobre alertas de consultas; ficha Google de E
- **Perspectiva:** Alfonso aprueba una oferta para F centrada en alertas de consultas sin ampliar alcance; E acepta actualización de ficha Google con autorización del titular; B recibe solicitud de saldo.
- **Cadena:** 1) `[L E]` `ScopeLimit`, `GoogleProfileChecklist`, `PackageOffer`, `ConsentRecord` y `MatureOpportunity` (condicionales); `[D A]` cruza oferta con alcance y evidencia; lo dudoso ⇒ `pending`; 2) `[C A] llm_generate` `offer-boundary-review@v1` → `OfferBoundaryReview{offerRef, engagementRef, inScope:boolean|"unknown", rationaleRefs[], costRefs[], evidenceRefs[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` revisión y matriz oferta–canal–evidencia; el fundador decide; Alfonso no autoriza.
- **Piezas:** `verificar-base-contacto` (E/A) propuesta; `primer-contacto` (E) no se ejecuta; `vm.audit-web` (E) solo lectura pública.
- **GAP:** `OfferBoundaryReview`; alertas de consultas sin definición; cambio de ficha sin autorización del titular; límites sin versión.
- **Handoffs/UX/bitácora:** a Marcos, Pedro, Juan y Antonio; trazabilidad sin autorización simulada.

## D05-V05 · 12:00–12:50 · Límites de actualización de ficha Google y seguimiento de B
- **Perspectiva:** qué cambio en la ficha de E es puntual (datos, horario, enlace) y qué no; validar alcance del seguimiento ejecutado de B y separar permiso, aceptación y cobro.
- **Cadena:** 1) `[L E]` `ScopeLimit`, `GoogleProfileChecklist`, `AcceptancePlan`, `ConsentRecord` y `UsageRights` (condicionales); `[D A]` verifica consentimiento vigente del titular, titularidad de la ficha, baseline y reversión; secretos solo en store autorizado; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit` enriquecido con `prerequisitesRefs[]`, `stopCriteria[]`, `decisionRef?`; 3) `[P E] save_artifact` límites visibles en expediente y propuesta; Chat explica por qué.
- **Piezas:** `plan-implementacion-piloto` (E/A) accesos delegados; `clientes.case.open` (E) solo con aprobación y recibo; Composio (E condicional).
- **GAP:** `ScopeLimit`; permiso verbal; acceso ≠ aceptación; exclusión ausente.
- **Handoffs/UX/bitácora:** a Pedro, Juan y Marcos; ningún efecto ejecutado; decisión humana enlazada si existe.

## D05-V06 · 13:00–13:50 · Margen real de A y C; saldo de B y anticipo de E
- **Perspectiva:** revisar margen real de A y C y distinguir saldo B concedido, anticipo E solicitado y pagos pendientes; condiciones 50/50 con evidencia de Antonio.
- **Cadena:** 1) `[L E]` `ServiceContribution`, `EngagementEconomics`, `CollectionFollowup`, `CommercialTerms` y `AdvanceCondition` (condicionales); `[D A]` valida estados y moneda sin aritmética LLM; la aritmética es de Antonio; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 3) `[P E] save_artifact` condiciones y estado con fuente.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot; `vm.factura` (E) borrador sandbox; `recordar-pago-vencido` (E/A) solo borrador elegible.
- **GAP:** `CommercialTerms`; margen con cobertura insuficiente; pago no acreditado; ni cobro ni aprobación simulada.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Pedro; a fundador para aprobación; `approvalRef` vacío hasta registro en kernel.

## D05-V07 · 15:00–15:50 · Cierres E y F, apertura de I (presupuestos recurrentes)
- **Perspectiva:** preparar cierres E y F, abrir I con presupuestos recurrentes, mantener H y G; E recibe solicitud de anticipo, F revisa propuesta y B paga saldo previsto.
- **Cadena:** 1) `[L E]` `AcceptanceStatus`, `ResourceMatch`, `CommercialSignal`, `CollectionFollowup` y `CostCommitment` (condicionales); `[D A]` enlaza afirmación con hecho; respuesta ≠ venta; recurrente ≠ ingreso garantizado; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` brief para el fundador con opciones y desconocidos.
- **Piezas:** `revisar-pipeline` (E/A) solo narra cifras calculadas; `redes-package.ts` (E) manifiesto; `HighImpactBrief` comparte esquema con LAIA.
- **GAP:** `HighImpactBrief`; recurrencia sin condiciones; ventas atribuidas sin evidencia; coste ausente; decisión ya revocada.
- **Handoffs/UX/bitácora:** a fundador, Marcos, Ana y Carla; brief honesto con decisiones pendientes; sin simular respuestas ni aceptación.

## D05-V08 · 16:00–16:50 · Cierre: A, B y C entregados y cobrados en escenario; D en aceptación
- **Perspectiva:** consolidar hechos verificables; el escenario cierra con A, B y C entregados y cobrados, D en aceptación y cartera creciendo por captación y producción simultáneas, no con toda la cartera cerrada.
- **Cadena:** 1) `[L E]` `save_artifact`, `AcceptanceStatus`, `CollectionFollowup`, `AdvanceCondition` y recibos del día; `[D A]` agregador determinista por referencia y revisión, sin doble conteo; separa aceptado, cobrado, facturado, previsto y propuesto; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` resumen; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` verifica que objetivos y escenarios A–I no aparecen como resultados.
- **Piezas:** `revisar-pipeline` (E/A) narrativa de cifras calculadas; Kernel/aprobaciones (E) para decisiones reales; `plan-implementacion-piloto` (E) plan no es entrega.
- **GAP:** `DailyDirectionSummary`, `LogCut`; cobro sin movimiento acreditado; entrega sin aceptación; hecho sin fuente; corte vacío; evaluación D05 y revisión humana antes de D06.
- **Handoffs/UX/bitácora:** a fundador y LAIA; resumen reproducible; estado de cierre listo para revisión humana.

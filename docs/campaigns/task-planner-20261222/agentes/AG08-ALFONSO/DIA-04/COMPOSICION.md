# Alfonso — descomposición técnica granular de perspectivas D04

Ventana D04 (08:00–16:50), ocho perspectivas de dirección `D04-V01…V08`; no son sprints propios. Fuente [dirección D04](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-04.md) (cobros, entregas y nueva demanda; escenario ficticio) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso prepara opciones para el fundador; no autoriza ni registra capacidades. `NOT_RUN` runtime, aprobaciones y proveedores. A–H son hipótesis narrativas, no clientes reales.

## D04-V01 · 08:00–08:50 · Apertura: anticipo de C, entrega de A y seguimiento de B
- **Perspectiva:** con C abonando anticipo, A aceptando citas y B iniciando seguimiento, fijar prioridades y límites sin confundir entregas previstas con trabajos terminados.
- **Cadena:** 1) `[L E]` `save_artifact`, `AdvanceCondition`/`EngagementEligibility` y `DeliveryMap` (condicionales); `[D A]` separa aceptación, anticipo acreditado, autorización y entrega; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` cabecera de dirección; `[A none]` ninguna aprobación simulada.
- **Piezas:** Kernel/aprobaciones nativas (E) para registrar decisión real; `verificar-base-contacto` (E/A) no aplica a accesos técnicos.
- **GAP:** `DirectionBrief`; anticipo no acreditado; entrega prevista tomada como hecha; escenario como hecho.
- **Handoffs/UX/bitácora:** a fundador, Pedro y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D04-V02 · 09:00–09:50 · Criterios de recepción y pruebas de C
- **Perspectiva:** qué evidencia demuestra que la reparación de C está lista para revisión; separar prueba, aceptación y cobro.
- **Cadena:** 1) `[L E]` `DeliverableReadiness`, `TestReceipt`, `FixEvidence` y `AcceptancePlan` (condicionales); `[D A]` exige recibo, baseline y criterios observables; prueba parcial queda pendiente; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` revisión con huecos; demo o prueba no es aceptación.
- **Piezas:** `plan-implementacion-piloto` (E/A) criterios y reversión; Kernel/aprobaciones (E) para decisiones de alcance.
- **GAP:** `OfferReview`, `ScopeLimit`; recibo incierto; baseline ausente; alcance ilimitado.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Juan; revisión trazable sin declarar entrega terminada.

## D04-V03 · 10:00–10:50 · Capacidad liberada por A y nuevas demandas
- **Perspectiva:** si la capacidad liberada por A alcanza para D, E, F, G y H, y qué prioridades caben sin comprometer calidad.
- **Cadena:** 1) `[L E]` `ReleasedCapacity`, `ProductionMap`, `EffortEstimate` y `CashForecast` (condicionales); `[D A]` relaciona capacidad, compromisos y costes sin recalcular; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo referencia; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; capacidad no medida; coste desconocido ⇒ `unknowns`; cuello de botella sin evidencia.
- **Handoffs/UX/bitácora:** petición a Pedro, Antonio y LAIA; a fundador; opciones explícitas sin decisión atribuida.

## D04-V04 · 11:00–11:50 · ¿El caso B requiere cambios? Límites acordados y nuevas respuestas
- **Perspectiva:** Alfonso decide si el caso B requiere cambios; se mantienen los límites acordados. D acepta reserva por enlace y recibe solicitud de anticipo; E/F siguen.
- **Cadena:** 1) `[L E]` `ScopeLimit`, `ScopeRequirements`, `DeliveryMap` y `CommercialSignal` (condicionales); `[D A]` cruza cambio solicitado con alcance acordado y evidencia; lo dudoso ⇒ `pending`; 2) `[C A] llm_generate` `scope-change-review@v1` → `ScopeChangeReview{engagementRef, changeRef?, inScope:boolean|"unknown", rationaleRefs[], costImpactRefs[], evidenceRefs[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` revisión y matriz oferta–canal–evidencia; Alfonso propone, el fundador decide.
- **Piezas:** `verificar-base-contacto` (E/A) propuesta no autoridad; `primer-contacto` (E) no se ejecuta; `sales.quote.calculate` (A) solo con snapshot.
- **GAP:** `ScopeChangeReview`; cambio fuera de alcance sin aprobación; coste ausente; límites acordados sin versión.
- **Handoffs/UX/bitácora:** a Marcos, Pedro, Antonio y Juan; revisión trazable sin autorización simulada.

## D04-V05 · 12:00–12:50 · Límites de entrega, correcciones y aceptación
- **Perspectiva:** qué entra en la entrega de A y C, qué correcciones son alcance y cuáles cambio; separar aceptación de acceso y cobro.
- **Cadena:** 1) `[L E]` `ScopeLimit`, `AcceptancePlan`, `AccessRequirements` y `DocumentChecklist` (condicionales); `[D A]` comprueba permiso, baseline, reversión y datos faltantes; secretos solo en store autorizado; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit` enriquecido con `prerequisitesRefs[]`, `stopCriteria[]`, `decisionRef?`; 3) `[P E] save_artifact` límites visibles en expediente y propuesta; Chat explica por qué.
- **Piezas:** `plan-implementacion-piloto` (E/A) accesos delegados; `clientes.case.open` (E) solo con aprobación y recibo.
- **GAP:** `ScopeLimit`; corrección fuera de alcance; acceso ≠ aceptación; exclusión ausente.
- **Handoffs/UX/bitácora:** a Pedro, Juan y Marcos; ningún efecto ejecutado; decisión humana enlazada si existe.

## D04-V06 · 13:00–13:50 · Saldo de A, anticipo de C y pagos pendientes
- **Perspectiva:** distinguir saldo A cobrado, anticipo C y pagos pendientes; revisar condiciones 50/50 con evidencia de Antonio.
- **Cadena:** 1) `[L E]` `LedgerReconciliation`, `BalanceFollowup`, `CommercialTerms` y `AdvanceCondition` (condicionales); `[D A]` valida estados y moneda sin aritmética LLM; la aritmética es de Antonio; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 3) `[P E] save_artifact` condiciones y estado con fuente.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot; `vm.factura` (E) borrador sandbox; `recordar-pago-vencido` (E/A) solo borrador elegible.
- **GAP:** `CommercialTerms`; pago no acreditado; discrepancia; ni cobro ni aprobación simulada.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Pedro; a fundador para aprobación; `approvalRef` vacío hasta registro en kernel.

## D04-V07 · 15:00–15:50 · Revisión de C, resumen de B y apertura de H
- **Perspectiva:** C revisa su entrega; B recibe resumen de respuestas sin atribuir ventas inexistentes; Marcos abre H (necesidad de landing) y mantiene seguimiento de E/F.
- **Cadena:** 1) `[L E]` `AcceptanceStatus`, `ResourceMatch`, `CommercialSignal` y `DeliveryProofs` (condicionales); `[D A]` enlaza afirmación con hecho; respuesta ≠ venta; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` brief para el fundador con opciones y desconocidos.
- **Piezas:** `revisar-pipeline` (E/A) solo narra cifras calculadas; `redes-package.ts` (E) manifiesto de materiales; `HighImpactBrief` comparte esquema con LAIA.
- **GAP:** `HighImpactBrief`; promesa fuera de alcance; ventas atribuidas sin evidencia; coste ausente; decisión ya revocada.
- **Handoffs/UX/bitácora:** a fundador, Marcos, Ana y Carla; brief honesto con decisiones pendientes; sin simular respuestas ni aceptación.

## D04-V08 · 16:00–16:50 · Cierre: primeras entregas y nueva demanda
- **Perspectiva:** consolidar hechos verificables; el escenario cierra con primeras entregas cerrándose, saldo A cobrado, anticipo C y actividad comercial activa, no con toda la cartera terminada.
- **Cadena:** 1) `[L E]` `save_artifact`, `AcceptanceStatus`, `BalanceFollowup`, `AdvanceCondition` y recibos del día; `[D A]` agregador determinista por referencia y revisión, sin doble conteo; separa aceptado, cobrado, facturado, previsto y propuesto; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` resumen; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` verifica que objetivos y escenarios A–H no aparecen como resultados.
- **Piezas:** `revisar-pipeline` (E/A) narrativa de cifras calculadas; Kernel/aprobaciones (E) para decisiones reales; `plan-implementacion-piloto` (E) plan no es entrega.
- **GAP:** `DailyDirectionSummary`, `LogCut`; cobro sin movimiento acreditado; entrega sin aceptación; hecho sin fuente; corte vacío; evaluación D04 y revisión humana antes de D05.
- **Handoffs/UX/bitácora:** a fundador y LAIA; resumen reproducible; estado de cierre listo para revisión humana.

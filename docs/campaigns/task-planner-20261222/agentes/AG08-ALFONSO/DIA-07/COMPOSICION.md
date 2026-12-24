# Alfonso — descomposición técnica granular de perspectivas D07

Ventana D07 (08:00–16:50), ocho perspectivas de dirección `D07-V01…V08`; no son sprints propios. Fuente [dirección D07](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-07.md) (balance sin detener ventas; escenario ficticio) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso prepara opciones para el fundador; no autoriza ni registra capacidades. `NOT_RUN` runtime, aprobaciones y proveedores. A–M son hipótesis narrativas, no clientes reales.

## D07-V01 · 08:00–08:50 · Apertura: balance semanal sin detener ventas
- **Perspectiva:** con F abonando anticipo y E pagando saldo en el escenario, fijar foco semanal: revisar cobros y costes de los cinco trabajos terminados y aprender de la semana sin detener ventas, producción ni atención a clientes.
- **Cadena:** 1) `[L E]` `save_artifact`, `AdvanceCondition`, `LedgerReconciliation`, `AcceptanceStatus` y `CommercialSignal` (condicionales); `[D A]` separa pago previsto/acreditado, aceptación, entrega y exploración; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` cabecera de dirección; `[A none]` ninguna aprobación simulada.
- **Piezas:** Kernel/aprobaciones nativas (E) para registrar decisión real; `verificar-base-contacto` (E/A) no aplica a accesos.
- **GAP:** `DirectionBrief`; anticipo no acreditado; saldo sin recibo; cinco trabajos terminados sin evidencia.
- **Handoffs/UX/bitácora:** a fundador, Pedro y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D07-V02 · 09:00–09:50 · Qué es una oportunidad cualificada y qué evidencia cuenta
- **Perspectiva:** Ana y Carla estudian qué mensajes generan oportunidades cualificadas, no solo impresiones; la revisión semanal debe apoyarse en registros y recibos, no en la narrativa prevista.
- **Cadena:** 1) `[L E]` `MessageFunnel`, `AttributionReview`, `FactLabel`, `WeekTimeline` y `AccreditedTimeline` (condicionales); `[D A]` exige definición de "cualificada" con evidencia (consulta con necesidad, encaje, presupuesto declarado) y denominador; retira hechos sin recibo; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` revisión con huecos; impresión o clic no es oportunidad.
- **Piezas:** `revisar-pipeline` (E/A) solo narrativa sobre cálculos; Kernel/aprobaciones (E) para decisiones de alcance.
- **GAP:** `OfferReview`, `ScopeLimit`; definición no acordada; atribución desconocida; historia prevista tomada como hecho.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Carla; revisión trazable sin declarar tarea terminada.

## D07-V03 · 10:00–10:50 · Capacidad para F activo, nueva tanda K/L/M y atención actual
- **Perspectiva:** sostener F activo, la nueva tanda K, L, M y la atención a clientes anteriores y a G, H, I, J; proteger tiempo para conversaciones y entregas, no llenar la jornada de informes.
- **Cadena:** 1) `[L E]` `ProductionBalance`, `CapacityObserved`, `ContinuityRisk`, `SecondWavePlan` y `ContinuityRisk`/`IncidentMap` (condicionales); `[D A]` cruza compromisos activos, capacidad medida y exploraciones; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot y aprobación; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; capacidad no medida; cuello de botella sin evidencia; tiempo de conversación sin reservar.
- **Handoffs/UX/bitácora:** petición a Pedro, Antonio y LAIA; a fundador; opciones explícitas sin decisión atribuida.

## D07-V04 · 11:00–11:50 · Reforzar ofertas con tracción; nueva tanda K, L y M
- **Perspectiva:** Alfonso decide reforzar las ofertas de contacto, citas y presupuestos que han mostrado tracción en la historia; Marcos prepara K, L, M; Pedro produce demos adaptables mientras atiende F; H, I y J siguen abiertos.
- **Cadena:** 1) `[L E]` `ProposalPatterns`, `FunnelMeasure`, `OfferKnowledgeCard`, `SecondWavePlan` y `ScopeLimit` (condicionales); `[D A]` identifica tracción con evidencia y límites de ampliación; la decisión de reforzar es del fundador, no se simula; 2) `[C A] llm_generate` `offer-reinforce-review@v1` → `OfferReinforceReview{offerRefs[], traccionEvidenceRefs[], conditions[], limits[], costRefs[], risks[], reversibleSteps[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` revisión y matriz oferta–canal–evidencia; Alfonso prepara opciones; el fundador decide.
- **Piezas:** `verificar-base-contacto` (E/A) propuesta; `primer-contacto` (E) no se ejecuta; `sales.quote.calculate` (A) solo con snapshot.
- **GAP:** `OfferReinforceReview`; tracción con muestra débil; alcance ampliado sin aprobación; comisión no pactada.
- **Handoffs/UX/bitácora:** a Marcos, Pedro, Ana y Carla; revisión trazable sin autorización simulada.

## D07-V05 · 12:00–12:50 · Límites de demos adaptables, citas y presupuestos
- **Perspectiva:** qué es una demo adaptable y qué no; citas y presupuestos sin ampliar alcance; separar prueba, aceptación y cobro; proteger tiempo de conversaciones y entregas.
- **Cadena:** 1) `[L E]` `DemoRevision`, `ScopeLimit`, `DemoAccuracy`, `BookingPaymentFlow` y `AcceptancePlan` (condicionales); `[D A]` verifica alcance, evidencia de demo, permisos y separación de estados; demo no es entrega; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit` enriquecido con `prerequisitesRefs[]`, `stopCriteria[]`, `decisionRef?`; 3) `[P E] save_artifact` límites visibles en expediente y propuesta; Chat explica por qué.
- **Piezas:** `plan-implementacion-piloto` (E/A) criterios; `clientes.case.open` (E) solo con aprobación y recibo; `vm.audit-web` (E) solo lectura.
- **GAP:** `ScopeLimit`; demo prometida como producto; cita sin disponibilidad verificada; cobro sin recibo.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Juan; ningún efecto ejecutado; decisión humana enlazada si existe.

## D07-V06 · 13:00–13:50 · Caja, costes y contribución de la semana
- **Perspectiva:** revisar cobros y costes de los cinco trabajos terminados; distinguir anticipo F acreditado, saldo E, anticipo G solicitado y pagos pendientes; validar contribución, retrabajo, desviaciones y atribución.
- **Cadena:** 1) `[L E]` `CashTimeline`, `ReconciliationDiff`, `CostCoverage`, `WeeklyEconomics`, `TermsVariance`, `AcquisitionWeek` y `AdvanceCondition` (condicionales); `[D A]` valida estados y moneda sin aritmética LLM; la aritmética es de Antonio; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 3) `[P E] save_artifact` condiciones y estado con fuente.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot; `vm.factura` (E) borrador sandbox; `recordar-pago-vencido` (E/A) solo borrador elegible.
- **GAP:** `CommercialTerms`; pago no acreditado; coste sin recibo; desviación sin fuente; ni cobro ni aprobación simulada.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Pedro; a fundador para aprobación; `approvalRef` vacío hasta registro en kernel.

## D07-V07 · 15:00–15:50 · Primera prueba de alertas de F, mejora de contacto móvil de G y continuidad
- **Perspectiva:** F recibe una primera prueba de alertas y G acepta una mejora de contacto móvil; Antonio prepara solicitud de anticipo G; Juan deja la continuidad de todos los expedientes; Ana y Carla orientan materiales a necesidades observadas.
- **Cadena:** 1) `[L E]` `DemoRevision`, `DeliveryProofs`, `AcceptanceStatus`, `InterventionPermission`, `CollectionFollowup` y `NeedsMap` (condicionales); `[D A]` enlaza afirmación con hecho; primera prueba ≠ entrega terminada; aceptación de mejora ≠ cobro; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` brief para el fundador con opciones y desconocidos.
- **Piezas:** `revisar-pipeline` (E/A) solo narra cifras calculadas; `redes-package.ts` (E) manifiesto; `HighImpactBrief` comparte esquema con LAIA.
- **GAP:** `HighImpactBrief`; prueba tomada como entrega; anticipo G no solicitado aún; materiales sin necesidad observada.
- **Handoffs/UX/bitácora:** a fundador, Marcos, Pedro y Juan; brief honesto con decisiones pendientes; sin simular respuestas ni aceptación.

## D07-V08 · 16:00–16:50 · Cierre: preparar la segunda semana sin detener la operación
- **Perspectiva:** consolidar hechos verificables; el escenario cierra con F activo, G aceptado, H, I, J, K, L y M abiertos y atención a clientes anteriores, no con toda la cartera cerrada.
- **Cadena:** 1) `[L E]` `save_artifact`, `AcceptanceStatus`, `CollectionFollowup`, `AdvanceCondition`, `InterventionPermission` y recibos del día; `[D A]` agregador determinista por referencia y revisión, sin doble conteo; separa aceptado, cobrado, facturado, previsto, propuesto y exploratorio; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` resumen; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` verifica que objetivos y escenarios A–M no aparecen como resultados.
- **Piezas:** `revisar-pipeline` (E/A) narrativa de cifras calculadas; Kernel/aprobaciones (E) para decisiones reales; `plan-implementacion-piloto` (E) plan no es entrega.
- **GAP:** `DailyDirectionSummary`, `LogCut`; cobro sin movimiento acreditado; prueba sin verificación; hecho sin fuente; corte vacío; evaluación D07 y revisión humana antes de D08.
- **Handoffs/UX/bitácora:** a fundador y LAIA; resumen reproducible; estado de cierre listo para revisión humana.

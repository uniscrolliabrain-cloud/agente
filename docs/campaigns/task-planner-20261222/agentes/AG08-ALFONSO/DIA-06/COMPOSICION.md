# Alfonso — descomposición técnica granular de perspectivas D06

Ventana D06 (08:00–16:50), ocho perspectivas de dirección `D06-V01…V08`; no son sprints propios. Fuente [dirección D06](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-06.md) (continuidad y nuevas ofertas; escenario ficticio) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso prepara opciones para el fundador; no autoriza ni registra capacidades. `NOT_RUN` runtime, aprobaciones y proveedores. A–J son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio, proveedor local de servicios digitales.

## D06-V01 · 08:00–08:50 · Apertura: E paga anticipo, D saldo y ficha de E en revisión
- **Perspectiva:** con E abonando anticipo, D aceptando y pagando saldo y F aceptando su oferta, fijar foco: continuidad de clientes existentes y nuevas ofertas sin desplazar producción; ficha de E preparada para revisión del titular.
- **Cadena:** 1) `[L E]` `save_artifact`, `AdvanceCondition`, `LedgerReconciliation`, `AcceptanceStatus` y `GoogleProfileChecklist` (condicionales); `[D A]` separa pago previsto/acreditado, aceptación, propuesta y cambio pendiente de permiso; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` cabecera de dirección; `[A none]` ninguna aprobación simulada.
- **Piezas:** Kernel/aprobaciones nativas (E) para registrar decisión real; `verificar-base-contacto` (E/A) no aplica a accesos.
- **GAP:** `DirectionBrief`; anticipo no acreditado; saldo sin recibo; escenario tomado como hecho.
- **Handoffs/UX/bitácora:** a fundador, Pedro y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D06-V02 · 09:00–09:50 · Límites de la oferta de F y del cambio de ficha de E
- **Perspectiva:** F acepta una oferta centrada en alertas de consultas; la ficha de E solo cambia en lo aprobado por el titular; separar propuesta aceptada, permiso y publicación.
- **Cadena:** 1) `[L E]` `OfferReview`, `ScopeLimit`, `GoogleProfileChecklist`, `ConsentRecord` y `AcceptanceRecord` (condicionales); `[D A]` exige alcance explícito, recibo y consentimiento vigente; propuesta sin evidencia queda `pending`; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` revisión con huecos; aceptación comercial no autoriza cambios en sistemas del cliente.
- **Piezas:** `plan-implementacion-piloto` (E/A) criterios y reversión; Kernel/aprobaciones (E) para decisiones de alcance.
- **GAP:** `OfferReview`, `ScopeLimit`; aprobación de titular confundida con aceptación; cambio de ficha sin baseline; alcance ilimitado.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Juan; revisión trazable sin declarar tarea terminada.

## D06-V03 · 10:00–10:50 · Capacidad y economía para continuar y explorar
- **Perspectiva:** sostener producción actual (E, F, seguimiento de clientes) y a la vez explorar distribución y acuerdos; qué inversión de tiempo y coste recurrente cabe.
- **Cadena:** 1) `[L E]` `CapacityObserved`, `ContinuityRisk`, `CollaborationEconomics`, `MaintenanceEconomics` y `LiquidityScenario` (condicionales); `[D A]` relaciona capacidad, compromisos y costes sin recalcular; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot y aprobación; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; capacidad no medida; coste recurrente sin fuente; cuello de botella sin evidencia.
- **Handoffs/UX/bitácora:** petición a Pedro, Antonio y LAIA; a fundador; opciones explícitas sin decisión atribuida.

## D06-V04 · 11:00–11:50 · Propuesta de colaboración con el interlocutor J; condiciones de G, H e I
- **Perspectiva:** Alfonso revisa una propuesta de colaboración con J, proveedor local de servicios digitales (ficticio), sin compromiso; Marcos negocia G y H y pide información de I; Pedro demuestra alertas a F y contacto móvil a G.
- **Cadena:** 1) `[L E]` `CollaborationDossier`, `CollaborationEconomics`, `PartnerFeasibility`, `AgreementOptions` y `ValueExchangeModel` (condicionales); `[D A]` cruza condiciones, responsabilidades, datos y conflictos; lo dudoso ⇒ `pending`; 2) `[C A] llm_generate` `partnership-review@v1` → `PartnershipReview{partnerRef, proposalRef, termsRefs[], openQuestions[], risks[], evidenceRefs[], reversibleSteps[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` revisión y matriz oferta–canal–evidencia; Alfonso prepara opciones; el fundador decide.
- **Piezas:** `verificar-base-contacto` (E/A) propuesta; `primer-contacto` (E) no se ejecuta; `plan-implementacion-piloto` (E) contexto.
- **GAP:** `PartnershipReview`; J sin contrato ni acceso; comisión no pactada; intercambio de datos sin base.
- **Handoffs/UX/bitácora:** a Marcos, Pedro, Juan y Antonio; exploración etiquetada sin acuerdo ni autorización simulada.

## D06-V05 · 12:00–12:50 · Límites de ficha de E, atención fuera de horario y relación ≠ venta
- **Perspectiva:** validar que el cambio de ficha de E es puntual y con permiso del titular; que la atención fuera de horario no promete disponibilidad; y que las relaciones comunitarias no se presentan como ventas.
- **Cadena:** 1) `[L E]` `ScopeLimit`, `InterventionPermission`, `AfterHoursDemo`, `RelationHandoff` y `UsageRights` (condicionales); `[D A]` comprueba consentimiento vigente, titularidad, horario/festivos y evidencia de interés; en festivos o fuera de disponibilidad se prepara comunicación para el siguiente momento permitido; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit` enriquecido con `prerequisitesRefs[]`, `stopCriteria[]`, `decisionRef?`; 3) `[P E] save_artifact` límites visibles en expediente y propuesta; Chat explica por qué.
- **Piezas:** `plan-implementacion-piloto` (E/A) accesos delegados; `clientes.case.open` (E) solo con aprobación y recibo; `vm.whatsapp-reply-prepare` (E) borrador.
- **GAP:** `ScopeLimit`; permiso verbal; disponibilidad 24/7 supuesta; interés convertido en oportunidad sin evidencia.
- **Handoffs/UX/bitácora:** a Pedro, Juan y Marcos; ningún efecto ejecutado; decisión humana enlazada si existe.

## D06-V06 · 13:00–13:50 · Anticipos, saldos, costes recurrentes y liquidez
- **Perspectiva:** distinguir anticipo E acreditado, saldo D, solicitud de anticipo F, saldo E tras aceptación y costes recurrentes; validar liquidez por escenario.
- **Cadena:** 1) `[L E]` `LiquidityScenario`, `CollectionFollowup`, `CommercialTerms`, `MaintenanceEconomics`, `CollaborationEconomics` y `AdvanceCondition` (condicionales); `[D A]` valida estados y moneda sin aritmética LLM; la aritmética es de Antonio; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 3) `[P E] save_artifact` condiciones y estado con fuente.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot; `vm.factura` (E) borrador sandbox; `recordar-pago-vencido` (E/A) solo borrador elegible.
- **GAP:** `CommercialTerms`; pago no acreditado; recurrencia no modelada como ingreso; liquidez proyectada tomada como real.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Pedro; a fundador para aprobación; `approvalRef` vacío hasta registro en kernel.

## D06-V07 · 15:00–15:50 · Publicación autorizada de ficha de E, entrega E y demos de F/G
- **Perspectiva:** E aprueba cambios de ficha y Pedro verifica publicación autorizada; F recibe solicitud de anticipo; Juan prepara entrega E; Ana y Carla dejan materiales listos; Marcos conserva cartera y próximos pasos de J.
- **Cadena:** 1) `[L E]` `InterventionPermission`, `DeliveryProofs`, `AcceptanceStatus`, `ReviewOptions`, `SessionProposal` y `MatureOpportunity` (condicionales); `[D A]` enlaza afirmación con hecho; demo ≠ producto; permiso de titular ≠ publicación hecha; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` brief para el fundador con opciones y desconocidos.
- **Piezas:** `revisar-pipeline` (E/A) solo narra cifras calculadas; `redes-package.ts` (E) manifiesto; `HighImpactBrief` comparte esquema con LAIA.
- **GAP:** `HighImpactBrief`; publicación verificada solo con evidencia; demo de alertas/contacto tomada como entrega; anticipo F no acreditado.
- **Handoffs/UX/bitácora:** a fundador, Marcos, Ana y Carla; brief honesto con decisiones pendientes; sin simular respuestas ni aprobaciones.

## D06-V08 · 16:00–16:50 · Cierre: continuidad y nuevas ofertas
- **Perspectiva:** consolidar hechos verificables; el escenario cierra con clientes existentes atendidos, nuevas ofertas en curso (E, F) y cartera abierta con J en exploración, no con cartera cerrada ni acuerdo firmado.
- **Cadena:** 1) `[L E]` `save_artifact`, `AcceptanceStatus`, `CollectionFollowup`, `AdvanceCondition`, `InterventionPermission` y recibos del día; `[D A]` agregador determinista por referencia y revisión, sin doble conteo; separa aceptado, cobrado, facturado, previsto, propuesto y exploratorio; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` resumen; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` verifica que objetivos y escenarios A–J no aparecen como resultados.
- **Piezas:** `revisar-pipeline` (E/A) narrativa de cifras calculadas; Kernel/aprobaciones (E) para decisiones reales; `plan-implementacion-piloto` (E) plan no es entrega.
- **GAP:** `DailyDirectionSummary`, `LogCut`; cobro sin movimiento acreditado; publicación sin verificación; acuerdo sin contrato; hecho sin fuente; corte vacío; evaluación D06 y revisión humana antes de D07.
- **Handoffs/UX/bitácora:** a fundador y LAIA; resumen reproducible; estado de cierre listo para revisión humana.

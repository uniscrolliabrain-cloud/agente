# Alfonso — descomposición técnica granular de perspectivas D10

Ventana D10 (08:00–16:50), ocho perspectivas de dirección `D10-V01…V08`; no son sprints propios. Fuente [dirección D10](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-10.md) (ampliación por resultados; escenario ficticio) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso prepara opciones para el fundador; no autoriza ni registra capacidades. `NOT_RUN` runtime, aprobaciones y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; A2 es una propuesta de ampliación ficticia.

## D10-V01 · 08:00–08:50 · Apertura: ampliación por resultados, no por insistencia
- **Perspectiva:** con I y K abonando anticipos previstos, fijar foco: Pedro inicia el segmento autorizado de I y las reservas de K mientras termina H; Marcos explora con A una mejora complementaria (reserva por enlace) y A pide propuesta A2; C recibe seguimiento de su formulario; Antonio calcula A2; Juan conserva la separación entre trabajos.
- **Cadena:** 1) `[L E]` `save_artifact`, `AdvanceCondition`, `EngagementEligibility`, `AcceptanceStatus` y `CollectionState` (condicionales); `[D A]` separa pago previsto/acreditado, aceptación, propuesta y ampliación; solo se propone ampliación con resultado entregado y solicitud real; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` cabecera de dirección; `[A none]` ninguna aprobación simulada.
- **Piezas:** Kernel/aprobaciones nativas (E) para registrar decisión real; `verificar-base-contacto` (E/A) no aplica a accesos.
- **GAP:** `DirectionBrief`; anticipo no acreditado; ampliación sin resultado; escenario tomado como hecho.
- **Handoffs/UX/bitácora:** a fundador, Pedro y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D10-V02 · 09:00–09:50 · Separar ampliación A2 del contrato original y base de referencias
- **Perspectiva:** A2 es un encargo nuevo con su propio alcance, precio y anticipo, no una ampliación tácita del contrato original; el feedback debe ser real y voluntario; las referencias identificables requieren permiso específico.
- **Cadena:** 1) `[L E]` `EngagementSeparation`, `IndependentDossier`, `SatisfactionRequest`, `ReferenceConsent` y `ScopeLimit` (condicionales); `[D A]` exige `engagementRef` nuevo, `parentEngagementRef`, ausencia de solape y permiso específico por cliente y tipo; feedback sin respuesta no existe; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` revisión con huecos; referencias sin permiso quedan bloqueadas.
- **Piezas:** `plan-implementacion-piloto` (E/A) criterios; Kernel/aprobaciones (E) para decisiones de alcance.
- **GAP:** `OfferReview`, `ScopeLimit`; solape de alcance; permiso genérico; feedback supuesto.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Juan; revisión trazable sin declarar tarea terminada.

## D10-V03 · 10:00–10:50 · Capacidad para I, K, terminación H, A2 y captación nueva
- **Perspectiva:** qué cabe sin bajar calidad ni dejar clientes anteriores; qué patrones conviene hacer permanentes y a qué coste.
- **Cadena:** 1) `[L E]` `ProductionStatus`, `TechnicalExperience`, `MarginalReuse`, `PermanentCapability`, `ProductionCapacity` y `ContinuityRisk` (condicionales); `[D A]` cruza compromisos, capacidad medida y reutilización; patrón con un solo uso no es permanente; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot y aprobación; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; capacidad no medida; coste de implementación estimado; cuello de botella sin evidencia.
- **Handoffs/UX/bitácora:** petición a Pedro, Antonio y LAIA; a fundador; opciones explícitas sin decisión atribuida.

## D10-V04 · 11:00–11:50 · Propuesta de L aprobada, conversación con J y solicitud de saldo de H
- **Perspectiva:** H acepta la landing y recibe solicitud de saldo; I revisa mensajes y exclusiones; K prueba horarios; Alfonso aprueba una propuesta de L y decide continuar la conversación con J (ficticio), sin acuerdo; Ana y Carla preparan casos demostrativos y piden permiso para referencias identificables.
- **Cadena:** 1) `[L E]` `ModularOffer`/`OfferDraft`, `AcceptanceRecord`, `ReviewOptions`, `PartnershipReview` y `ReferencePermissionRequest` (condicionales); `[D A]` cruza propuesta L con alcance y capacidad; aprobación de L y continuar con J son decisiones humanas; aceptación H no es saldo cobrado; J sigue exploratorio; 2) `[C A] llm_generate` `proposal-review@v1` → `ProposalReview{proposalRef, engagementRef, termsRefs[], capacityRefs[], conditions[], openQuestions[], evidenceRefs[], reversibleSteps[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` revisión y matriz oferta–evidencia; Alfonso prepara opciones; el fundador decide.
- **Piezas:** `verificar-base-contacto` (E/A) propuesta; `primer-contacto` (E) no se ejecuta; `plan-implementacion-piloto` (E) alcance.
- **GAP:** `ProposalReview`; aprobación sin registro; J tomado como acuerdo; permiso de referencias aún no concedido.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Ana; revisión etiquetada sin acuerdo ni autorización simulada.

## D10-V05 · 12:00–12:50 · Límites de A2, mensajes y exclusiones de I, horarios K y casos demostrativos
- **Perspectiva:** A2 con alcance independiente (reserva por enlace como nuevo encargo); I solo con mensajes y exclusiones aprobados; K prueba horarios dentro de lo autorizado; casos demostrativos sin datos privados; referencias identificables solo con permiso escrito.
- **Cadena:** 1) `[L E]` `ScopeLimit`, `AdditionalOffer`, `MessageApprove`/`ReviewOptions`, `BookingTemplate`, `GeneralizedDemo`, `AuthorizedMaterial` y `ReferenceConsent` (condicionales); `[D A]` verifica alcance, mensajes aprobados, horarios autorizados, datos sintéticos y permiso por activo; sin permiso ⇒ bloqueado; separa aceptación, publicación y cobro; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit` enriquecido con `prerequisitesRefs[]`, `stopCriteria[]`, `decisionRef?`; 3) `[P E] save_artifact` límites visibles en expediente y propuesta; Chat explica por qué.
- **Piezas:** `plan-implementacion-piloto` (E/A) criterios; `clientes.case.open` (E) solo con aprobación y recibo; `vm.audit-web` (E) solo lectura.
- **GAP:** `ScopeLimit`; mensaje de I no aprobado; horario fuera de alcance; caso con dato real.
- **Handoffs/UX/bitácora:** a Pedro, Ana, Carla y Juan; ningún efecto ejecutado; decisión humana enlazada si existe.

## D10-V06 · 13:00–13:50 · Condiciones de A2, anticipo solicitado y economía de continuidad
- **Perspectiva:** A2 con condiciones y anticipo propios separados del contrato original; H con solicitud de saldo; evaluar coste marginal de reutilización y mantenimiento opcional sin contarlo como ingreso garantizado.
- **Cadena:** 1) `[L E]` `TermsDocuments`, `EngagementSeparation`, `MaintenanceContinuity`, `MarginalReuse`, `IncrementalContribution` y `AdvanceCondition` (condicionales); `[D A]` valida estados y moneda sin aritmética LLM; la aritmética es de Antonio; precio hipotético marcado; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 3) `[P E] save_artifact` condiciones y estado con fuente.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot; `vm.factura` (E) borrador sandbox; `recordar-pago-vencido` (E/A) solo borrador elegible.
- **GAP:** `CommercialTerms`; partida duplicada; ahorro no medido; impuestos pendientes de asesor; aprobación no registrada.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Juan; a fundador para aprobación; `approvalRef` vacío hasta registro en kernel.

## D10-V07 · 15:00–15:50 · Saldo de H pagado, A2 aceptada, L en revisión y diagnósticos M/N
- **Perspectiva:** H paga saldo; A acepta A2 y recibe solicitud de anticipo; L revisa su propuesta; M y N reciben diagnóstico; Pedro deja K próximo a aceptación e I en seguimiento autorizado.
- **Cadena:** 1) `[L E]` `CollectionState`, `AcceptanceState`, `DeliveryProofs`, `ProposalReview`, `SegmentAudit`/`DiagnosticDelivery` y `ProductionStatus` (condicionales); `[D A]` enlaza afirmación con hecho; diagnóstico no es hecho extrapolado; aceptación A2 no es anticipo; saldo H pagado solo con movimiento; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` brief para el fundador con opciones y desconocidos.
- **Piezas:** `revisar-pipeline` (E/A) solo narra cifras calculadas; `redes-package.ts` (E) manifiesto; `HighImpactBrief` comparte esquema con LAIA.
- **GAP:** `HighImpactBrief`; pago sin movimiento; aceptación A2 sin evidencia; diagnóstico tomado como resultado.
- **Handoffs/UX/bitácora:** a fundador, Marcos, Pedro y Antonio; brief honesto con decisiones pendientes; sin simular respuestas ni aceptación.

## D10-V08 · 16:00–16:50 · Cierre: ampliación por resultados y cartera equilibrada
- **Perspectiva:** consolidar hechos verificables; el escenario cierra con A2 aceptada y anticipo solicitado, H saldo pagado en el escenario, K próximo a aceptación, I en seguimiento autorizado, L en revisión, M/N con diagnóstico, J en conversación y captación nueva abierta junto a clientes anteriores.
- **Cadena:** 1) `[L E]` `save_artifact`, `AcceptanceState`, `CollectionState`, `AdvanceCondition`, `DeliveryPackage` y recibos del día; `[D A]` agregador determinista por referencia y revisión, sin doble conteo; separa aceptado, cobrado, facturado, previsto, propuesto y exploratorio; cada encargo con su referencia independiente; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` resumen; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` verifica que objetivos y escenarios A–O y A2 no aparecen como resultados.
- **Piezas:** `revisar-pipeline` (E/A) narrativa de cifras calculadas; Kernel/aprobaciones (E) para decisiones reales; `plan-implementacion-piloto` (E) plan no es entrega.
- **GAP:** `DailyDirectionSummary`, `LogCut`; cobro sin movimiento acreditado; ampliación mezclada con contrato original; hecho sin fuente; corte vacío; evaluación D10 y revisión humana antes de D11.
- **Handoffs/UX/bitácora:** a fundador y LAIA; resumen reproducible; estado de cierre listo para revisión humana.

# Alfonso — descomposición técnica granular de perspectivas D11

Ventana D11 (08:00–16:50), ocho perspectivas de dirección `D11-V01…V08`; no son sprints propios. Fuente [dirección D11](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-11.md) (reputación y continuidad; escenario ficticio) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso prepara opciones para el fundador; no autoriza ni registra capacidades. `NOT_RUN` runtime, aprobaciones y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; A2 es una ampliación ficticia.

## D11-V01 · 08:00–08:50 · Apertura: reputación con permiso y continuidad
- **Perspectiva:** con A2 abonando anticipo, K aceptando y pagando saldo, y Pedro iniciando A2 y revisando respuestas de I, fijar foco: Marcos negocia L, M y N y solicita comentarios de clientes entregados sin presionar ni inventar testimonios; Juan prepara guías y registra permisos de publicación; Antonio concilia cobros y costes.
- **Cadena:** 1) `[L E]` `save_artifact`, `AdvanceCondition`, `CollectionState`, `PracticeCandidate`, `PermissionScope` y `EvidencePack` (condicionales); `[D A]` separa anticipo abonado, saldo pagado y saldo solicitado; separa comentario solicitado de testimonio recibido; solo es material de reputación lo que tiene permiso y evidencia; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` cabecera de dirección; `[A none]` ninguna aprobación simulada.
- **Piezas:** Kernel/aprobaciones nativas (E) para registrar decisión real; `verificar-base-contacto` (E/A) no aplica a cobros.
- **GAP:** `DirectionBrief`; pago previsto como acreditado; testimonio supuesto; permiso de publicación no registrado.
- **Handoffs/UX/bitácora:** a fundador, Marcos y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D11-V02 · 09:00–09:50 · Permisos de publicación y comentarios voluntarios
- **Perspectiva:** sin permiso específico no se publica caso identificable; se usan demostraciones genéricas; los comentarios de clientes son voluntarios y no se presionan ni se inventan; los permisos quedan registrados por Juan.
- **Cadena:** 1) `[L E]` `PermissionScope`, `PublicationChecklist`, `CaseDraft`, `SatisfactionRequest` y `ReferenceConsent` (condicionales); `[D A]` exige permiso vigente por cliente, pieza y canal; permiso genérico o caducado ⇒ pieza bloqueada; comentario sin respuesta registrada no existe; sin incentivo ni insistencia; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` límites de publicación; sin autorizar excepciones.
- **Piezas:** `verificar-base-contacto` (E/A) contraste de permisos; Kernel/aprobaciones (E) para decisiones de uso.
- **GAP:** `OfferReview`, `ScopeLimit`; permiso genérico; comentario inventado; presión sobre cliente.
- **Handoffs/UX/bitácora:** a Marcos, Juan, Ana y Carla; revisión trazable; permiso ausente mostrado como bloqueo.

## D11-V03 · 10:00–10:50 · Capacidad: A2 iniciado, I revisado, L/M/N en negociación y guías
- **Perspectiva:** qué cabe sin bajar calidad ni dejar clientes anteriores; qué carga generan A2, I, K, L, M, N, P, Q y J, las guías de Juan y la conciliación; qué patrones conviene hacer permanentes y a qué coste.
- **Cadena:** 1) `[L E]` `ProductionStatus`, `DeliveryStatus`, `LiquidityState`, `ReworkMeasure`, `ConflictReport` y `PracticeStatus` (condicionales); `[D A]` cruza compromisos, capacidad medida y reutilización; guía con un solo uso no es práctica validada; patrón no medido no es permanente; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot y aprobación; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; capacidad no medida; coste de guías estimado; cuello de botella sin evidencia.
- **Handoffs/UX/bitácora:** petición a Pedro, Antonio, Juan y LAIA; a fundador; opciones explícitas sin decisión atribuida.

## D11-V04 · 11:00–11:50 · Materiales de reputación revisados y piezas autorizadas
- **Perspectiva:** Alfonso revisa los materiales de reputación; Ana y Carla publican solo piezas autorizadas con demostraciones genéricas cuando no hay permiso; L acepta alertas de consultas y recibe solicitud de anticipo; Pedro muestra A2 y prepara la entrega de I; LAIA mantiene atención a incidencias.
- **Cadena:** 1) `[L E]` `CaseDraft`, `EvidencePack`, `PublicationChecklist`, `ContentFamily`, `VariantSet`, `RightsStatus` y `IncidentRecord` (condicionales); `[D A]` cruza cada pieza con permiso, fuente y aprobación; pieza sin permiso vigente sustituida por demostración genérica; alertas de L y solicitud de anticipo son hechos registrados; 2) `[C A] llm_generate` `proposal-review@v1` → `ProposalReview{proposalRef, engagementRef, termsRefs[], capacityRefs[], conditions[], openQuestions[], evidenceRefs[], reversibleSteps[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` revisión y matriz pieza–permiso; Alfonso prepara opciones; el fundador decide.
- **Piezas:** `redes-package.ts` (E) preparación sin publicar; `video_preview` (E) `reviewRequired`; `verificar-base-contacto` (E/A) no aplica a piezas.
- **GAP:** `ProposalReview`; publicación fuera de aprobación; permiso de caso aún no concedido; incidencia sin atención registrada.
- **Handoffs/UX/bitácora:** a Ana, Carla, Pedro y Juan; Documentos con versión; `decisionNeeded` explícito.

## D11-V05 · 12:00–12:50 · Límites: piezas autorizadas, demos genéricas y entrega de I
- **Perspectiva:** los límites que no se cruzan: publicar solo piezas autorizadas, no identificar clientes sin permiso, no prometer resultados, no convertir alertas de consultas de L en ingresos, y entregar I solo con prueba y aceptación.
- **Cadena:** 1) `[L E]` `PublicationChecklist`, `RightsStatus`, `TechnicalClaimsBrief`, `NarrativeSOP`, `DeliveryStatus` y `ScopeLimit` (condicionales); `[D A]` enumera inclusiones, exclusiones, supuestos, prerrequisitos y criterios de parada por pieza y por entrega; alerta de consulta no es venta; guía narrativa no es SOP activo; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` límites; sin validar nada fuera de permiso o evidencia.
- **Piezas:** `verificar-base-contacto` (E/A) contraste; `plan-implementacion-piloto` (E) criterios de parada.
- **GAP:** `ScopeLimit`; alerta tomada como ingreso; promesa en pieza; guía presentada como automatización.
- **Handoffs/UX/bitácora:** a Ana, Carla, Pedro, Juan y LAIA; Documentos con versión; límites visibles en cada pieza.

## D11-V06 · 13:00–13:50 · Condiciones: anticipos, saldos, costes y márgenes
- **Perspectiva:** L recibe solicitud de anticipo; A2 ya abonó anticipo; K aceptó y pagó saldo; Antonio concilia cobros, costes y márgenes con pagos pendientes; ninguna cifra se da por cobrada sin recibo.
- **Cadena:** 1) `[L E]` `CommercialTerms`, `CollectionState`, `PaymentRecord`, `LiquidityState`, `MarginSnapshot` y `ContentEconomics` (condicionales); `[D A]` cuadra por encargo y moneda: solicitud, factura, cobro y pendiente en decimal exacto; margen solo con base de coste observada; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, engagementRef, price, currency, milestones[], advances[], taxes?, validity, conditions[], sourceRefs[], unknowns[]}`; 3) `[P E] save_artifact` condiciones; sin emitir cobro ni prometer pago.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot y aprobación; `conciliacion-mensual` (E/A) patrón; `recordar-pago-vencido` (E) no cobra.
- **GAP:** `CommercialTerms`; solicitud como cobro; margen sin coste; moneda mixta; condición fuera de contrato.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y fundador; Documentos con fecha de corte; cobro confirmado separado de pendiente.

## D11-V07 · 15:00–15:50 · I acepta seguimiento; cartera P, Q, J, L, M y N
- **Perspectiva:** I acepta el trabajo de seguimiento y recibe solicitud de saldo; Marcos abre P y Q y mantiene J (ficticio); M recibe una propuesta de contacto web; Juan consolida procedimientos empresariales aprendidos sin diseñar software; Antonio revisa pagos pendientes y márgenes.
- **Cadena:** 1) `[L E]` `AcceptanceRecord`, `CollectionState`, `OpportunityRecord`, `IntakeItem`, `PracticeStatus`, `CapabilityMap`, `LiquidityState` y `MarginSnapshot` (condicionales); `[D A]` aceptación de I ≠ saldo cobrado; P y Q abiertas son oportunidades, no ingresos; J sigue exploratorio; M con propuesta de contacto web no es acuerdo; guía consolidada no activa software; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, asOf, facts[], openDecisions[], risks[], optionsRefs[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` brief de cartera; sin declarar cierre.
- **Piezas:** `verificar-base-contacto` (E/A) propuesta; `plan-implementacion-piloto` (E) alcance; `primer-contacto` (E) no se ejecuta.
- **GAP:** `HighImpactBrief`; oportunidad contada como venta; guía confundida con software; pago pendiente como cobrado.
- **Handoffs/UX/bitácora:** a fundador, Marcos, Antonio y Juan; Documentos con estado; `decisionNeeded` explícito.

## D11-V08 · 16:00–16:50 · Cierre: reputación con permiso y continuidad equilibrada
- **Perspectiva:** la ventana cierra con permisos registrados, piezas autorizadas o demostraciones genéricas, guías validadas separadas de propuestas, cartera P, Q, J, L, M y N con hechos separados de oportunidades, y cuentas conciliadas para decidir continuidad.
- **Cadena:** 1) `[L E]` `DirectionBrief`, `RightsStatus`, `AllowedAssetsMap`, `PracticeStatus`, `LiquidityState`, `ConflictReport` y `ImprovementOptions` (condicionales); `[D A]` resume hechos frente a pendientes y decisiones abiertas; lo no registrado no se cuenta; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{summaryRef, windowRef, state:\"reputacion_con_permiso\"|\"parcial\", facts[], pending[], humanDecisionsRefs[], optionsRefs[], gaps[], unknowns[]}`; `[P E] save_artifact` resumen; 3) `[P A] LogCut` con `cutRef`, `cursorBefore/After`, `factRefs[]` y `empty`; sin decisión simulada.
- **Piezas:** Kernel/aprobaciones nativas (E); `save_artifact` (E); bitácora LAIA (N/A).
- **GAP:** `DailyDirectionSummary`; LogCut sin cursor; cierre sin decisión humana; pendiente omitido.
- **Handoffs/UX/bitácora:** a fundador y equipo; resumen con hechos y pendientes; `humanDecisionRef` vacío hasta aprobación registrada.

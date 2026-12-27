# Marcos — descomposición técnica granular D13

Ventana D13 (08:00–16:50), ocho sprints originales. Fuente [DIA-13 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-13.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-13.md` y dirección D13 (caja y cartera futura; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias.

## M-13-1 · 08:00–08:50 · Revisar compromisos
- **Objetivo:** agenda real con fechas y siguientes pasos vigentes.
- **Cadena:** 1) `[L E]` PG, `/api/agenda`, `CommitmentStatus`, `PortfolioStatus` y `CollectionState` (condicionales); `[D A]` deduplica por referencia y fecha; separa compromiso confirmado de seguimiento; una cita sin fecha o fuente queda en `unknowns[]`; 2) `[C A] llm_generate` `agenda-check@v1` → `AgendaCheck{checkRef, asOf, items[{ref, kind, dueAt, owner, state, evidenceRefs[]}], overdue[], unknowns[]}`; 3) `[P E] save_artifact` agenda real; sin crear eventos.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `agendar-discovery-call` (E) no se ejecuta.
- **Capacidades:** `/api/agenda` (E), Calendar (E condicional, scope no asumido), PG (E).
- **GAP:** `AgendaCheck`; fecha sin fuente; cita duplicada; compromiso de palabra tomado como registrado.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y LAIA; Agenda con estado; LAIA separa compromiso de seguimiento.

## M-13-2 · 09:00–09:50 · Priorizar cartera futura
- **Objetivo:** cartera priorizada por evidencia y madurez (M, N, O, P, Q, R).
- **Cadena:** 1) `[L E] query_business` (Ventas, Clientes), `PortfolioStatus`, `OpportunityRecord`, `AcceptanceRecord` y `PaymentRecord` (condicionales); `[D A]` clasifica por evidencia y madurez: M con anticipo pagado e iniciado; L con saldo pagado; N en negociación; O y P en propuesta; Q y R en conversación exploratoria; sin contrato anticipado; 2) `[S E/A] revisar-pipeline` (`query_business→llm_generate→save_artifact`) adaptado a madurez; 3) `[C A] llm_generate` `priority-portfolio@v1` → `PriorityPortfolio{portfolioRef, asOf, items[{ref, stage, evidenceRefs[], paymentState, nextStep, priority, unknowns[]}], gaps[]}`; 4) `[P E] save_artifact` cartera priorizada; sin inventar etapa.
- **SOPs nativos:** `revisar-pipeline` (E/A); `recordar-pago-vencido` (E) solo verifica deuda real, no cobra.
- **Capacidades:** `query_business` (E), PG (E), `files.ts` (E).
- **GAP:** `PriorityPortfolio`; negociación contada como contrato; anticipo solicitado como pagado; etapa sin fuente.
- **Handoffs/UX/bitácora:** a Pedro, Antonio, LAIA y Alfonso; Cartera con etapa; LAIA separa negociación de contratado.

## M-13-3 · 10:00–10:50 · Resolver pendientes
- **Objetivo:** acciones pendientes con respuestas preparadas y peticiones de información.
- **Cadena:** 1) `[L E]` Gmail, WhatsApp, `/api/agent/tasks`, `AgendaCheck` y `OpportunityRecord` (condicionales); `[D A]` agrupa hilos y solicitudes por cliente y estado; verifica canal, permiso y oposición; detecta información faltante y la convierte en pregunta concreta; 2) `[C A] llm_generate` `pending-actions@v1` → `PendingActions{actionsRef, asOf, replies[{threadRef, draftRef, channel, permissionRef, status}], requests[{requestRef, target, missingInfo[], evidenceRefs[]}], blocked[], unknowns[]}`; 3) `[A A]` borrador por `prepare_email` (E) solo si hay permiso; envío separado con aprobación y recibo; `[P E] save_artifact` acciones pendientes; sin envío automático.
- **SOPs nativos:** `follow-up-3-dias` (E/A) solo con elegibilidad determinista; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** Gmail (E condicional), WhatsApp (E condicional), `prepare_email` (E), `vm.whatsapp-reply-prepare` (A) sandbox.
- **GAP:** `PendingActions`; respuesta enviada sin aprobación; canal sin permiso; pregunta sin destinatario.
- **Handoffs/UX/bitácora:** a Carla, Pedro y LAIA; Chat/Documentos con estado; LAIA registra borrador separado de envío.

## M-13-4 · 11:00–11:50 · Coordinar entregas futuras
- **Objetivo:** previsión condicionada de entregas futuras consultando capacidad con Pedro.
- **Cadena:** 1) `[L E]` tareas nativas, PG, `CommitmentStatus`, `PriorityPortfolio`, `CapacityConstraint` y `DeliveryStatus` (condicionales); `[D A]` cruza compromisos activos (M iniciado, L en pruebas) con capacidad medida; toda fecha futura queda condicionada a disponibilidad y pago; sin reservar recursos; 2) `[C A] llm_generate` `delivery-forecast@v1` → `DeliveryForecast{forecastRef, asOf, commitments[{ref, state, tentativeWindow, dependsOn[], capacityNote, evidenceRefs[]}], constraints[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro y LAIA; sin comprometer plazo.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) pasos; `revisar-pipeline` (E) no aplica.
- **Capacidades:** tareas nativas (E), PG (E), `files.ts` (E).
- **GAP:** `DeliveryForecast`; fecha sin capacidad; entrega de M antes del arranque; L cerrada sin prueba.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y LAIA; Documentos con estado; LAIA registra previsión condicionada.

## M-13-5 · 12:00–12:50 · Preparar renovaciones
- **Objetivo:** opciones de continuidad contrastando necesidades y condiciones existentes.
- **Cadena:** 1) `[L E] query_business` (Ventas, Clientes), RAG, `DeliveryStatus`, `OfferKnowledgeCard`, `CommercialTerms` y `AdvanceCondition` (condicionales); `[D A]` por encargo existente (L, I, K y anteriores): uso real, necesidades observadas, condiciones vigentes y siguiente tramo; sin condiciones nuevas sin aprobación; 2) `[C A] llm_generate` `renewal-option@v1` → `RenewalOption{optionRef, engagementRef, needRefs[], currentTermsRef, proposedScopeDraft?, dependencies[], evidenceRefs[], approvalRequired:true, unknowns[]}`; 3) `[P E] save_artifact` opciones + `[P A]` handoff a Antonio, Juan y LAIA; sin propuesta enviada.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A) patrón; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `query_business` (E), RAG (E), `sales.quote.calculate` (A) solo con snapshot y aprobación.
- **GAP:** `RenewalOption`; renovación supuesta; condición nueva sin aprobación; uso no medido.
- **Handoffs/UX/bitácora:** a Antonio, Juan y LAIA; Documentos con versión; `approvalRequired` visible.

## M-13-6 · 13:00–13:50 · Coordinar cobros
- **Objetivo:** estado económico revisando vencimientos y discrepancias con Antonio.
- **Cadena:** 1) `[L E]` PG, `CollectionState`, `PaymentRecord`, `AdvanceCondition` y `CashPosition` (condicionales); `[D A]` concilia por encargo en decimal exacto con moneda: M anticipo pagado y saldo aún no solicitado al inicio; L saldo pagado; N solicitud de anticipo no cobrada; señala vencimientos y discrepancias sin resolver; 2) `[C A] llm_generate` `collection-review@v1` → `CollectionReview{reviewRef, asOf, items[{engagementRef, invoicedRef?, amount, currency, state, dueAt, discrepancy?}], discrepancies[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio y LAIA; sin emitir cobro ni mover fondos.
- **SOPs nativos:** `conciliacion-mensual` (E/A) exactitud; `recordar-pago-vencido` (E) solo verifica deuda real, no cobra.
- **Capacidades:** PG (E), `query_business` (E), `sales.quote.calculate` (A) solo referencia.
- **GAP:** `CollectionReview`; solicitud como cobro; moneda sin declarar; discrepancia oculta.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y fundador; Documentos con fecha de corte; LAIA separa cobrado de solicitado.

## M-13-7 · 15:00–15:50 · Transferir conocimiento
- **Objetivo:** fichas candidatas entregando a Juan aprendizajes con fuentes.
- **Cadena:** 1) `[L E]` Files, RAG, `PriorityPortfolio`, `DeliveryForecast`, `RenewalOption` y `CollectionReview` (condicionales); `[D A]` cada aprendizaje requiere fuente o recibo; separa hecho observado de hipótesis; excluye datos personales innecesarios; sin atribuir causa sin evidencia; 2) `[C A] llm_generate` `knowledge-handoff@v1` → `KnowledgeHandoff{handoffRef, period, cards[{cardRef, topic, factRefs[], hypothesis:boolean, confidence, sourceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y LAIA; sin consolidar como memoria canónica.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica; `revisar-pipeline` (E) patrón.
- **Capacidades:** `files.ts` (E), RAG (E), `save_artifact` (E).
- **GAP:** `KnowledgeHandoff`; aprendizaje sin fuente; hipótesis como hecho; dato personal expuesto.
- **Handoffs/UX/bitácora:** a Juan, LAIA y Pedro; Documentos con fuentes; LAIA registra ficha candidata, no memoria vigente.

## M-13-8 · 16:00–16:50 · Preparar próxima quincena
- **Objetivo:** plan de continuidad con cartera abierta y objetivos ambiciosos sin cerrar conversaciones artificialmente.
- **Cadena:** 1) `[L E]` `PriorityPortfolio`, `DeliveryForecast`, `RenewalOption`, `CollectionReview`, `KnowledgeHandoff` y `PortfolioStatus` (condicionales); `[D A]` conserva activas las conversaciones de Q y R; no cierra cartera por terminar la quincena; separa compromisos firmes de objetivos; toda meta sin base queda etiquetada como ambición; 2) `[S E/A] revisar-pipeline` adaptado a plan de continuidad; 3) `[C A] llm_generate` `next-window-plan@v1` → `NextWindowPlan{planRef, windowRef, firmCommitments[], openConversations[{ref, state, nextStep}], targets[{targetRef, label:\\\"ambicion\\\", basis}], decisionNeeded, unknowns[]}`; 4) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA y Alfonso; sin prometer resultados.
- **SOPs nativos:** `revisar-pipeline` (E/A); `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** PG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `NextWindowPlan`; cartera cerrada por calendario; ambición como compromiso; conversación activa perdida.
- **Handoffs/UX/bitácora:** a fundador, LAIA, Pedro y Alfonso; Documentos con estado; `decisionNeeded` explícito.

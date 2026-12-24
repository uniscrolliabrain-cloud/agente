# LAIA — descomposición técnica granular D13

Ventana D13 (08:00–16:50), ocho sprints originales. Fuente [DIA-13 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-13.md), storytelling `agntiapro-tenant@fc55e715.../08-LAIA/DIA-13.md` y dirección D13 (caja y cartera futura; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias. LAIA consulta en solo lectura y no crea dependencia obligatoria.

## L-13-1 · 08:00–08:50 · Revisar cartera futura
- **Objetivo:** previsiones de cartera futura con Marcos y PG.
- **Cadena:** 1) `[L E]` Marcos, PG, `PriorityPortfolio`, `DeliveryForecast`, `CollectionState` y `OpportunityRecord` (condicionales); `[D A]` por elemento: etapa, pago confirmado, siguiente paso y evidencia; M con anticipo pagado e iniciado; L con saldo pagado; N en negociación; O y P en propuesta; Q y R conversaciones activas; negociación no es contrato; 2) `[C A] llm_generate` `future-portfolio-review@v1` → `FuturePortfolioReview{reviewRef, asOf, items[{ref, stage, paymentState, nextStep, evidenceRefs[], unknowns[]}], contradictions[], gaps[]}`; 3) `[P E] save_artifact` previsiones + `[P A]` handoff a Marcos, Alonso y Antonio; sin convertir nada en acuerdo.
- **SOPs nativos:** `revisar-pipeline` (E/A) estado; `recordar-pago-vencido` (E) no cobra.
- **Capacidades:** PG (E), `files.ts` (E), tareas nativas (E).
- **GAP:** `FuturePortfolioReview`; negociación como contrato; exploratorio como previsión firme; estado desactualizado.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Alfonso; Documentos con estado; bitácora cada 10 min con `cutRef` y `factRefs[]` (N/A).

## L-13-2 · 09:00–09:50 · Revisar entregas y capacidad
- **Objetivo:** compromisos de entrega y capacidad revisados con Pedro y tareas.
- **Cadena:** 1) `[L E]` Pedro, tareas nativas, `UpcomingDelivery`, `DemandForecast`, `CapacityConstraint` y `CommitmentStatus` (condicionales); `[D A]` cruza compromisos activos (M iniciado, L en pruebas) con capacidad; reserva capacidad para N y para oportunidades próximas a cierre solo si hay condición cierta; oportunidad no contratada no consume capacidad; 2) `[C A] llm_generate` `commitment-review@v1` → `CommitmentReview{reviewRef, asOf, commitments[{ref, state, capacityNeeded, capacityAssigned?, condition, evidenceRefs[]}], capacityReservedFor[{ref, basis, expireAt?}], constraints[], unknowns[]}`; 3) `[P E] save_artifact` compromisos + `[P A]` handoff a Pedro, Marcos y Antonio; sin reservar recursos por LAIA.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) seguimiento; `revisar-pipeline` (E) no aplica.
- **Capacidades:** tareas nativas (E), PG (E), `files.ts` (E).
- **GAP:** `CommitmentReview`; capacidad reservada sin condición; entrega de M antes del arranque; L cerrada sin prueba.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Antonio; Documentos con estado; LAIA registra reserva condicionada.

## L-13-3 · 10:00–10:50 · Revisar cobros y obligaciones
- **Objetivo:** posición económica revisando cobros y obligaciones con Antonio y PG.
- **Cadena:** 1) `[L E]` Antonio, PG, `CashPosition`, `CostCalendar`, `MatureForecast`, `LiquiditySensitivity` y `CollectionReview` (condicionales); `[D A]` verifica moneda, fecha y fuente por cifra; separa caja conciliada, cobro solicitado y previsión; M saldo solicitado no es cobrado; N anticipo solicitado no es ingreso; obligaciones con fecha; 2) `[C A] llm_generate` `economic-position@v1` → `EconomicPosition{positionRef, asOf, currency, cashObserved, pendingCollections[], obligations[], forecasts[], discrepancies[], risks[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio, Alfonso y fundador; sin decidir recursos.
- **SOPs nativos:** `conciliacion-mensual` (E/A) patrón de exactitud; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `files.ts` (E); lectura sin cálculo financiero propio.
- **GAP:** `EconomicPosition`; previsión como caja; solicitud como cobro; moneda ambigua.
- **Handoffs/UX/bitácora:** a Antonio, Alfonso y fundador; Documentos con fecha de corte; LAIA separa observado de supuesto.

## L-13-4 · 11:00–11:50 · Revisar demanda y relaciones
- **Objetivo:** continuidad de demanda y relaciones con Ana y Carla.
- **Cadena:** 1) `[L E]` Ana, Carla, `ContinuityCampaign`, `EditorialPlan`, `ResourceBrief`, `InboxTriage`, `NextActionList` y `CommunityContinuity` (condicionales); `[D A]` verifica que campañas y relaciones vigentes siguen activas; piezas con derecho y permiso; oportunidades exploratorias separadas de clientes; sin inventar interacción ni métricas; 2) `[C A] llm_generate` `demand-continuity@v1` → `DemandContinuity{continuityRef, asOf, activeCampaigns[], relationsMaintained[], preparedActions[{ref, channel, permissionRef, status}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` continuidad + `[P A]` handoff a Ana, Carla y Alfonso; sin publicar ni contactar.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** RAG (E), `files.ts` (E); `marketing_segment_audience` (A) solo referencia.
- **GAP:** `DemandContinuity`; demanda exploratoria como campaña activa; pieza sin derecho; relación desatendida.
- **Handoffs/UX/bitácora:** a Ana, Carla y Alfonso; Documentos con estado; LAIA registra continuidad sin interrumpir.

## L-13-5 · 12:00–12:50 · Revisar decisiones y fuentes
- **Objetivo:** memoria vigente revisando decisiones y fuentes con Juan y RAG.
- **Cadena:** 1) `[L E]` Juan, RAG, `DecisionValidity`, `DecisionRecord`, `SourceRights`, `CommunicationRights` y `KnowledgeHandoff` (condicionales); `[D A]` relaciona cada decisión con su fuente y responsable; separa vigente, sustituida y exploratoria; el acuerdo exploratorio con J y R no son contrato; sin fuente no hay decisión consolidada; 2) `[C A] llm_generate` `decision-memory@v1` → `DecisionMemory{memoryRef, asOf, decisions[{decisionRef, scope, state, sourceRefs[], decidedBy?, evidenceRefs[]}], superseded[], exploratory[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` memoria vigente + `[P A]` handoff a Juan, Marcos y fundador; sin sustituir criterio profesional.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste; `revisar-pipeline` (E) patrón.
- **Capacidades:** RAG (E), `files.ts` (E), `ask_user` (E).
- **GAP:** `DecisionMemory`; decisión sin fuente; exploratorio como vigente; sustitución no registrada.
- **Handoffs/UX/bitácora:** a Juan, Marcos y fundador; Documentos con estado; `humanDecisionRef` vacío hasta registro real.

## L-13-6 · 13:00–13:50 · Identificar bloqueos de siguiente quincena
- **Objetivo:** dependencias y bloqueos previstos para la siguiente quincena.
- **Cadena:** 1) `[L E]` tareas nativas, PG, `PriorityEscalation`, `KnowledgeGapQuestion`, `ContinuityResource`, `BackupEvidence` y `ContinuityExpedient` (condicionales); `[D A]` enumera bloqueos de la siguiente quincena por frente: cobros sin fecha, derechos pendientes, capacidad no confirmada, fuente ausente, copia sin evidencia; cada uno con responsable sugerido y efecto; 2) `[C A] llm_generate` `next-window-blockers@v1` → `NextWindowBlockers{blockersRef, windowRef, blockers[{blockerRef, kind, description, ownerSuggestion, blocking, reversible, evidenceRefs[]}], decisionNeeded, humanDecisionRef?, unknowns[]}`; 3) `[P E] save_artifact` dependencias + `[P A]` handoff a Juan, Alfonso y fundador; sin resolver bloqueos por cuenta propia.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** tareas nativas (E), PG (E), `files.ts` (E).
- **GAP:** `NextWindowBlockers`; bloqueo sin responsable; decisión supuesta; dependencia duplicada.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y fundador; Documentos con estado; `decisionNeeded` explícito.

## L-13-7 · 15:00–15:50 · Preparar opciones de prioridades
- **Objetivo:** plan candidato comparando opciones de prioridades.
- **Cadena:** 1) `[L E]` runtime (E, solo lectura de estado), Files, `FuturePortfolioReview`, `CommitmentReview`, `EconomicPosition`, `DemandContinuity`, `DecisionMemory` y `NextWindowBlockers` (condicionales); `[D A]` ordena prioridades para la próxima quincena por evidencia, liquidez, capacidad y reversibilidad; conserva conversaciones activas de Q y R; no cierra cartera por fin de quincena; separa compromiso firme de ambición; 2) `[C A] llm_generate` `priority-options@v1` → `PriorityOptions{optionsRef, windowRef, options[{optionRef, summary, evidenceRefs[], liquidityImpact, capacityImpact, risks[], reversible}], firmCommitments[], openConversations[], decisionNeeded, unknowns[]}`; 3) `[P E] save_artifact` plan candidato + `[P A]` handoff a fundador, Alfonso y Marcos; sin aprobar prioridades.
- **SOPs nativos:** `resumen-negocio` (E) formato; `plan-implementacion-piloto` (E) transición.
- **Capacidades:** runtime (E, lectura), `files.ts` (E), `save_artifact` (E).
- **GAP:** `PriorityOptions`; ambición como compromiso; cartera cerrada por calendario; liquidez sin base.
- **Handoffs/UX/bitácora:** a fundador, Alfonso y Marcos; Documentos con versión; `decisionNeeded` explícito.

## L-13-8 · 16:00–16:50 · Presentar decisiones y mantener actividad
- **Objetivo:** horizonte abierto presentando decisiones al fundador y manteniendo la actividad.
- **Cadena:** 1) `[L E] save_artifact`, runtime (E, solo lectura de estado), `FuturePortfolioReview`, `CommitmentReview`, `EconomicPosition`, `DemandContinuity`, `DecisionMemory`, `NextWindowBlockers` y `PriorityOptions` (condicionales); `[D A]` integra prioridades, riesgos y bloqueos; verifica que campañas, relaciones y conversaciones activas siguen en marcha; organiza arranque de M con anticipo pagado confirmado, cierre de L en pruebas, N con anticipo solicitado sin cobrar; no cierra cartera por terminar la quincena; 2) `[C A] llm_generate` `open-horizon@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}` y `OpenHorizon{horizonRef, windowRef, facts[], openConversations[], pendingDecisions[], risks[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` decisiones + `[P A]` handoff a fundador, Alfonso y responsables; decisión humana con registro; sin activar nada.
- **SOPs nativos:** `resumen-negocio` (E) formato; `plan-implementacion-piloto` (E) transición.
- **Capacidades:** `files.ts` (E), `save_artifact` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `OpenHorizon`; M iniciada sin pago confirmado; N tratada como cobrada; cartera cerrada por calendario; decisión sin `humanDecisionRef`.
- **Handoffs/UX/bitácora:** a fundador, Alfonso y responsables; `decisionNeeded` explícito; LAIA no decide ni activa nada.

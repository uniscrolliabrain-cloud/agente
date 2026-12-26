# Marcos — descomposición técnica granular D07

Ventana D07 (08:00–16:50), ocho sprints originales. Fuente [DIA-07 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-07.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-07.md` y dirección D07 (balance sin detener ventas). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–M son hipótesis narrativas, no clientes reales.

## M-07-1 · Reconstruir semana
- **Objetivo:** cronología real leyendo registros y recibos, no storytelling como hechos.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre eventos, propuestas, `AcceptanceRecord`, `DeliveryPack` y recibos (condicionales); `[D A]` ordena por fecha y `ref`, deduplica por id estable y marca huecos; narrativa prevista se excluye; 2) `[C A] llm_generate` `week-timeline@v1` → `WeekTimeline{periodRef, events[{at, kind, ref, evidenceRef, confirmed:boolean}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` cronología real; solo con recibo es hecho confirmado.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); sin CRM universal.
- **GAP:** `WeekTimeline`; evento sin recibo; hora ausente; doble conteo.
- **Handoffs/UX/bitácora:** a Antonio, Juan y LAIA; Documentos con evidencia; LAIA usa hechos confirmados.

## M-07-2 · Medir embudo
- **Objetivo:** métricas verificables con conversiones y denominadores explícitos.
- **Cadena:** 1) `[L E]` `WeekTimeline`, `MatureOpportunity`, `OfferDraft`, `FunnelMeasure` y eventos de consulta (condicionales); `[D A]` calcula conversiones por etapa con aritmética exacta y denominador explícito; denominador cero o incompleto ⇒ `unknown`; 2) `[C A] llm_generate` `funnel-measure@v1` → `FunnelMeasure{periodRef, stages[{stage, count, denominator, rate?, basisRefs[], unknowns[]}], coverage, evidenceRefs[]}`; 3) `[P E] save_artifact` métricas verificables; impresiones no equivalen a oportunidades.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cálculos; `resumen-negocio` (E) formato.
- **Capacidades:** `query_business` (E), `files.ts` (E); sin analítica nueva.
- **GAP:** `FunnelMeasure`; etapa no instrumentada; definición cambiante; conversión sin denominador.
- **Handoffs/UX/bitácora:** a Ana, Antonio y LAIA; Analítica con fuente y cobertura.

## M-07-3 · Analizar pérdidas
- **Objetivo:** causas e hipótesis clasificando motivos documentados y desconocidos.
- **Cadena:** 1) `[L E]` `MatureOpportunity`, hilos de correo (`read_mail_thread`/Gmail condicional), `ReasonCode` y `NegotiationTriage` (condicionales); `[D A]` clasifica motivo documentado (precio, alcance, momento, silencio, otro) y separa desconocido; no atribuye causa sin mensaje; 2) `[C A] llm_generate` `loss-analysis@v1` → `LossAnalysis{periodRef, losses[{opportunityRef, documentedReason?, evidenceRefs[], hypothesis?, unknown:boolean}], totalsByReason?, unknowns[]}`; 3) `[P E] save_artifact` causas e hipótesis; hipótesis explícitamente etiquetada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E), `read_mail_thread` (E), Gmail (E condicional), `files.ts` (E).
- **GAP:** `LossAnalysis`; hilo no disponible; motivo inferido; oportunidad perdida por inactividad.
- **Handoffs/UX/bitácora:** a Juan (aprendizaje), Ana y Alfonso; Documentos con citas; LAIA separa causa de hipótesis.

## M-07-4 · Revisar propuestas
- **Objetivo:** patrones de mejora comparando alcance, objeciones y aceptación de propuestas.
- **Cadena:** 1) `[L E]` `OfferDraft` versionadas, `ObjectionMatrix`, `AcceptanceRecord` y `ScopeLimit` (condicionales); `[D A]` empareja versión, alcance, objeciones y resultado; no mezcla versiones; 2) `[C A] llm_generate` `proposal-patterns@v1` → `ProposalPatterns{patterns[{patternRef, observation, versionRefs[], acceptanceRefs[], objectionRefs[], evidenceRefs[], confidence, limits[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` patrones de mejora; muestra insuficiente ⇒ patrón tentativo.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) referencia; `revisar-pipeline` (E/A) formato.
- **Capacidades:** `files.ts` (E), `sales.quote.calculate` (A) solo referencia; RAG (E).
- **GAP:** `ProposalPatterns`; versión sin trazabilidad; aceptación no explícita; correlación tomada como causa.
- **Handoffs/UX/bitácora:** a Juan (candidato SOP), Ana y Alfonso; Documentos con patrón y límites.

## M-07-5 · Revisar cobros
- **Objetivo:** conciliación comercial contrastando aceptaciones, anticipos y saldos con Antonio.
- **Cadena:** 1) `[L E]` `AcceptanceRecord`, `EligibleBalance`, `CollectionFollowup`, `LedgerReconciliation` y movimientos (condicionales); `[D A]` cruza aceptación con documento y cobro acreditado; la aritmética es de Antonio; señala discrepancia sin declarar cobro; 2) `[C A] llm_generate` `commercial-reconciliation@v1` → `CommercialReconciliation{periodRef, engagements[{engagementRef, acceptanceRef?, advanceState, balanceState, documentRefs[], movementRefs[], discrepancy?, unknowns[]}], totals?}`; 3) `[P E] save_artifact` conciliación comercial; aceptación ≠ cobro.
- **SOPs nativos:** `conciliacion-mensual` (E/A) de Antonio; `recordar-pago-vencido` (E/A) referencia.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); sin pasarela asumida.
- **GAP:** `CommercialReconciliation`; pago no acreditado; documento duplicado; importe distinto.
- **Handoffs/UX/bitácora:** a Antonio y LAIA; Documentos con estado; hecho solo con recibo.

## M-07-6 · Optimizar procedimientos
- **Objetivo:** candidatos versionados de cambios propuestos a Juan sin activar SOPs.
- **Cadena:** 1) `[L E] recall_memory`/RAG y `ProposalPatterns`, `LossAnalysis`, `FunnelMeasure` y `BusinessSopCandidate` (condicionales); `[D A]` agrupa cambios con evidencia suficiente y separa mejora táctica de cambio de SOP; 2) `[C A] llm_generate` `process-improvement@v1` → `ProcessImprovement{improvementRef, procedureRef, proposedChange, evidenceRefs[], expectedEffect, limits[], risks[], ownerRef, status:"candidato"|"revisado"|"descartado", approvalNeeded}`; 3) `[P E] save_artifact` + handoff a Juan; nunca se activa ni edita SOP nativo.
- **SOPs nativos:** catálogo `clientes/agntia/sops.ts` (E) solo lectura; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** RAG (E), `files.ts` (E); sin registro de capacidad ni edición de SOP.
- **GAP:** `ProcessImprovement`; cambio sin evidencia repetida; SOP nativo solo en código; decisión humana.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y LAIA; Documentos con versión; aprobación explícita antes de cualquier cambio.

## M-07-7 · Continuar ventas
- **Objetivo:** acciones útiles atendiendo respuestas y captación en paralelo (G, H, I y tanda K/L/M).
- **Cadena:** 1) `[L E]` `InboundItem`, `NegotiationTriage`, fichas aceptadas y cartera activa (condicionales); `[D A]` prioriza por actividad, permiso y capacidad; excluye baja/oposición; 2) `[S E/A] follow-up-3-dias` (`query_business→llm_generate→save_artifact`) con elegibilidad determinista previa; `[S E] investigar-leads` vía `service.execute` sobre hasta 50 `leadRefs` aceptadas → `LEAD_FICHA_V1`; 3) `[C A] llm_generate` `sales-actions@v1` → `SalesActions{actions[{actionRef, leadRef, kind, evidenceRefs[], draftRef?, status}], batches[{batchRef, done, partial, waiting}], unknowns[]}`; 4) `[P E] save_artifact` acciones útiles; lotes como tareas nativas con idempotencia y checkpoint.
- **SOPs nativos:** `follow-up-3-dias` (E/A), `investigar-leads` (E), `primer-contacto` (E/A) si canal y permiso.
- **Capacidades:** `prepare_email` (E) borrador, `vm.whatsapp-reply-prepare` (E) borrador, tareas/runtime nativos (E).
- **GAP:** `SalesActions`; lote incompleto; contacto con baja; respuesta incierta no se repite.
- **Handoffs/UX/bitácora:** a LAIA y Pedro; bandeja y Task Planner; LAIA conecta sin cuello de botella.

## M-07-8 · Preparar segunda ola
- **Objetivo:** plan adaptable priorizando segmentos según evidencia y ambición (K, L, M).
- **Cadena:** 1) `[L E]` `FunnelMeasure`, `LossAnalysis`, `ProposalPatterns`, `ChannelAttribution`, `CapacityReview` y `ContinuityRisk` (condicionales); `[D A]` ordena segmentos por evidencia, margen autorizado y capacidad; separa hecho, hipótesis y ambición; 2) `[S E/A] revisar-pipeline` (`query_business→llm_generate→save_artifact`) para el agregado determinista; 3) `[C A] llm_generate` `second-wave@v1` → `SecondWavePlan{asOf, segments[{segmentRef, evidenceRefs[], rationale, ambition, capacityFit, risks[], blockers[], nextStep}], sequence[], assumptions[], unknowns[], decisionNeeded}`; 4) `[P E] save_artifact` plan adaptable; no lanza campañas ni compromete producción.
- **SOPs nativos:** `revisar-pipeline` (E/A), `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E), `marketing_segment_audience` (A condicional); sin gasto.
- **GAP:** `SecondWavePlan`; ambición sin capacidad; evidencia débil; evaluación D07 y revisión humana antes de D08.
- **Handoffs/UX/bitácora:** a Alfonso, Pedro, Ana y LAIA; Documentos con fuentes; corte LAIA con cursor.

# Marcos — descomposición técnica granular D14

Ventana D14 (08:00–16:50), ocho sprints originales. Fuente [DIA-14 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-14.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-14.md` y dirección D14 (una empresa en marcha; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias.

## M-14-1 · 08:00–08:50 · Reconstruir actividad
- **Objetivo:** cronología comercial de 14 días con eventos, registros y evidencias contrastados.
- **Cadena:** 1) `[L E]` PG, Files, `/api/agenda` y `OpportunityRecord` (condicionales); `[D A]` cruza por referencia y fecha; N con anticipo cobrado e iniciado; M con saldo pagado; O, P, Q y R en negociación o exploración; separa hecho registrado de seguimiento; 2) `[C A] llm_generate` `activity-rebuild@v1` → `ActivityRebuild{rebuildRef, windowRef, asOf, items[{ref, kind, at, state, sourceRefs[], evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` cronología; sin inventar actividad.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `files.ts` (E), `/api/agenda` (E), `query_business` (E).
- **GAP:** `ActivityRebuild`; evento sin fuente; cobro como actividad; fecha duplicada.
- **Handoffs/UX/bitácora:** a Juan, Antonio y LAIA; Documentos con estado; LAIA registra cronología sin duplicar.

## M-14-2 · 09:00–09:50 · Medir resultados
- **Objetivo:** indicadores reales con oportunidades, aceptación y cobros calculados por separado.
- **Cadena:** 1) `[L E] query_business` (Ventas, Clientes), PG, `PaymentRecord`, `AcceptanceRecord` y `OpportunityRecord` (condicionales); `[D A]` aritmética exacta en decimal con moneda: oportunidades creates, aceptadas y cobradas son magnitudes distintas; N anticipo cobrado no es ingreso total; M saldo pagado; O–R no cuentan como venta; 2) `[C A] llm_generate` `results-measure@v1` → `ResultsMeasure{measureRef, asOf, currency, metrics[{metricRef, label, numerator, denominator?, value, basis, evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` indicadores; sin redondear ni inventar cifras.
- **SOPs nativos:** `resumen-negocio` (E/A) formato sobre cifras calculadas; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** `query_business` (E), PG (E), `files.ts` (E), `code_run`/`code_await` (E) para cálculo reproducible.
- **GAP:** `ResultsMeasure`; oportunidad como cobro; cobro como ingreso devengado; denominador omitido.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y fundador; Documentos con fecha de corte; LAIA separa oportunidad, aceptación y cobro.

## M-14-3 · 10:00–10:50 · Analizar productividad
- **Objetivo:** diagnóstico de velocidad con latencias, retrabajo y bloqueos medidos desde recibos.
- **Cadena:** 1) `[L E]` recibos runtime, PG, tareas nativas y `DeliveryStatus` (condicionales); `[D A]` mide latencias por transición y cuenta retrabajo por reapertura o repetición; cada bloqueo requiere causa y responsable; sin tiempo de espera atribuido sin recibo; 2) `[C A] llm_generate` `speed-diagnosis@v1` → `SpeedDiagnosis{diagnosisRef, asOf, metrics[{metricRef, label, value, unit, basis, evidenceRefs[]}], rework[{ref, count, causeRefs[]}], blockers[{blockerRef, cause, ownerSuggestion, evidenceRefs[]}], unknowns[]}`; 3) `[P E] save_artifact` diagnóstico; sin culpar sin evidencia.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** recibos runtime (E), PG (E), tareas nativas (E), `files.ts` (E).
- **GAP:** `SpeedDiagnosis`; latencia sin recibo; bloqueo sin causa; retrabajo no contado.
- **Handoffs/UX/bitácora:** a Pedro, LAIA y fundador; Documentos con periodo; LAIA registra bloqueos verificados.

## M-14-4 · 11:00–11:50 · Evaluar estrategias
- **Objetivo:** hipótesis sustentadas sobre segmentos, ofertas y canales.
- **Cadena:** 1) `[L E] query_business` (Ventas), RAG, `OfferReview`, `CommercialTerms` y `OpportunityRecord` (condicionales); `[D A]` agrupa por segmento, oferta y canal con base de evidencia; separa observación de hipótesis; O–R sin condiciones firmadas no validan una oferta; 2) `[C A] llm_generate` `strategy-evaluation@v1` → `StrategyEvaluation{evaluationRef, asOf, hypotheses[{hypothesisRef, scope, statement, evidenceRefs[], counterEvidenceRefs[], confidence, testSuggestion}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` hipótesis etiquetadas; sin presentar hipótesis como resultado.
- **SOPs nativos:** `revisar-pipeline` (E/A) base; `resumen-negocio` (E) formato.
- **Capacidades:** `query_business` (E), RAG (E), `files.ts` (E), `marketing_segment_audience` (A) solo referencia.
- **GAP:** `StrategyEvaluation`; canal atribuido sin evidencia; muestra pequeña como tendencia; hipótesis sin prueba.
- **Handoffs/UX/bitácora:** a Ana, Carla, Antonio, LAIA y fundador; Documentos con supuestos; LAIA registra hipótesis separadas de hecho.

## M-14-5 · 12:00–12:50 · Consolidar aprendizaje
- **Objetivo:** patrimonio candidato con procedimientos y fichas propuestas junto a Juan.
- **Cadena:** 1) `[L E]` Files, RAG, `ActivityRebuild`, `ResultsMeasure`, `SpeedDiagnosis` y `StrategyEvaluation` (condicionales); `[D A]` cada aprendizaje exige fuente o recibo; excluye datos personales innecesarios; separa práctica con uso real de propuesta; no promociona a SOP activo; 2) `[C A] llm_generate` `learning-consolidation@v1` → `LearningConsolidation{consolidationRef, cards[{cardRef, topic, factRefs[], hypothesis, confidence, sourceRefs[]}], proceduresCandidate[{ref, stepsSummary, exampleRef?, evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y LAIA; sin activar ni publicar nada.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica; `revisar-pipeline` (E) patrón.
- **Capacidades:** `files.ts` (E), RAG (E), `save_artifact` (E).
- **GAP:** `LearningConsolidation`; ficha sin fuente; propuesta como SOP vigente; dato personal expuesto.
- **Handoffs/UX/bitácora:** a Juan, LAIA y Pedro; Documentos con fuentes; LAIA registra patrimonio candidato, no memoria canónica.

## M-14-6 · 13:00–13:50 · Presentar balance
- **Objetivo:** informe verificable con hechos y decisiones abiertas compartido con LAIA y el fundador.
- **Cadena:** 1) `[L E]` `ActivityRebuild`, `ResultsMeasure`, `SpeedDiagnosis`, `StrategyEvaluation` y `LearningConsolidation` (condicionales); `[D A]` resume solo lo registrado; distingue resultado verificado, previsión y decisión pendiente; O–R en cartera no son ingresos; N en producción no es cierre; 2) `[C A] llm_generate` `window-balance@v1` → `WindowBalance{balanceRef, windowRef, facts[], verifiedResults[], pending[], openDecisions[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` informe + `[P A]` handoff a fundador, LAIA y Alfonso; sin declarar éxito no verificado.
- **SOPs nativos:** `resumen-negocio` (E/A) narrativa sobre cifras calculadas; `revisar-pipeline` (E) patrón.
- **Capacidades:** `save_artifact` (E), PG (E), `files.ts` (E).
- **GAP:** `WindowBalance`; previsión como resultado; pendiente omitido; hecho sin recibo.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con versión; `decisionNeeded` explícito.

## M-14-7 · 15:00–15:50 · Mantener negociación
- **Objetivo:** acciones en curso para atender clientes y nuevas oportunidades sin detener la actividad.
- **Cadena:** 1) `[L E]` Gmail, WhatsApp, `investigar-leads`, `/api/agent/tasks`, `OpportunityRecord` y `NextActionList` (condicionales); `[D A]` por hilo y oportunidad: estado, siguiente paso, canal y permiso; O, P, Q y R conservan estado real; verifica canal, permiso y oposición antes de proponer contacto; 2) `[C A] llm_generate` `negotiation-actions@v1` → `NegotiationActions{actionsRef, asOf, items[{ref, threadRef?, channel, permissionRef?, status, nextStep, draftRef?, evidenceRefs[]}], blocked[], unknowns[]}`; 3) `[A A]` borrador por `prepare_email` (E) o `vm.whatsapp-reply-prepare` (A) solo con permiso; envío separado con aprobación y recibo; `[P E] save_artifact` acciones; sin envío automático.
- **SOPs nativos:** `follow-up-3-dias` (E/A) solo con elegibilidad determinista; `primer-contacto` (E) no se ejecuta; `investigar-leads` (E) solo fichas aceptadas.
- **Capacidades:** Gmail (E condicional), WhatsApp (E condicional), `prepare_email` (E), `vm.whatsapp-reply-prepare` (A) sandbox.
- **GAP:** `NegotiationActions`; contacto sin permiso; O–R cerradas artificialmente; borrador tomado como envío.
- **Handoffs/UX/bitácora:** a Carla, LAIA y fundador; Chat/Documentos con estado; LAIA separa borrador de envío.

## M-14-8 · 16:00–16:50 · Lanzar siguiente etapa
- **Objetivo:** horizonte abierto con prioridades de crecimiento según capacidad y evidencia.
- **Cadena:** 1) `[L E]` `WindowBalance`, `NegotiationActions`, `OpportunityRecord`, `CapacityConstraint` y `PortfolioStatus` (condicionales); `[D A]` ordena oportunidades por evidencia, capacidad disponible y reversibilidad; conserva O, P, Q y R activas; N permanece en producción; clientes entregados conservan seguimiento; separa compromiso firme de ambición; 2) `[S E/A] revisar-pipeline` adaptado a priorización de crecimiento; 3) `[C A] llm_generate` `next-stage-plan@v1` → `NextStagePlan{planRef, windowRef, firmCommitments[], openConversations[{ref, state, nextStep}], priorities[{priorityRef, summary, basis, capacityNote}], targets[{targetRef, label, basis}], decisionNeeded, unknowns[]}` con `label` = ambición cuando no hay base; 4) `[P E] save_artifact` + `[P A]` handoff a fundador, Alfonso y LAIA; sin prometer resultados.
- **SOPs nativos:** `revisar-pipeline` (E/A); `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** PG (E), `query_business` (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `NextStagePlan`; cartera cerrada por calendario; ambición como compromiso; oportunidad perdida por falta de seguimiento.
- **Handoffs/UX/bitácora:** a fundador, Alfonso, Pedro y LAIA; Documentos con estado; `decisionNeeded` explícito.

# Pedro — descomposición técnica granular D14

Ventana D14 (08:00–16:50), ocho sprints originales. Fuente [DIA-14 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-14.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-14.md` y dirección D14 (una empresa en marcha; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias.

## P-14-1 · 08:00–08:50 · Mantener operación
- **Objetivo:** estado real de encargos elegibles y continuidad de la operación.
- **Cadena:** 1) `[L E]` runtime (E, solo lectura de estado), PG, tareas nativas y `DeliveryStatus` (condicionales); `[D A]` N inicia con anticipo cobrado confirmado; M con saldo pagado conserva seguimiento; commits anteriores en curso sin interrupción; verifica elegibilidad y autoridad antes de ejecutar; 2) `[C A] llm_generate` `operation-status@v1` → `OperationStatus{statusRef, asOf, items[{engagementRef, state, artifacts[], tests[], dependencies[], pendingDecision?, evidenceRefs[]}], blocked[], unknowns[]}`; 3) `[P E] save_artifact` estado; sin tocar sistemas del cliente ni ejecutar efectos no autorizados.
- **SOPs nativos:** `plan-implementacion-piloto` (E) seguimiento; `revisar-pipeline` (E) no aplica.
- **Capacidades:** runtime (E, lectura), PG (E), tareas nativas (E), `files.ts` (E).
- **GAP:** `OperationStatus`; N iniciada sin recibo de anticipo; entrega sin prueba; estado sin fuente.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Documentos con estado; LAIA separa inicio real de inicio previsto.

## P-14-2 · 09:00–09:50 · Reconstruir quincena
- **Objetivo:** cronología de intervenciones, pruebas, aceptaciones e incidencias de la quincena.
- **Cadena:** 1) `[L E]` PG, Files, recibos runtime y `AcceptanceRecord` (condicionales); `[D A]` cruza por encargo e hito: N con inicio registrado; M y L con aceptación y entrega; incidencias con causa y resolución; prueba sin recibo no cuenta como superada; 2) `[C A] llm_generate` `engineering-rebuild@v1` → `EngineeringRebuild{rebuildRef, windowRef, asOf, items[{engagementRef, eventRef, at, kind, state, evidenceRefs[]}], incidents[{incidentRef, cause, status, evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` cronología + `[P A]` handoff a Juan y LAIA; sin reescribir historia.
- **SOPs nativos:** `resumen-negocio` (E) formato; `revisar-pipeline` (E) patrón.
- **Capacidades:** PG (E), `files.ts` (E), recibos runtime (E), `save_artifact` (E).
- **GAP:** `EngineeringRebuild`; prueba sin recibo; incidencia oculta; fecha sin fuente.
- **Handoffs/UX/bitácora:** a Juan, LAIA y Marcos; Documentos con cronología; LAIA registra hechos, no versiones narradas.

## P-14-3 · 10:00–10:50 · Medir capacidad
- **Objetivo:** indicadores reales de tiempos, retrabajo y rendimiento con denominadores explícitos.
- **Cadena:** 1) `[L E]` recibos runtime, PG, tareas nativas y `CapacityConstraint` (condicionales); `[D A]` calcula tiempos y throughput con denominador declarado; cuenta retrabajo por repetición o reapertura; N, M y L comparados por tipo de trabajo, no por volumen bruto; sin estimar tiempo de espera no registrado; 2) `[C A] llm_generate` `capacity-measure@v1` → `CapacityMeasure{measureRef, asOf, metrics[{metricRef, label, numerator, denominator, value, unit, basis, evidenceRefs[]}], rework[{ref, count, causeRefs[]}], constraints[], unknowns[]}`; 3) `[P E] save_artifact` indicadores + `[P A]` handoff a LAIA y Marcos; sin reservar recursos.
- **SOPs nativos:** `resumen-negocio` (E/A) formato sobre cifras calculadas; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** recibos runtime (E), PG (E), `code_run`/`code_await` (E) para cálculo reproducible, `files.ts` (E).
- **GAP:** `CapacityMeasure`; denominador omitido; capacidad no medida; retrabajo invisible.
- **Handoffs/UX/bitácora:** a LAIA, Marcos y Antonio; Documentos con periodo; LAIA separa capacidad medida de compromiso previsto.

## P-14-4 · 11:00–11:50 · Evaluar economía
- **Objetivo:** balance técnico-económico de costes y contribución contrastado con Antonio.
- **Cadena:** 1) `[L E]` PG, `CostCalendar`, `EconomicEstimate`, `PaymentRecord` y `ResultsMeasure` (condicionales); `[D A]` coste técnico por encargo en decimal exacto con moneda; separa coste observado de estimado; N con anticipo cobrado no es ingreso total; O–R no tienen contribución verificada; 2) `[C A] llm_generate` `technical-economics@v1` → `TechnicalEconomics{economicsRef, asOf, currency, items[{engagementRef, costObserved, costEstimated?, contributionVerified?, basis, evidenceRefs[]}], assumptions[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio, LAIA y fundador; sin calcular precios ni prometer margen.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética exacta; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `files.ts` (E), `sales.quote.calculate` (A) solo con snapshot y aprobación.
- **GAP:** `TechnicalEconomics`; coste estimado como observado; contribución de O–R supuesta; moneda ambigua.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y fundador; Documentos con fecha de corte; LAIA separa coste de precio.

## P-14-5 · 12:00–12:50 · Consolidar patrimonio
- **Objetivo:** conocimiento versionado con evidencias y procedimientos candidatos entregados a Juan.
- **Cadena:** 1) `[L E]` Files, RAG, `EngineeringRebuild`, `CapacityMeasure` y `TechnicalEconomics` (condicionales); `[D A]` cada procedimiento exige ejemplo real, excepción documentada y fuente; excluye datos privados del cliente; separa patrón validado de candidato; no activa SOP; 2) `[C A] llm_generate` `engineering-patrimony@v1` → `EngineeringPatrimony{patrimonyRef, cards[{cardRef, topic, factRefs[], hypothesis, sourceRefs[]}], proceduresCandidate[{ref, stepsSummary, exampleRef?, exceptionRefs[], evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y LAIA; sin publicar ni activar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) no aplica.
- **Capacidades:** `files.ts` (E), RAG (E), `save_artifact` (E).
- **GAP:** `EngineeringPatrimony`; procedimiento sin ejemplo; excepción omitida; dato de cliente filtrado.
- **Handoffs/UX/bitácora:** a Juan, LAIA y Marcos; Documentos con versión; LAIA registra candidato, no memoria vigente.

## P-14-6 · 13:00–13:50 · Revisar colaboración
- **Objetivo:** aprendizaje colectivo relacionando aportes de Marcos, Ana, Carla y LAIA con hechos.
- **Cadena:** 1) `[L E]` PG, tareas nativas, handoffs recibidos y `LearningConsolidation` (condicionales); `[D A]` por aporte: emisor, referencia, entregable, estado y criterio; un handoff planificado no es realizado; sin atribuir contribución sin evidencia; 2) `[C A] llm_generate` `collaboration-review@v1` → `CollaborationReview{reviewRef, asOf, contributions[{from, ref, artifactRef, status, evidenceRefs[]}], gaps[], openDependencies[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA, Alfonso y responsables; sin evaluar personas con datos inventados.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), tareas nativas (E), `files.ts` (E).
- **GAP:** `CollaborationReview`; handoff planificado como hecho; contribución sin fuente; dependencia omitida.
- **Handoffs/UX/bitácora:** a LAIA, Alfonso y Marcos; Documentos con estado; LAIA registra aportes verificados.

## P-14-7 · 15:00–15:50 · Presentar balance
- **Objetivo:** informe verificable al fundador con resultados, errores y alternativas.
- **Cadena:** 1) `[L E]` `OperationStatus`, `EngineeringRebuild`, `CapacityMeasure`, `TechnicalEconomics`, `EngineeringPatrimony` y `CollaborationReview` (condicionales); `[D A]` separa resultado verificado de limitación y pendiente; incluye errores y retrabajo sin ocultarlos; N en producción no es cierre; O–R en cartera no son entregas; 2) `[C A] llm_generate` `engineering-balance@v1` → `EngineeringBalance{balanceRef, windowRef, verifiedResults[], errors[], alternatives[{alternativeRef, summary, costRefs[], risks[], reversible}], pendingDecisions[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` informe + `[P A]` handoff a fundador, LAIA y Alfonso; sin declarar éxito no verificado.
- **SOPs nativos:** `resumen-negocio` (E/A) formato; `plan-implementacion-piloto` (E) transición.
- **Capacidades:** `save_artifact` (E), PG (E), `files.ts` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `EngineeringBalance`; error omitido; entrega sin prueba; alternativa sin coste.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con versión; `decisionNeeded` explícito.

## P-14-8 · 16:00–16:50 · Abrir siguiente etapa
- **Objetivo:** horizonte operativo con soluciones y demos para la cartera vigente sin detener entregas.
- **Cadena:** 1) `[L E]` tareas nativas, PG, `OpportunityRecord`, `CapacityConstraint` y `EngineeringBalance` (condicionales); `[D A]` N permanece en producción; M y L conservan seguimiento; O, P, Q y R en cartera con siguiente paso; demos con datos sintéticos y etiquetadas, sin confundir demo con entrega; verifica capacidad antes de prometer; 2) `[C A] llm_generate` `next-stage-operations@v1` → `NextStageOperations{planRef, windowRef, productionCommitments[], demosCandidate[{demoRef, opportunityRef, scope, synthetic:boolean, limits[], approvalRequired:true}], openOpportunities[{ref, state, nextStep}], capacityNote, decisionNeeded, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos, LAIA, Alfonso y fundador; sin prometer plazo ni tocar sistemas ajenos.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) transición; `auditar-web-lead` (E) no aplica.
- **Capacidades:** WebStudio (A: `webstudio.audit.html`, `webstudio.artifact.inspect` solo artefacto aprobado), `motion.behavior.compile` (A), `files.ts` (E), `save_artifact` (E).
- **GAP:** `NextStageOperations`; demo como entrega; capacidad no verificada; oportunidad cerrada artificialmente.
- **Handoffs/UX/bitácora:** a Marcos, LAIA, Alfonso y fundador; Documentos con estado; `decisionNeeded` explícito.

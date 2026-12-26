# Marcos — descomposición técnica granular D09

Ventana D09 (08:00–16:50), ocho sprints originales. Fuente [DIA-09 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-09.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-09.md` y dirección D09 (producción y ventas en paralelo). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio.

## M-09-1 · Detectar necesidades complejas
- **Objetivo:** mapa de problemas leyendo conversaciones y dependencias del cliente (I, K, L, N, O).
- **Cadena:** 1) `[L E]` `read_mail_thread`/hilos (Gmail condicional), `recall_memory`, `QuestionMap` y `UnderservedNeed` (condicionales); `[D A]` agrupa por cliente y problema, relaciona dependencias (reservas, consultas, seguimiento, alertas) y retira datos privados; 2) `[C A] llm_generate` `complex-needs@v1` → `ComplexNeeds{mapRef, clients[{clientRef?, needs[{needRef, description, dependenciesRefs[], evidenceRefs[], complexityNotes, unknowns[]}]}], patterns[], gaps[]}`; 3) `[P E] save_artifact` mapa de problemas; sin conversación o evidencia no se afirma necesidad.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E), `read_mail_thread` (E), Gmail (E condicional), `files.ts` (E).
- **GAP:** `ComplexNeeds`; hilo no disponible; dependencia supuesta; dato sensible en conversación.
- **Handoffs/UX/bitácora:** a Pedro, Ana y LAIA; Documentos con evidencia; LAIA separa problema de oferta.

## M-09-2 · Investigar procesos
- **Objetivo:** diagnóstico ampliado contrastando fuentes autorizadas y preguntas al cliente.
- **Cadena:** 1) `[L E]` `ComplexNeeds`, `Files` del cliente, `SegmentAudit`, `BookingPaymentFlow` y fuentes públicas (condicionales); `[D A]` contrasta proceso declarado con evidencia; separa observado de supuesto; marca preguntas abiertas; 2) `[C A] llm_generate` `process-diagnosis@v1` → `ProcessDiagnosis{clientRef?, processRef, steps[{stepRef, observedRef, assumption:boolean, gapRef?}], frictionFindings[], openQuestions[], evidenceRefs[], limits[], unknowns[]}`; 3) `[P E] save_artifact` diagnóstico ampliado; lectura pública solo con `read_web`/`auditar-web-lead` sin sondeo.
- **SOPs nativos:** `auditar-web-lead` (E/A) solo lectura pública; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `read_web` (E), `vm.audit-web` (E), `files.ts` (E), RAG (E).
- **GAP:** `ProcessDiagnosis`; proceso interno no documentado; fuente no autorizada; supuesto tomado como hecho.
- **Handoffs/UX/bitácora:** a Pedro y Juan; Documentos con fuentes y preguntas; LAIA registra diagnóstico, no hecho.

## M-09-3 · Explorar soluciones
- **Objetivo:** alternativas técnicas consultando verticales y Pedro sin prometer disponibilidad.
- **Cadena:** 1) `[L E]` `ProcessDiagnosis`, `TechnicalDossier`, `ComponentPattern`, `AdaptationPlan` y `BuildPlan` de Pedro (condicionales); `[D A]` valida que cada alternativa tenga evidencia técnica y no supere lo comprobado; disponibilidad no confirmada se marca `unknown`; 2) `[C A] llm_generate` `solution-options@v1` → `SolutionOptions{clientRef?, options[{optionRef, scopeSketch, componentsRefs[], technicalRefs[], availability:"comprobada"|"demo"|"propuesta"|"no_disponible", exclusions[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro por tareas nativas; sin prometer integración ni plazos.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E), tareas/runtime nativos (E); sin registro de capacidad nueva.
- **GAP:** `SolutionOptions`; demo tomada como producto; vertical no observada; dependencia de acceso.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y LAIA; Documentos con estado; Chat explica límites.

## M-09-4 · Estimar valor
- **Objetivo:** hipótesis económicas consultando costes y línea base con Antonio.
- **Cadena:** 1) `[L E]` `SolutionOptions`, `CostBases`, `PriceScenario`, `ServiceContribution` y datos de línea base del cliente (condicionales); `[D A]` separa valor esperado de coste; línea base ausente ⇒ no se cuantifica ahorro; no promete retorno; 2) `[C A] llm_generate` `value-hypothesis@v1` → `ValueHypothesis{clientRef?, optionRef, baselineRefs[], costRefs[], valueMechanism, quantification:boolean|"unknown", assumptions[], evidenceRefs[], risks[], unknowns[]}`; 3) `[P E] save_artifact` hipótesis económicas etiquetadas no realizadas.
- **SOPs nativos:** `resumen-negocio` (E) formato; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `sales.quote.calculate` (A) solo con snapshot; `files.ts` (E).
- **GAP:** `ValueHypothesis`; línea base sin dato; ahorro sin medir; promesa de retorno.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y Alfonso; Documentos con supuestos; ninguna promesa de retorno.

## M-09-5 · Diseñar alcance modular
- **Objetivo:** propuesta modular separando piloto y ampliaciones.
- **Cadena:** 1) `[L E]` `SolutionOptions`, `ValueHypothesis`, `OfferDraft` versión previa y `ScopeLimit` (condicionales); `[D A]` divide alcance en módulo piloto y ampliaciones opcionales con criterios de aceptación y exclusiones explícitas; cada módulo con precio solo si hay snapshot aprobado; 2) `[S E/A] preparar-propuesta-piloto` (`recall_memory→llm_generate→save_artifact→prepare_email`) adaptado a `ModularOffer` versión `offer@v(n)`; 3) `[K A] sales.quote.calculate` 1.0.0 solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; si falta ⇒ sin cifra o `blocked`; 4) `[P E] save_artifact` propuesta modular; piloto no es ampliación.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A), `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `sales.quote.calculate` (A), `vm.propuesta` (A) borrador sandbox, `files.ts` (E).
- **GAP:** `ModularOffer`; ampliación dentro del piloto; precio sin snapshot; exclusiones ausentes.
- **Handoffs/UX/bitácora:** a Pedro, Antonio, Juan y Alfonso; Documentos con versión; Chat explica límites.

## M-09-6 · Validar requisitos
- **Objetivo:** requisitos confirmables preparando preguntas y reuniones con el cliente (I, K, L).
- **Cadena:** 1) `[L E]` `ModularOffer`, `ProcessDiagnosis`, `OpenQuestion`, `/api/agenda`/Calendar (condicionales); `[D A]` prioriza preguntas abiertas por impacto en alcance, verifica disponibilidad declarada (`Atlantic/Canary`); 2) `[C A] llm_generate` `requirements-agenda@v1` → `RequirementsAgenda{clientRef?, questions[{questionRef, topic, impactOnScope, evidenceRefs[], ownerRef}], slots[{start, end, timezone, basisRef}], unknowns[]}`; 3) `[S E/A] agendar-discovery-call` (`prepare_event→save_artifact`) como propuesta; `[P E] save_artifact` requisitos confirmables; `[A E]` `prepare_event` no confirma asistencia.
- **SOPs nativos:** `agendar-discovery-call` (E/A), `verificar-base-contacto` (E/A) aporte.
- **Capacidades:** Calendar (E condicional), `prepare_event` (E), Gmail (E condicional), `files.ts` (E).
- **GAP:** `RequirementsAgenda`; requisito supuesto; Calendar no conectado; pregunta sensible por canal inseguro.
- **Handoffs/UX/bitácora:** a Pedro, Juan y LAIA; Agenda con propuesta; recibo solo si hay confirmación real.

## M-09-7 · Negociar opciones
- **Objetivo:** opciones versionadas registrando objeciones y decisiones pendientes (K, L, N, O; J y M en conversación).
- **Cadena:** 1) `[L E]` `ModularOffer`, hilos de correo, `ObjectionMatrix`, `NegotiationStep` y `ReviewOptions` (condicionales); `[D A]` empareja objeción con versión de oferta y respuesta; decisiones pendientes con responsable; 2) `[C A] llm_generate` `option-negotiation@v1` → `OptionNegotiation{clientRef?, options[{optionRef, version, objectionsRefs[], producerResponsesRefs[], openDecisions[{decisionRef, ownerRef, dueOn?}], evidenceRefs[], unknowns[]}], nextSteps[]}`; 3) `[P E] save_artifact` opciones versionadas; sin prometer disponibilidad ni aplicar descuentos fuera de condiciones de Antonio.
- **SOPs nativos:** `follow-up-3-dias` (E/A), `primer-contacto` (E/A) si canal y permiso, `preparar-propuesta-piloto` (E/A).
- **Capacidades:** conectores (E condicionales), `prepare_email` (E) borrador, `vm.whatsapp-reply-prepare` (E).
- **GAP:** `OptionNegotiation`; objeción sin respuesta; descuento no autorizado; versión antigua.
- **Handoffs/UX/bitácora:** a Antonio, Pedro y Juan; bandeja con estado; LAIA registra propuesta, no acuerdo.

## M-09-8 · Sostener ventas rápidas
- **Objetivo:** embudo actualizado manteniendo oportunidades sencillas en paralelo.
- **Cadena:** 1) `[L E]` `MatureOpportunity`, `QualifiedPortfolio`, `OfferDraft` y `ContinuityRisk` (condicionales); `[D A]` separa oportunidades sencillas (catálogo/diagnóstico) de ventas complejas; prioriza por actividad, permiso y capacidad; excluye baja; 2) `[S E] investigar-leads` vía `service.execute` sobre hasta 50 `leadRefs` aceptadas → `LEAD_FICHA_V1`; `[S E/A] revisar-pipeline` (`query_business→llm_generate→save_artifact`) con agregado determinista; 3) `[C A] llm_generate` `pipeline-update@v1` → `PipelineUpdate{asOf, simpleOpportunities[{opportunityRef, state, nextStep, evidenceRefs[], unknowns[]}], complexRefs[], batches[{batchRef, done, partial, waiting}], unknowns[]}`; 4) `[P E] save_artifact` embudo actualizado; lotes como tareas nativas con idempotencia y checkpoint.
- **SOPs nativos:** `investigar-leads` (E), `revisar-pipeline` (E/A), `follow-up-3-dias` (E/A).
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), `prepare_email` (E) borrador.
- **GAP:** `PipelineUpdate`; lote incompleto; venta rápida desplaza producción; respuesta incierta no se repite.
- **Handoffs/UX/bitácora:** a LAIA, Pedro y Antonio; Task Planner embudo; LAIA conecta sin cuello de botella.

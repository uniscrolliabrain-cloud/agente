# Marcos — descomposición técnica granular D10

Ventana D10 (08:00–16:50), ocho sprints originales. Fuente [DIA-10 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-10.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-10.md` y dirección D10 (ampliación por resultados). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio.

## M-10-1 · Revisar cartera activa
- **Objetivo:** mapa de clientes leyendo entregas, aceptación y necesidades pendientes.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `DeliveryPackage`, `AcceptanceRecord`, `CollectionState`, `ContinuityStatus` y `DeepNeeds` (condicionales); `[D A]` relaciona por cliente y encargo: entregado, aceptado, cobrado y pendiente; una entrega en curso no es aceptada; 2) `[C A] llm_generate` `client-map@v1` → `ClientMap{asOf, clients[{clientRef, engagements[{engagementRef, state, acceptanceRef?, obligationsState?, pendingNeedsRefs[], nextStep, unknowns[]}], contactRef?, relationshipNotes?, evidenceRefs[]}], gaps[]}`; 3) `[P E] save_artifact` mapa de clientes; sin recibo no se declara cerrado.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); sin CRM universal.
- **GAP:** `ClientMap`; entrega sin recepción; pendiente sin responsable; cliente duplicado.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y LAIA; Documentos con estado; LAIA separa interés de necesidad.

## M-10-2 · Detectar necesidades adicionales
- **Objetivo:** oportunidades de ampliación contrastando solicitudes reales con catálogo.
- **Cadena:** 1) `[L E] recall_memory`/RAG y `ClientMap`, `OfferKnowledgeCard`, `QuestionMap` y solicitudes del cliente (condicionales); `[D A]` contrasta necesidad expresada con catálogo y encargos existentes; lo que ya está incluido no es ampliación; 2) `[C A] llm_generate` `expansion-opportunity@v1` → `ExpansionOpportunity{clientRef, items[{itemRef, needRefs[], requestEvidenceRefs[], catalogOfferRefs[], alreadyIncluded:boolean, status:"ampliacion_candidata"|"incluida"|"no_catalogo", unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` oportunidades de ampliación; sin mejora innecesaria no propuesta.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** RAG (E), `files.ts` (E); sin CRM universal.
- **GAP:** `ExpansionOpportunity`; solicitud supuesta; doble venta de lo incluido; necesidad fuera de catálogo.
- **Handoffs/UX/bitácora:** a Antonio, Pedro y LAIA; Documentos con evidencia; LAIA separa ampliación de contrato vigente.

## M-10-3 · Consultar satisfacción
- **Objetivo:** feedback acreditado preparando contacto pertinente y registrando respuesta real.
- **Cadena:** 1) `[L E]` `ClientMap`, `DeliveryProofs`, `AcceptanceStatus`, hilos de correo (`read_mail_thread`/Gmail condicional) y consentimiento de contacto (condicionales); `[D A]` verifica permiso, canal y baja; limita a clientes con entrega pertinente; no incentiva ni presiona; 2) `[C A] llm_generate` `satisfaction-request@v1` → `SatisfactionRequest{requests[{requestRef, clientRef, engagementRef, channel, draftRef, eligibilityRefs[], status:"propuesto"|"enviado"|"respondido"}], responses[{responseRef, clientRef, receivedAt, textRef, sentiment:"positivo"|"neutro"|"negativo"|"no_clasificado", evidenceRefs[]}], unknowns[]}`; 3) `[A A]` borrador por `prepare_email` y envío separado con recibo; `[P E] save_artifact` feedback acreditado; sin respuesta no hay feedback.
- **SOPs nativos:** `follow-up-3-dias` (E/A) patrón; `primer-contacto` (E/A) si canal y permiso; `verificar-base-contacto` (E/A).
- **Capacidades:** Gmail/WhatsApp (E condicionales), `prepare_email` (E), `vm.whatsapp-reply-prepare` (E).
- **GAP:** `SatisfactionRequest`; canal no conectado; respuesta inventada; incentivo prohibido.
- **Handoffs/UX/bitácora:** a Ana, Carla y LAIA; bandeja con estado; LAIA registra respuesta real, no supuesta.

## M-10-4 · Diseñar continuidad
- **Objetivo:** opciones de continuidad consultando alcance y coste con Pedro y Antonio.
- **Cadena:** 1) `[L E]` `ExpansionOpportunity`, `TechnicalBrief`, `MinimalEconomics`, `MaintenanceEconomics` y `ServiceContribution` (condicionales); `[D A]` comprueba disponibilidad técnica y coste; opción sin coste o sin viabilidad queda incompleta; separa contrato vigente de nuevo alcance; 2) `[C A] llm_generate` `continuity-options@v1` → `ContinuityOptions{clientRef, options[{optionRef, scopeRefs[], technicalRefs[], costRefs[], maintenanceRefs[], exclusions[], newEngagement:true, risks[], reversible, unknowns[]}], recommendedOrderRefs[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro y Antonio; sin compromiso ni ampliación de contrato.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E), tareas/runtime nativos (E); `sales.quote.calculate` (A) solo referencia.
- **GAP:** `ContinuityOptions`; coste ausente; disponibilidad no confirmada; mezcla con contrato vigente.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y Alfonso; Documentos con versión; decisión humana explícita.

## M-10-5 · Preparar propuesta adicional
- **Objetivo:** propuesta independiente separando contrato original y nuevo alcance (A2 y similares).
- **Cadena:** 1) `[L E]` `ContinuityOptions`, `OfferDraft` original, `CommercialTerms` vigentes y `ScopeLimit` (condicionales); `[D A]` crea referencia de encargo nueva (`engagementRef` nuevo) y excluye expresamente lo ya contratado; sin mezclar partidas ni condiciones del contrato original; 2) `[S E/A] preparar-propuesta-piloto` (`recall_memory→llm_generate→save_artifact→prepare_email`) adaptado a `AdditionalOffer` versión `offer@v(n)` con `parentEngagementRef`; 3) `[K A] sales.quote.calculate` 1.0.0 solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; si falta ⇒ sin cifra o `blocked`; 4) `[P E] save_artifact` propuesta independiente; sin enviar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A), `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `sales.quote.calculate` (A), `vm.propuesta` (A) borrador sandbox, `files.ts` (E).
- **GAP:** `AdditionalOffer`; alcance solapado; precio sin snapshot; referencia de encargo reutilizada.
- **Handoffs/UX/bitácora:** a Antonio, Juan y Alfonso; Documentos con versión; Chat explica por qué es independiente.

## M-10-6 · Coordinar aceptación
- **Objetivo:** estado de negociación registrando decisión sin confundir interés con venta (A2, I, L).
- **Cadena:** 1) `[L E]` `AdditionalOffer`, `AcceptanceRecord`, `AdvanceCondition`, hilos de correo y `ReviewOptions` (condicionales); `[D A]` solo es aceptación una manifestación explícita vinculada a la versión de la oferta; interés o "me parece bien" no es aceptación; 2) `[C A] llm_generate` `acceptance-status@v1` → `AcceptanceState{items[{engagementRef, offerRef, version, state:"interes"|"propuesta_enviada"|"aceptada"|"rechazada"|"pendiente", acceptanceRef?, evidenceRefs[], advanceState, nextStep, unknowns[]}]}`; 3) `[P E] save_artifact` estado de negociación; aceptación no es cobro.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A) versión; `conciliacion-mensual` (E) referencia.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); Kernel/aprobaciones (E) referencia.
- **GAP:** `AcceptanceState`; correo ambiguo; versión caducada; interés tomado como aceptación.
- **Handoffs/UX/bitácora:** a Antonio, Juan y LAIA; Documentos con evidencia; LAIA registra solo aceptación explícita.

## M-10-7 · Explorar referencias
- **Objetivo:** registro de permiso solicitando autorización específica para recomendaciones.
- **Cadena:** 1) `[L E]` `ClientMap`, `SatisfactionRequest`/respuestas, `DeliveryProofs` y `ConsentRecord` (condicionales); `[D A]` identifica clientes con entrega acreditada y experiencia positiva documentada, sin presionar; permiso específico por cliente, canal y tipo (nombre, logo, testimonio, caso); 2) `[C A] llm_generate` `reference-permission-request@v1` → `ReferencePermissionRequest{requestRef, clientRef, engagementRef, scopeRequested["nombre"|"logo"|"testimonio"|"caso"], channel, draftRef, evidenceRefs[], status:"propuesto"|"enviado"|"concedido"|"denegado", consentRef?, unknowns[]}`; 3) `[A A]` borrador `prepare_email` y envío separado con recibo; `[P E] save_artifact` registro de permiso; negativa se respeta y bloquea uso.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` (E/A) si canal y permiso.
- **Capacidades:** `prepare_email` (E), Gmail (E condicional), `files.ts` (E).
- **GAP:** `ReferencePermissionRequest`; permiso genérico; revocación; incentivo prohibido.
- **Handoffs/UX/bitácora:** a Ana, Carla, Juan y LAIA; Documentos con permiso; LAIA registra consentimiento, no recomendación.

## M-10-8 · Mantener captación externa
- **Objetivo:** cartera equilibrada abriendo nuevos lotes y revisando pipeline (M, N y otros) sin descuidar clientes actuales.
- **Cadena:** 1) `[L E]` `MatureOpportunity`, `QualifiedPortfolio`, `OfferDraft` y `/api/agent/tasks` (condicionales); `[D A]` separa captación nueva de ampliación; prioriza por actividad, permiso y capacidad; excluye baja; 2) `[S E] investigar-leads` vía `service.execute` sobre hasta 50 `leadRefs` aceptadas → `LEAD_FICHA_V1`; `[S E/A] revisar-pipeline` (`query_business→llm_generate→save_artifact`) con agregado determinista; 3) `[C A] llm_generate` `balanced-pipeline@v1` → `BalancedPipeline{asOf, newBusiness[{opportunityRef, state, nextStep, evidenceRefs[], unknowns[]}], expansionsRefs[], batches[{batchRef, done, partial, waiting}], balanceNotes}`; 4) `[P E] save_artifact` cartera equilibrada; lotes como tareas nativas con idempotencia y checkpoint.
- **SOPs nativos:** `investigar-leads` (E), `revisar-pipeline` (E/A), `follow-up-3-dias` (E/A).
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), `prepare_email` (E) borrador.
- **GAP:** `BalancedPipeline`; lote incompleto; ampliación desplaza captación; respuesta incierta no se repite.
- **Handoffs/UX/bitácora:** a LAIA, Ana y Pedro; Task Planner cartera; LAIA conecta sin cuello de botella.

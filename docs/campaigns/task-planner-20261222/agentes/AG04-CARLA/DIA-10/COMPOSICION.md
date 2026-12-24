# Carla — descomposición técnica granular D10

Ventana D10 (08:00–16:50), ocho sprints originales. Fuente [DIA-10 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-10.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-10.md` y dirección D10. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, redes, publicaciones y proveedores.

## C-10-1 · Leer entregas y necesidades autorizadas
- **Objetivo:** contexto de cliente con entregas y necesidades autorizadas, sin datos fuera de permiso.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `AuthorizedClientMap`, `DeliveryPackage`, `UsageOrientation` y permisos de uso (condicionales); `[D A]` incluye solo información autorizada; retira datos personales y notas internas; separa entregado de aceptado; 2) `[C A] llm_generate` `client-context@v1` → `ClientContext{clients[{clientRef, engagements[{engagementRef, delivered:boolean, accepted:boolean, needRefs[], authorizedInfoRefs[]}], permissionRefs[], gaps[], unknowns[]}], limits[]}`; 3) `[P E] save_artifact` contexto de cliente; sin permiso no entra.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `revisar-pipeline` (E) formato.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); conectores (E condicionales).
- **GAP:** `ClientContext`; dato sin minimizar; entrega sin aceptación; permiso genérico.
- **Handoffs/UX/bitácora:** a Ana, Marcos y Juan; Documentos con permiso; LAIA separa entregado de aceptado.

## C-10-2 · Preparar recursos de orientación
- **Objetivo:** guías de uso amables y breves que ayuden a aprovechar lo entregado.
- **Cadena:** 1) `[L E]` `ClientContext`, `UsageGuide`, `UsageOrientation`, `SectorDemo` y `BrandResource` (condicionales); `[D A]` adapta lenguaje al cliente, comprueba claims y derechos, no amplía alcance; 2) `[C A] llm_generate` `orientation-resource@v1` → `OrientationResource{items[{itemRef, engagementRef, version, format:"guia"|"video"|"carrusel"|"texto", contentRef, claimRefs[], evidenceRefs[], limits[], status:"draft"|"blocked"}], unknowns[]}`; 3) `[K A] video_preview` 1.1.0 y `branding.compile-design-tokens` como familias candidatas; 4) `[P E] save_artifact` guías de uso; sin publicar.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) manual breve; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `video_preview` 1.1.0 (A), `branding.compile-design-tokens` (E/A), `files.ts` (E).
- **GAP:** `OrientationResource`; promesa de resultado; dato de cliente sin permiso; recurso sin revisión.
- **Handoffs/UX/bitácora:** a Ana, Pedro y Juan; Documentos con versión; LAIA registra recurso.

## C-10-3 · Detectar dudas posteriores a entrega
- **Objetivo:** preguntas acreditadas detectando dudas posteriores a la entrega (p. ej. seguimiento del formulario de C).
- **Cadena:** 1) `[L E]` `InboundItem`, `CommunityTimeline`, `QuestionMap` y hilos de correo (condicionales); `[D A]` agrupa dudas reales por encargo y canal con fuente y fecha; retira datos personales; distingue duda de incidencia; 2) `[C A] llm_generate` `post-delivery-questions@v1` → `PostDeliveryQuestions{items[{questionRef, engagementRef?, channelRef, text, sourceRefs[], receivedAt?, topic, kind:"duda"|"incidencia"|"mejora", evidenceRefs[], unknowns[]}], patterns[], gaps[]}`; 3) `[P E] save_artifact` preguntas acreditadas; sin mensaje real no hay pregunta.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** conectores (E condicionales), `files.ts` (E), RAG (E).
- **GAP:** `PostDeliveryQuestions`; canal no conectado; duda sin remitente; incidencia disfrazada de duda.
- **Handoffs/UX/bitácora:** a Pedro, Juan y Ana; Documentos con fuentes; LAIA separa duda de incidencia.

## C-10-4 · Derivar incidencias a Pedro y Juan
- **Objetivo:** seguimiento derivando incidencias a Pedro (técnico) y Juan (documental) sin mezclar con ampliaciones.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `PostDeliveryQuestions`, `DeliveredReview`, `IncidentMap` y `ScopeLimit` (condicionales); `[D A]` clasifica incidencia: error dentro de alcance contratado ⇒ soporte; mejora fuera de alcance ⇒ propuesta a Marcos; no cambia alcance; 2) `[C A] llm_generate` `incident-referral@v1` → `IncidentReferral{items[{referralRef, engagementRef, kind:"soporte_contratado"|"mejora_fuera_alcance"|"documental", toRef:"Pedro"|"Juan"|"Marcos", description, evidenceRefs[], inScope, nextStep, status:"propuesto"|"enviado"|"atendido"}], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro, Juan o Marcos por tareas nativas; sin reparar por cuenta propia.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `revisar-pipeline` (E) formato.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); sin tocar sistemas.
- **GAP:** `IncidentReferral`; incidencia sin evidencia; alcance dudoso; handoff sin responsable.
- **Handoffs/UX/bitácora:** a Pedro, Juan y Marcos; Task Planner seguimiento; LAIA registra handoff.

## C-10-5 · Preparar solicitud de feedback voluntario
- **Objetivo:** borrador sin incentivo de solicitud de feedback voluntario.
- **Cadena:** 1) `[L E]` `ClientContext`, `DeliveryProofs`, `SatisfactionRequest`, `ConsentRecord` y `UsageRights` (condicionales); `[D A]` verifica permiso, canal y baja; limita a clientes con entrega pertinente; excluye incentivos, urgencia artificial y preguntas sesgadas; 2) `[C A] llm_generate` `voluntary-feedback@v1` → `VoluntaryFeedback{draftRef, clientRef, engagementRef, channel, text, voluntaryNote, noIncentive:true, consentRefs[], status:"draft"|"blocked", unknowns[]}`; 3) `[A A]` `prepare_email` y `vm.whatsapp-reply-prepare` solo borrador; envío separado con recibo y una sola vez; `[P E] save_artifact` borrador sin incentivo.
- **SOPs nativos:** `follow-up-3-dias` (E/A) elegibilidad; `primer-contacto` (E/A) si canal y permiso; `verificar-base-contacto` (E/A).
- **Capacidades:** `prepare_email` (E), `vm.whatsapp-reply-prepare` (E), conectores (E condicionales).
- **GAP:** `VoluntaryFeedback`; incentivo encubierto; reenvío; cliente sin permiso.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; bandeja con borrador; LAIA solo registra envío o respuesta confirmada.

## C-10-6 · Registrar permiso específico de recomendación
- **Objetivo:** consentimiento o negativa del permiso específico de recomendación, sin asumir concesión.
- **Cadena:** 1) `[L E]` `ReferencePermissionRequest`, respuestas del cliente, `ConsentRecord` y `CasePermission` (condicionales); `[D A]` registra permiso por tipo (nombre, logo, testimonio, caso), canal, cliente y fecha; negativa registrada como `denegado` y bloquea uso; permiso verbal ⇒ `pendiente`; revocación anulable; 2) `[C A] llm_generate` `reference-consent@v1` → `ReferenceConsent{clientRef, assetRef?, scope[], channels[], decision:"concedido"|"denegado"|"pendiente", consentRef?, decidedAt?, recordRef, restrictions[], expiry?, unknowns[]}`; 3) `[P E]` + `files.ts` `[P A]` registro de consentimiento en Files y handoff a Juan, Ana y LAIA; sin usar referencia sin permiso escrito.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` no se ejecuta.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); Kernel/aprobaciones (E) referencia.
- **GAP:** `ReferenceConsent`; permiso verbal; revocación; referencia antigua sin revalidar.
- **Handoffs/UX/bitácora:** a Juan, Ana y LAIA; Documentos con consentimiento; LAIA registra consentimiento o negativa.

## C-10-7 · Coordinar continuidad con Marcos y Ana
- **Objetivo:** recursos pertinentes para continuidad coordinados con Marcos y Ana (A2, I, K), sin presión.
- **Cadena:** 1) `[L E]` `AuthorizedClientMap`, `ComplementaryMaterial`, `ReferenceConsent`, `ContinuityOptions` y `UsageOrientation` (condicionales); `[D A]` empareja cliente, material autorizado y canal permitido; excluye referencias sin consentimiento; verifica ventana permitida; 2) `[C A] llm_generate` `continuity-resources@v1` → `ContinuityResources{items[{itemRef, clientRef?, materialRef, version, permittedScope[], channelRef, approvalRef?, draftRef?, state:"listo"|"pendiente"|"bloqueado", limits[]}], gaps[]}`; 3) `[P E] save_artifact` recursos pertinentes; sin enviar ni publicar.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` (E/A) si canal y permiso.
- **Capacidades:** `files.ts` (E), `redes-package.ts` (E) manifiesto, `vm.social-post-prepare` (E).
- **GAP:** `ContinuityResources`; material sin permiso; canal no permitido; versión desactualizada.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Juan; Documentos con estado; LAIA no confunde recurso con enviado.

## C-10-8 · Mantener consultas nuevas y comunidad
- **Objetivo:** actividad real atendiendo consultas nuevas y comunidad sin descuidar clientes existentes.
- **Cadena:** 1) `[L E]` `InboundItem`, `CommunityTimeline`, `ContinuityTriage`, `ContinuityRisk`, `CampaignState` y `RelationshipsContinuity`/`CommunityRefresh` (condicionales); `[D A]` separa consultas nuevas de seguimiento de clientes; excluye baja/oposición; fuera de disponibilidad se prepara para el momento permitido; 2) `[C A] llm_generate` `activity-real@v1` → `ActivityReal{asOf, newInquiries[{inquiryRef, channelRef, status, nextStep, evidenceRefs[]}], existingClients[{clientRef, status, pendingRefs[], nextStep}], communityActivity[{communityRef, status, evidenceRefs[]}], blockers[], unknowns[]}`; 3) `[P E] save_artifact` actividad real + `[P A]` handoff a Marcos, Ana y LAIA; sin crear oportunidades sin interés explícito.
- **SOPs nativos:** `follow-up-3-dias` (E/A) borrador; `primer-contacto` (E/A) si canal y permiso.
- **Capacidades:** conectores (E condicionales), `vm.whatsapp-reply-prepare` (E), `vm.social-post-prepare` (E).
- **GAP:** `ActivityReal`; canal no conectado; consulta sin consentimiento; evaluación D10 y corte LAIA; propuesta D11 sin iniciar.
- **Handoffs/UX/bitácora:** a LAIA, Marcos y Ana; Documentos con estado; LAIA mantiene continuidad con cursor.

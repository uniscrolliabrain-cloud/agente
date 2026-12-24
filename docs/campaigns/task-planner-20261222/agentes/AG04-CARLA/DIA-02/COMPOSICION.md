# Carla — descomposición técnica granular D02

Ventana D02 (08:00–16:50), ocho sprints originales. Fuente [DIA-02 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-02.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-02.md` y dirección D02. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, redes y proveedores.

## C-02-1 · Leer consultas entrantes autorizadas
- **Objetivo:** leer consultas entrantes autorizadas por los canales conectados y deduplicarlas.
- **Cadena:** 1) `[L E] read_mail_thread`/lectura de canales propios y conectores (Gmail/WhatsApp/redes, condicionales E) → `messageRefs[]`; `[D A]` deduplica por id de mensaje e hilo y comprueba autorización por cuenta; 2) `[C A] llm_generate` `inbound-read@v1` → `InboundItem{threadRef, channel, accountRef, receivedAt, textRef, mediaRefs[], unknowns[]}`; 3) `[P E] save_artifact` bandeja deduplicada; si falta acceso, registra ausencia y señal alternativa.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** `vm.whatsapp-reply-prepare` (E) solo borrador; conectores (E condicionales); `files.ts` (E).
- **GAP:** `InboundItem`; cuenta no conectada; sin datos privados innecesarios; no asumir red social real.
- **Handoffs/UX/bitácora:** bandeja con canal y estado; a Ana para patrones; LAIA no confunde lectura con respuesta.

## C-02-2 · Clasificar orientación, interés y oposición
- **Objetivo:** prioridades y exclusiones: clasificar consultas y respetar negativas.
- **Cadena:** 1) `[L E]` `InboundItem` y estado de conversación por hilo; 2) `[C A] llm_generate` `conversation-classify@v1` → `ConversationClass{threadRef, category:"orientacion"|"interes"|"objecion"|"incidencia"|"oposicion", evidenceRefs[], confidence, exclusion, unknowns[]}`; 3) `[D A]` oposición explícita prevalece y crea exclusión vigente por destinatario/canal; incidencia se deriva a Pedro, interés a Marcos, pregunta recurrente a Juan; 4) `[P E] save_artifact` prioridades y exclusiones.
- **SOPs nativos:** `verificar-base-contacto` (E/A) por handoff si hay duda; `follow-up-3-dias` (E) solo si elegible.
- **Capacidades:** RAG (E) descriptivo; ninguna de perfilado sensible.
- **GAP:** `ConversationClass`; exclusión debe propagarse a cualquier borrador; no declarar intención de compra.
- **Handoffs/UX/bitácora:** a Marcos (interés), Pedro (incidencia), Juan (pregunta); bandeja con estado y motivo.

## C-02-3 · Preparar preguntas sobre reservas y presupuestos
- **Objetivo:** guiones de conversación para orientar sobre reservas y presupuestos sin prometer.
- **Cadena:** 1) `[L E] recall_memory` conocimiento autorizado (Juan/RAG) y `DemoEvidence`/`OfferDraft` (condicionales); `[D A]` valida que cada dato tiene fuente; 2) `[C A] llm_generate` `conversation-guide@v1` → `ConversationGuide{threadRef, topic, questions[], knownFactsRefs[], unknowns[], ctaLowCommitment, status:"draft"|"blocked"}`; 3) `[P E] save_artifact` guion; lo no verificado se convierte en pregunta, no en afirmación.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `primer-contacto` (E/A) patrón de borrador.
- **Capacidades:** RAG (E); `marketing_segment_audience` (A) no necesario; sin envío.
- **GAP:** `ConversationGuide`; datos de reserva/precio no inventados; requiere respuesta técnica de Pedro si procede.
- **Handoffs/UX/bitácora:** a Marcos y Pedro; guion con estado; LAIA registra preparación, no conversación.

## C-02-4 · Adaptar demostraciones a audiencia
- **Objetivo:** recursos por canal a partir de demostraciones de Pedro/Ana, con derechos.
- **Cadena:** 1) `[L E]` `demoRef`, `ScriptSpec` y activos autorizados (condicionales); `[D A]` comprueba versión, derecho y duración; 2) `[C A] llm_generate` `clip-spec@v1` → `ClipSpec{clipRef, demoRef, version, targetChannel, durationLimit, scenes[], captionsRef?, rightsRefs[], claimRefs[], approvalState}`; 3) `[K A] video_preview` 1.1.0 y `motion.behavior.compile`/`vm.social-post-prepare` como familias candidatas; 4) `[P E] save_artifact` recursos por canal con recibo y `reviewRequired`; sin publicación.
- **SOPs nativos:** `auditar-web-lead` no; `plan-implementacion-piloto` (E) referencia.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (E/A), `branding.compile-design-tokens` (A).
- **GAP:** `ClipSpec`; demo sin recibo; canal no autorizado; etiqueta sintética; sin publicación.
- **Handoffs/UX/bitácora:** a Ana y Pedro; aprobación de uso por Alfonso; recurso privado versionado.

## C-02-5 · Preparar respuestas precisas sin prometer
- **Objetivo:** borradores vinculados a evidencia que respondan con precisión sin promesas ni consentimiento implícito.
- **Cadena:** 1) `[L E]` hilo/conocimiento autorizado, exclusión vigente y `ContactDraft`; 2) `[C A] llm_generate` `reliable-reply@v1` → `ConversationDraft{threadRef, channel, category, draft, policyRefs[], permissionCheckRef, status:"draft"|"blocked"}`; 3) `[S E/A] vm.whatsapp-reply-prepare` (`message`, `tone`, salida `category/draft/note`) para canal WhatsApp; 4) `[D A]` valida claims, ausencia de promesa y permiso; si negativa vigente → `blocked`; `[P E] save_artifact`.
- **SOPs nativos:** `primer-contacto` (E/A) patrón; `verificar-base-contacto` (E/A) cuando aplique; `follow-up-3-dias` solo si elegible.
- **Capacidades:** `vm.whatsapp-reply-prepare` (E, no envía), conectores (E condicionales).
- **GAP:** `ConversationDraft`; respuesta precisa puede requerir `TechnicalResponse` de Pedro; incertidumbre de envío no se reintenta.
- **Handoffs/UX/bitácora:** a Juan (base de contacto) y Pedro (técnica); estado borrador/bloqueado; LAIA solo registra recibo confirmado.

## C-02-6 · Derivar interés comercial a Marcos
- **Objetivo:** handoff con contexto de interés comercial a Marcos; no oportunidad cualificada ni venta.
- **Cadena:** 1) `[L E]` `ConversationClass` con `interes` y evidencia del hilo; `[D A]` deduplica por contacto/hilo y marca `permissionStatus`; 2) `[C A] llm_generate` `commercial-handoff@v1` → `CommercialSignal{signalRef, leadHint?, sourceRef, topic, observedAt, permissionStatus, unknowns[], recommendedHandoff}`; 3) `[P E] save_artifact` + handoff a Marcos con refs, estado y criterio; si permiso dudoso ⇒ handoff a Juan primero.
- **SOPs nativos:** `verificar-base-contacto` (E/A) por handoff; `primer-contacto` no se ejecuta.
- **Capacidades:** ninguna de envío; `task-board-read.ts`/eventos (E) como hechos.
- **GAP:** `CommercialSignal`; no crear lead aceptado; no crear CRM paralelo; contexto contradictorio se marca.
- **Handoffs/UX/bitácora:** a Marcos y Juan; bandeja de derivaciones con estado `pendiente`/`revisada`/`descartada`.

## C-02-7 · Consolidar preguntas recurrentes con Pedro y Juan
- **Objetivo:** FAQ candidata con fuente y límites, sin activar conocimiento.
- **Cadena:** 1) `[L E]` `QuestionMap` de Ana, `ConversationClass` y fuentes de Juan (condicionales); `[D A]` agrupa preguntas equivalentes y deduplica por tema; 2) `[C A] llm_generate` `faq-candidate@v1` → `FaqCandidate{faqRef, question, answerDraft, sourceRefs[], jurisdiction?, limitations[], reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` FAQ candidata; toda respuesta queda pendiente de revisión de Juan y decisión si es SOP.
- **SOPs nativos:** ninguno activa RAG/SOP; COG/RAG (N) referencia documental; `resumen-negocio` no.
- **Capacidades:** RAG (E, descriptivo), `files.ts` (E).
- **GAP:** `FaqCandidate`; pregunta duplicada; fuente revocada; no sustituir asesoría ni activar tarjetas.
- **Handoffs/UX/bitácora:** a Pedro y Juan; cola de conocimiento con fuente y estado; propuesta de aprendizaje separada.

## C-02-8 · Revisar continuidad y respetar negativas
- **Objetivo:** próximas acciones elegibles; revisar continuidad y respetar negativas antes de cualquier efecto.
- **Cadena:** 1) `[L E]` hilos, exclusiones vigentes y `FollowUpDraft`/`ConversationDraft`; `[D A]` comprueba negativa vigente, permiso, límite por destinatario y actividad reciente; oposición excluye nuevas acciones; 2) `[C A] llm_generate` `continuity-review@v1` → `ContinuityDecision{threadRef, eligible:boolean, reasonRefs[], nextAction?, blockedBy?, unknowns[]}`; 3) `[P E] save_artifact` próximas acciones elegibles; `[A A]` envío es operación separada con recibo único; no usar `redes-package.ts` aquí.
- **SOPs nativos:** `follow-up-3-dias` (E/A), worker `seguimiento-leads` (E), `verificar-base-contacto` (E/A).
- **Capacidades:** conectores (E condicionales); sin publicación ni reenvío automático.
- **GAP:** `ContinuityDecision`; negativa precedente prevalece sobre cualquier plantilla; reconciliación de envío incierto.
- **Handoffs/UX/bitácora:** a Marcos/Juan; estado por hilo; evaluación D02 y corte LAIA con cursor y sin spam.

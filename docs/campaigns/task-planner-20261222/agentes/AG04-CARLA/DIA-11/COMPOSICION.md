# Carla — descomposición técnica granular D11

Ventana D11 (08:00–16:50), ocho sprints originales. Fuente [DIA-11 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-11.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-11.md` y dirección D11 (reputación y continuidad; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; A2 es una ampliación ficticia.

## C-11-1 · 08:00–08:50 · Recuperar preguntas sobre productividad y atención
- **Objetivo:** temas fundamentados de preguntas reales sobre productividad y atención.
- **Cadena:** 1) `[L E] recall_memory`/RAG, `query_business` (Ventas), `QuestionMap` y conversaciones comunitarias autorizadas (condicionales); `[D A]` agrupa y deduplica por tema con refs; separa pregunta registrada de tema supuesto; sin fuente no hay tema; 2) `[C A] llm_generate` `community-questions@v1` → `RecurringQuestionMap{mapRef, period, themes[{themeRef, questionRefs[], sourceRefs[], audience, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` temas fundamentados; sin métrica fabricada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `/api/company` (E), `files.ts` (E).
- **GAP:** `RecurringQuestionMap`; fuente comunitaria no autorizada; frecuencia sin denominador; tema tomado como tendencia.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; Documentos con periodo; LAIA separa tema de señal comercial.

## C-11-2 · 09:00–09:50 · Relacionar visión humanista y necesidad económica
- **Objetivo:** línea editorial que relaciona visión humanista y necesidad económica.
- **Cadena:** 1) `[L E]` RAG, `query_business` (núcleo empresarial), `OfferKnowledgeCard` y `RecurringQuestionMap` (condicionales); `[D A]` exige que cada vínculo entre valor humanista y necesidad económica tenga fuente y límite; no convierte correlación en promesa de retorno; 2) `[C A] llm_generate` `editorial-line@v1` → `EditorialLine{lineRef, version, principles[], links[{linkRef, humanValue, businessNeed, sourceRefs[], limits[]}], excludedClaims[], unknowns[]}`; 3) `[P E] save_artifact` línea editorial; sin publicar.
- **SOPs nativos:** `resumen-negocio` (E) formato; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** RAG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `EditorialLine`; promesa económica; principio sin fuente; línea editorial tomada como posicionamiento oficial.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; Documentos con versión; LAIA contrasta valor y necesidad con evidencia.

## C-11-3 · 10:00–10:50 · Investigar afirmaciones y fuentes
- **Objetivo:** notas verificables investigando afirmaciones y fuentes.
- **Cadena:** 1) `[L E] read_web`/búsqueda y Files sobre `EditorialLine`, `RecurringQuestionMap` y `SourceRegistry` (condicionales); `[D A]` exige URL, fecha de consulta y extracto por nota; descarta afirmaciones sin fuente verificable; 2) `[C A] llm_generate` `research-notes@v1` → `SourcedNotes{notesRef, lineRef, notes[{noteRef, claim, sourceRefs[{url, consultedAt, excerptRef}], confidence, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` notas verificables; sin cita no hay afirmación.
- **SOPs nativos:** `auditar-web-lead` (E/A) patrón de `read_web → llm_generate → save_artifact`.
- **Capacidades:** `read_web` (E), `files.ts` (E), `save_artifact` (E); sin crawler ni sondeo.
- **GAP:** `SourcedNotes`; fuente no verificable; cita sin fecha; generalización sin dato.
- **Handoffs/UX/bitácora:** a Ana y LAIA; Documentos con fuentes; LAIA relaciona nota con afirmación.

## C-11-4 · 11:00–11:50 · Preparar explicaciones extensas
- **Objetivo:** artículos revisables con explicaciones extensas y marca aplicada.
- **Cadena:** 1) `[L E]` `EditorialLine`, `SourcedNotes`, `OfferKnowledgeCard` y `BrandingTokens` (condicionales); `[D A]` exige fuente por afirmación; prohíbe cifras no acreditadas y promesas; marca lo que requiere revisión de Pedro; 2) `[C A] llm_generate` `article-draft@v1` → `ArticleDraft{articleRef, version, lineRefs[], title, bodyRef, claimRefs[], sourceRefs[], audience, status:\"borrador\"|\"en_revision\", reviewRequired:true, unknowns[]}`; 3) `[K E] branding.compile-design-tokens` solo con marca aprobada; 4) `[P E] save_artifact` artículos revisables; sin publicar.
- **SOPs nativos:** `resumen-negocio` (E) formato narrativo; `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** `branding.compile-design-tokens` (E), `files.ts` (E), `marketing_segment_audience` (A, con snapshot y aprobación).
- **GAP:** `ArticleDraft`; paleta inventada; afirmación sin fuente; artículo tomado como publicado.
- **Handoffs/UX/bitácora:** a Ana, Pedro y LAIA; Documentos con versión; LAIA contrasta afirmación con evidencia.

## C-11-5 · 12:00–12:50 · Crear vídeos y demos precisas con Pedro
- **Objetivo:** activos educativos creando vídeos y demos precisas con Pedro.
- **Cadena:** 1) `[L E]` `EducationalDemo` de Pedro, `ArticleDraft`, `BrandingTokens` y `PermissionScope` (condicionales); `[D A]` fija versión y hash de la demo origen; solo datos sintéticos o material permitido; sincroniza guion con el artículo; 2) `[K E] video_preview` 1.1.0 con identidad, claim, aprobación y at-most-once, `reviewRequired`; `[K E] motion.behavior.compile` para piezas de movimiento con activos autorizados; si falta claim o aprobación ⇒ `blocked`; 3) `[C A] llm_generate` `educational-asset@v1` → `EducationalAsset{assetRef, version, hash, sourceDemoRef, kind:\"video\"|\"demo\", fidelityChecks[], approvalRef?, status, unknowns[]}`; 4) `[P E] save_artifact` activos educativos; sin publicar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; ninguno genera vídeo.
- **Capacidades:** `video_preview` (E), `motion.behavior.compile` (E), `webstudio.artifact.inspect` (E), `vm.social-post-prepare` (A).
- **GAP:** `EducationalAsset`; dato real en demo; vídeo sin identidad o claim; fidelidad no comprobada.
- **Handoffs/UX/bitácora:** a Pedro, Ana y LAIA; Documentos con hash y estado; LAIA comprueba ausencia de identidad.

## C-11-6 · 13:00–13:50 · Adaptar conversaciones y formatos con Ana
- **Objetivo:** variantes adaptando conversaciones y formatos con Ana.
- **Cadena:** 1) `[L E]` `ContentFamily` de Ana, `ArticleDraft`, `EducationalAsset` y `PermissionScope` (condicionales); `[D A]` deriva variantes de la misma versión aprobada; una variante no amplía el permiso del original ni el canal; 2) `[K E] redes-package.ts` prepara variantes con hashes y `approvalId`; variante final exige `redesC8`; `vm.social-post-prepare` (A) prepara borrador sandbox con `reviewRequired`; preparar no publica; 3) `[C A] llm_generate` `variant-set@v1` → `VariantSet{setRef, baseRef, version, variants[{variantRef, channel, format, hash, permissionRef, approvalRef?, status:\"borrador\"|\"preparado\"|\"aprobado\"}], unknowns[]}`; 4) `[A A]` publicación solo con aprobación explícita y recibo; `[P E] save_artifact` variantes.
- **SOPs nativos:** `plan-implementacion-piloto` (E) plan; ninguno publica.
- **Capacidades:** `redes-package.ts` (E), `vm.social-post-prepare` (A), `video_preview` (E).
- **GAP:** `VariantSet`; variante final sin `redesC8`; canal no permitido; publicación sin aprobación.
- **Handoffs/UX/bitácora:** a Ana, Juan y LAIA; Documentos con hash y estado; LAIA registra variante preparada distinta de publicada.

## C-11-7 · 15:00–15:50 · Preparar respuestas a dudas reales
- **Objetivo:** borradores de respuesta a dudas reales de comunidad, listos para revisión.
- **Cadena:** 1) `[L E] recall_memory`/RAG, Redes, `QuestionMap`, `SourcedNotes` y conversaciones autorizadas (condicionales); `[D A]` solo responde a dudas registradas; verifica canal, consentimiento y baja; sin respuesta automática; 2) `[C A] llm_generate` `reply-draft@v1` → `ReplyDraft{draftRef, questionRef, channel, threadRef?, bodyRef, sourceRefs[], limits[], reviewRequired:true, unknowns[]}`; 3) `[A A]` borrador por `vm.whatsapp-reply-prepare`/`vm.social-post-prepare` (sandbox) y envío separado con aprobación y recibo; `[P E] save_artifact` borradores; sin envío no autorizado.
- **SOPs nativos:** `primer-contacto` (E/A) si hay canal y permiso; `follow-up-3-dias` (E) solo con elegibilidad.
- **Capacidades:** `vm.whatsapp-reply-prepare` (E), `vm.social-post-prepare` (A), Gmail/WhatsApp (E condicionales), `prepare_email` (E).
- **GAP:** `ReplyDraft`; duda supuesta; respuesta por canal no permitido; promesa en la respuesta.
- **Handoffs/UX/bitácora:** a Ana y LAIA; bandeja con estado; LAIA registra duda real y respuesta pendiente.

## C-11-8 · 16:00–16:50 · Trasladar necesidades nuevas al equipo
- **Objetivo:** señales comerciales trasladando necesidades nuevas al equipo.
- **Cadena:** 1) `[L E]` PG, tareas nativas, `QuestionMap`, conversaciones autorizadas y `CandidateOpportunity` de Ana (condicionales); `[D A]` agrupa necesidades no cubiertas; no crea encargo ni ampliación; marca si ya existe oportunidad; 2) `[C A] llm_generate` `commercial-signal@v1` → `CandidateOpportunity{signalRef, themeRefs[], sourceRefs[], needSummary, existingOfferRefs[], status:\"candidata\"|\"ya_cubierta\", ownerSuggestion, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos y Ana; sin propuesta ni compromiso.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `preparar-propuesta-piloto` (E) no se ejecuta.
- **Capacidades:** PG (E), tareas nativas (E), `files.ts` (E).
- **GAP:** `CandidateOpportunity`; señal tomada como cliente; solape con oferta existente; dato privado en el traslado.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con estado; LAIA separa señal de oportunidad.

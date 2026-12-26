# Ana — descomposición técnica granular D11

Ventana D11 (08:00–16:50), ocho sprints originales. Fuente [DIA-11 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-11.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-11.md` y dirección D11 (reputación y continuidad; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; A2 es una ampliación ficticia.

## A-11-1 · 08:00–08:50 · Recuperar preguntas recurrentes del mercado
- **Objetivo:** temas fundamentados recuperando preguntas recurrentes reales.
- **Cadena:** 1) `[L E] recall_memory`/RAG, `query_business` (Ventas) y `QuestionMap` (condicionales); `[D A]` agrupa y deduplica por tema con refs; una pregunta sin fuente registrada no entra; separa consultas de clientes de hipótesis; 2) `[C A] llm_generate` `market-questions@v1` → `RecurringQuestionMap{mapRef, period, themes[{themeRef, questionRefs[], frequency, sourceRefs[], audience, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` temas fundamentados; sin métrica fabricada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón de lectura; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `/api/company` (E), `files.ts` (E).
- **GAP:** `RecurringQuestionMap`; frecuencia sin denominador; fuente no conectada; tema tomado como tendencia.
- **Handoffs/UX/bitácora:** a Pedro, Carla y LAIA; Documentos con periodo; LAIA separa tema observado de demanda.

## A-11-2 · 09:00–09:50 · Investigar situaciones frecuentes con fuentes
- **Objetivo:** notas verificables investigando situaciones frecuentes con fuentes.
- **Cadena:** 1) `[L E] read_web`/búsqueda y Files sobre `RecurringQuestionMap` y `SourceRegistry` (condicionales); `[D A]` exige URL, fecha de consulta y extracto por nota; descarta fuentes no verificables o duplicadas; 2) `[C A] llm_generate` `research-notes@v1` → `SourcedNotes{notesRef, questionRefs[], notes[{noteRef, claim, sourceRefs[{url, consultedAt, excerptRef}], confidence, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` notas verificables; sin cita no hay afirmación.
- **SOPs nativos:** `auditar-web-lead` (E/A) patrón de `read_web → llm_generate → save_artifact`.
- **Capacidades:** `read_web` (E), `files.ts` (E), `save_artifact` (E); sin crawler ni sondeo.
- **GAP:** `SourcedNotes`; fuente caducada; cita sin fecha; resumen que extrapola.
- **Handoffs/UX/bitácora:** a Pedro, Carla y LAIA; Documentos con fuentes; LAIA relaciona nota con pregunta.

## A-11-3 · 10:00–10:50 · Redactar explicación empresarial profunda
- **Objetivo:** artículo revisable con explicación empresarial profunda.
- **Cadena:** 1) `[L E]` `RecurringQuestionMap`, `SourcedNotes`, `OfferKnowledgeCard` y `TechnicalClaimsBrief` (condicionales); `[D A]` exige fuente por afirmación; prohíbe cifras no acreditadas y promesas; marca lo que requiere revisión de Pedro; 2) `[C A] llm_generate` `article-draft@v1` → `ArticleDraft{articleRef, version, themeRefs[], title, bodyRef, claimRefs[], sourceRefs[], audience, status:\"borrador\"|\"en_revision\", reviewRequired:true, unknowns[]}`; 3) `[P E] save_artifact` artículo revisable; sin publicar.
- **SOPs nativos:** `resumen-negocio` (E) formato narrativo; `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** `files.ts` (E), `save_artifact` (E), `marketing_segment_audience` (A) solo con snapshot, permiso y aprobación.
- **GAP:** `ArticleDraft`; afirmación sin fuente; promesa de resultado; artículo tomado como publicado.
- **Handoffs/UX/bitácora:** a Pedro, Carla y LAIA; Documentos con versión; LAIA contrasta afirmación con evidencia.

## A-11-4 · 11:00–11:50 · Crear demostración educativa precisa
- **Objetivo:** demo comprobada coordinando con Pedro una demostración educativa precisa.
- **Cadena:** 1) `[L E]` `EducationalDemo` de Pedro, `ArticleDraft`, `SourcedNotes` y `PermissionScope` (condicionales); `[D A]` fija versión y hash de la demo de Pedro; solo usa datos sintéticos; sincroniza pasos con el artículo; 2) `[K E/A]` `webstudio.artifact.inspect` sobre `web_artifact` aprobado (límite 32768) y `video_preview` (E) si hay pieza visual; si falta aprobación ⇒ `blocked`; 3) `[C A] llm_generate` `demo-education@v1` → `EducationalDemo{demoRef, version, sourceDemoRef, synthetic:true, steps[], assetRefs[], excludedClaims[], reviewRequired:true, unknowns[]}`; 4) `[P E] save_artifact` demo comprobada; sin publicar.
- **SOPs nativos:** `auditar-web-lead` (E/A) patrón; `plan-implementacion-piloto` (E) pasos.
- **Capacidades:** `webstudio.artifact.inspect` (E), `webstudio.audit.html` (E), `motion.behavior.compile` (E).
- **GAP:** `EducationalDemo`; demo desincronizada de Pedro; dato real en demo; artefacto sin hash.
- **Handoffs/UX/bitácora:** a Pedro, Carla y LAIA; Documentos con versión; LAIA comprueba ausencia de identidad.

## A-11-5 · 12:00–12:50 · Adaptar a vídeo y publicación con Carla
- **Objetivo:** familia multiformato adaptando a vídeo y publicación con Carla.
- **Cadena:** 1) `[L E]` `EducationalDemo`, `ArticleDraft`, `BrandingTokens` y `PermissionScope` (condicionales); `[D A]` deriva variantes de la misma versión aprobada; una variante no amplía el permiso del original; 2) `[K E] video_preview` 1.1.0 con identidad, claim, aprobación y at-most-once; `[K E] redes-package.ts` prepara variantes con hashes y `approvalId`; la variante final exige `redesC8`; preparar no publica; 3) `[C A] llm_generate` `multiformat-family@v1` → `ContentFamily{familyRef, baseRef, version, pieces[{pieceRef, kind, hash, channel, permissionRef, approvalRef?, status:\"borrador\"|\"preparado\"|\"aprobado\"}], unknowns[]}`; 4) `[A A]` publicación solo con aprobación explícita y recibo; `[P E] save_artifact` familia.
- **SOPs nativos:** `plan-implementacion-piloto` (E) plan; ninguno publica.
- **Capacidades:** `video_preview` (E), `redes-package.ts` (E), `branding.compile-design-tokens` (E), `vm.social-post-prepare` (A) sandbox.
- **GAP:** `ContentFamily`; pieza publicada sin aprobación; variante final sin `redesC8`; canal no permitido.
- **Handoffs/UX/bitácora:** a Carla, Juan y LAIA; Documentos con hash y estado; LAIA registra pieza preparada distinta de publicada.

## A-11-6 · 13:00–13:50 · Convertir preguntas en recursos comerciales
- **Objetivo:** kit de Marcos convirtiendo preguntas reales en recursos comerciales.
- **Cadena:** 1) `[L E]` `RecurringQuestionMap`, `SourcedNotes`, `ArticleDraft`, `OfferKnowledgeCard` y `TechnicalClaimsBrief` (condicionales); `[D A]` asigna cada recurso a una pregunta registrada y a una oferta; sin promesa ni cifra sin fuente; 2) `[C A] llm_generate` `commercial-kit@v1` → `CommercialKit{kitRef, version, items[{itemRef, questionRef, offerRef, format, bodyRef, sourceRefs[], limits[]}], unknowns[]}`; 3) `[K E] branding.compile-design-tokens` solo con marca aprobada; 4) `[P E] save_artifact` + `[P A]` handoff a Marcos; sin enviar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A) patrón de borrador; `resumen-negocio` (E) formato.
- **Capacidades:** `branding.compile-design-tokens` (E), `files.ts` (E), `marketing_segment_audience` (A, con aprobación).
- **GAP:** `CommercialKit`; recurso sin pregunta real; oferta fuera de catálogo; marca sin aprobación.
- **Handoffs/UX/bitácora:** a Marcos, Carla y LAIA; Documentos con versión; LAIA relaciona recurso con pregunta y oferta.

## A-11-7 · 15:00–15:50 · Revisar afirmaciones y permisos
- **Objetivo:** checklist de publicación revisando afirmaciones y permisos con Juan.
- **Cadena:** 1) `[L E]` `ContentFamily`, `CommercialKit`, `PermissionScope`, `PublicationPermission` y `SourceRegistry` (condicionales); `[D A]` por pieza: afirmación con fuente, permiso vigente por canal, ausencia de datos identificables y aprobación; sin permiso ⇒ demostración genérica; 2) `[C A] llm_generate` `publication-check@v1` → `PublicationChecklist{checklistRef, pieceRef, version, checks[{checkRef, kind, status:\"ok\"|\"bloqueado\"|\"pendiente\", evidenceRef}], decisionNeeded, approvalRef?, unknowns[]}`; 3) `[P E] save_artifact` checklist + `[P A]` handoff a Juan y Carla; sin permiso no hay publicación.
- **SOPs nativos:** `verificar-base-contacto` (E/A) patrón de contraste; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), `ask_user` (E) para aprobación; Kernel/aprobaciones nativas (E).
- **GAP:** `PublicationChecklist`; permiso caducado; afirmación sin fuente; checklist tomada como publicación.
- **Handoffs/UX/bitácora:** a Juan, Carla y LAIA; Documentos con estado; LAIA marca pieza bloqueada por permiso.

## A-11-8 · 16:00–16:50 · Trasladar necesidades nuevas al equipo
- **Objetivo:** oportunidades candidatas trasladando necesidades nuevas al equipo.
- **Cadena:** 1) `[L E]` PG, tareas nativas, `QuestionMap`, `IntakeItem` y `RecurringQuestionMap` (condicionales); `[D A]` agrupa necesidades no cubiertas por el catálogo; no crea encargo ni ampliación; marca si ya existe oportunidad; 2) `[C A] llm_generate` `opportunity-signal@v1` → `CandidateOpportunity{signalRef, themeRefs[], sourceRefs[], needSummary, existingOfferRefs[], status:\"candidata\"|\"ya_cubierta\", ownerSuggestion, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos; sin propuesta ni compromiso.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `preparar-propuesta-piloto` (E) no se ejecuta.
- **Capacidades:** PG (E), tareas nativas (E), `files.ts` (E).
- **GAP:** `CandidateOpportunity`; señal tomada como cliente; solape con oferta existente; sin responsable.
- **Handoffs/UX/bitácora:** a Marcos, Carla y LAIA; Documentos con estado; LAIA separa señal de oportunidad.

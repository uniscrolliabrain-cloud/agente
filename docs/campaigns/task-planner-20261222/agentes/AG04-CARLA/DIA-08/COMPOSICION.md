# Carla — descomposición técnica granular D08

Ventana D08 (08:00–16:50), ocho sprints originales. Fuente [DIA-08 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-08.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-08.md` y dirección D08. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, redes, publicaciones y proveedores.

## C-08-1 · Actualizar mapa de comunidades
- **Objetivo:** prioridades actualizadas del mapa de comunidades según actividad y reglas reales.
- **Cadena:** 1) `[L E] query_business`/lectura de canales y `RelationMap`, `CommunityContext`, `CommunityMeasure` y `LeadFeedback` (condicionales); `[D A]` actualiza actividad, reglas y pertinencia; separa cambio observado de suposición; retira datos personales; 2) `[C A] llm_generate` `community-refresh@v1` → `CommunityRefresh{asOf, communities[{communityRef, status, activityRefs[], ruleRefs[], fitHypothesis, contactAllowed:boolean|"unknown", priorities[], unknowns[]}], dropped[], gaps[]}`; 3) `[P E] save_artifact` prioridades; presencia pública no es permiso.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` no busca.
- **Capacidades:** conectores (E condicionales), Google Places (E condicional), `files.ts` (E).
- **GAP:** `CommunityRefresh`; regla no disponible; fuente no conectada; actividad sin fecha.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; Documentos con fuentes; sin contacto.

## C-08-2 · Preparar series según interés observado
- **Objetivo:** briefs de series ajustados al interés observado en la comunidad.
- **Cadena:** 1) `[L E]` `CommunityRefresh`, `NeedsMap`, `ReceptionSignals`, `QuestionMap` y `UnderservedNeed` (condicionales); `[D A]` prioriza temas por preguntas y respuestas observadas; sin generalizar desde anécdotas; 2) `[C A] llm_generate` `series-brief@v1` → `SeriesBrief{briefRef, communityRefs[], topicNeedRefs[], evidenceRefs[], audienceNotes, formatProposal[], claimRefs[], limits[], unknowns[]}`; 3) `[P E] save_artifact` briefs; interés observado no es demanda de compra.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `primer-contacto` no.
- **Capacidades:** RAG (E), `marketing_segment_audience` (A condicional), `files.ts` (E).
- **GAP:** `SeriesBrief`; muestra pequeña; necesidad duplicada; tema no permitido.
- **Handoffs/UX/bitácora:** a Ana y Juan; Documentos con fuentes y límites; LAIA separa interés de oportunidad.

## C-08-3 · Adaptar idea a vídeo, carrusel y texto
- **Objetivo:** familia multiformato con adaptación de una idea a vídeo, carrusel y texto.
- **Cadena:** 1) `[L E]` `SeriesBrief`, `ContentFamily`, `CampaignAsset` y `BrandResource` (condicionales); `[D A]` comprueba coherencia de claims entre formatos, duración y etiqueta sintética; 2) `[C A] llm_generate` `multiformat-family@v1` → `MultiFormatFamily{familyRef, ideaRef, variants[{variantRef, format:"video"|"carrusel"|"texto", textDraftRef, mediaRefs[], durationLimit, claimRefs[], rightsRefs[], status:"draft"|"blocked"}], unknowns[], approvalNeeded}`; 3) `[K A] video_preview` 1.1.0, `motion.behavior.compile`, `vm.social-post-prepare`, `vm.gmb-post-prepare`, `branding.compile-design-tokens` como familias candidatas; IAMotion (N/A) no asumido; 4) `[P E] save_artifact` familia multiformato; sin publicar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `auditar-web-lead` no.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `branding.compile-design-tokens` (A).
- **GAP:** `MultiFormatFamily`; IAMotion sin contrato observado; claim distinto entre formatos; activo sin derecho.
- **Handoffs/UX/bitácora:** a Ana, Juan y Pedro; Documentos con versión; LAIA registra artefactos.

## C-08-4 · Revisar derechos y calidad por variante
- **Objetivo:** checklist de derechos y calidad revisada por variante con Juan.
- **Cadena:** 1) `[L E]` `MultiFormatFamily`, `UsageRights`, `QualityCheck`, `AssetInventory` y `PublicationRights` (condicionales); `[D A]` comprueba por variante: versión, derecho vigente, revisión de claim, accesibilidad/claridad y ausencia de datos privados; 2) `[K E/A] webstudio.artifact.inspect` sobre artefacto web aprobado si aplica; `[C A] llm_generate` `variant-checklist@v1` → `VariantChecklist{items[{variantRef, version, checks[{checkRef, result:"ok"|"falla"|"unknown", evidenceRef}], rightsRefs[], blockers[], reviewerRef, readyForApproval:boolean}]}`; 3) `[P E] save_artifact` + handoff a Juan y Alfonso; checklist completa no es aprobación.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `auditar-web-lead` (E/A) si hay web pública.
- **Capacidades:** `webstudio.artifact.inspect` (E/A), `files.ts` (E), RAG (E) descriptivo.
- **GAP:** `VariantChecklist`; derecho caducado; calidad no certificada sin herramienta real; revisión humana pendiente.
- **Handoffs/UX/bitácora:** a Juan, Ana y Alfonso; Documentos con estado; LAIA no confunde revisado con publicado.

## C-08-5 · Coordinar campaña con Ana
- **Objetivo:** cola de distribución coordinada con Ana, solo con versiones aprobadas.
- **Cadena:** 1) `[L E]` `VariantChecklist`, `CampaignState`, `ReviewOptions`, `DistributionVariant` y `EventProposal` (condicionales); `[D A]` verifica aprobación por variante y canal, y ventana permitida (fuera de disponibilidad se prepara para el siguiente momento permitido); 2) `[C A] llm_generate` `distribution-queue@v1` → `DistributionQueue{items[{itemRef, variantRef, version, channelRef, approvalRef?, windowRef?, state:"aprobado"|"pendiente"|"bloqueado", blockingReasons[]}], scheduleNotes, unknowns[]}`; 3) `[P E] save_artifact` cola de distribución; sin publicar.
- **SOPs nativos:** `agendar-discovery-call` (E/A) si hay evento; `verificar-base-contacto` (E/A).
- **Capacidades:** `redes-package.ts` (E) manifiesto, `vm.social-post-prepare` (E), Calendar (E condicional); sin publicación propia.
- **GAP:** `DistributionQueue`; aprobación ausente; canal no conectado; ventana no permitida.
- **Handoffs/UX/bitácora:** a Ana, Juan y LAIA; Documentos con estado; LAIA no confunde cola con publicado.

## C-08-6 · Coordinar consultas con Marcos
- **Objetivo:** handoffs de consultas coordinados con Marcos sin convertir relación en venta.
- **Cadena:** 1) `[L E]` `InboundItem`, `RelationHandoff`, `LeadHandoff` y `MatureOpportunity` (condicionales); `[D A]` verifica interés explícito, consentimiento y baja; separa consulta de comunidad y oportunidad comercial; 2) `[C A] llm_generate` `inquiry-handoff@v1` → `InquiryHandoff{items[{handoffRef, inquiryRef, sourceRefs[], interestEvidenceRefs[], consentRefs[], handoffState, nextStep, unknowns[]}]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos por tareas nativas; sin crear oportunidad sin evidencia.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** tareas/runtime nativos (E), conectores (E condicionales), `files.ts` (E).
- **GAP:** `InquiryHandoff`; interés supuesto; consentimiento ausente; relación contada como venta.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con evidencia; LAIA no suma relaciones como ventas.

## C-08-7 · Publicar solo versiones autorizadas
- **Objetivo:** recibos reconciliables de publicaciones solo de versiones autorizadas.
- **Cadena:** 1) `[L E]` `DistributionQueue`, `PublicationRights` y orden/consentimiento de publicación (condicionales); `[D A]` por variante exige versión aprobada, derecho vigente y canal autorizado; si falta cualquiera ⇒ no se publica y queda `bloqueado`; 2) `[P A]` preparación de envío o programación por canal solo con aprobación registrada; `[A E/A]` publicación efectiva mediante conector autorizado cuando exista y esté concedido (E condicional; no asumido); recibo único por operación con clave idempotente; 3) `[C A] llm_generate` `publish-receipt@v1` → `PublishReceipt{publicationRef, variantRef, version, channelRef, operatorRef, requestedAt, result:"confirmado"|"incierto"|"fallido", externalId?, evidenceRefs[], unknowns[]}`; 4) `[D E/A]` resultado incierto se reconcilia antes de repetir; `[P E] save_artifact` recibos reconciliables; sin recibo no se declara publicado.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` no.
- **Capacidades:** conectores (E condicionales), `redes-package.ts` (E, `redesC8` para variante final), tareas/runtime nativos (E).
- **GAP:** `PublishReceipt`; conector no concedido; recibo incierto; publicación externa no reconciliada.
- **Handoffs/UX/bitácora:** a LAIA, Ana y Juan; Documentos con recibo; LAIA registra solo publicado confirmado.

## C-08-8 · Evaluar canales y profundizar relaciones
- **Objetivo:** hipótesis revisadas evaluando canales y profundizando relaciones sin invadir.
- **Cadena:** 1) `[L E]` `CommunityMeasure`, `LeadFeedback`, `InquiryHandoff`, `PublishReceipt` y `CommunityEconomics` (condicionales); `[D A]` compara canales con denominadores y cobertura, separa alcance, conversación y contribución; marca muestra pequeña; 2) `[C A] llm_generate` `channel-hypothesis@v1` → `ChannelHypotheses{periodRef, findings[], hypotheses[{hypRef, channelRefs[], evidenceRefs[], revisable:true, risks[], unknowns[], nextStep}], limits[], approvalNeeded}`; 3) `[P E] save_artifact` hipótesis revisadas; sin prometer retorno ni publicar.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin analítica nueva.
- **GAP:** `ChannelHypotheses`; atribución insuficiente; muestra pequeña; evaluación D08 y corte LAIA; propuesta D09 sin iniciar.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; Documentos con fuentes y desconocidos.

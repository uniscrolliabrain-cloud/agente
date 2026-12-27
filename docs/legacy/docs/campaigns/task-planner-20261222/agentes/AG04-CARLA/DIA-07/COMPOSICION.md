# Carla — descomposición técnica granular D07

Ventana D07 (08:00–16:50), ocho sprints originales. Fuente [DIA-07 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-07.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-07.md` y dirección D07. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, redes, publicaciones y proveedores.

## C-07-1 · Reconstruir publicaciones y conversaciones
- **Objetivo:** cronología real de publicaciones y conversaciones de la semana.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre publicaciones, `PublishReceipt`, `InboundItem`, `CommunityReceipt` y `ActivityRead` (condicionales); `[D A]` ordena por fecha y canal, deduplica por id de mensaje/publicación y marca huecos; sin recibo de publicación queda `pending`; 2) `[C A] llm_generate` `community-timeline@v1` → `CommunityTimeline{periodRef, events[{at, channel, kind, ref, receiptRef?, confirmed, evidenceRef}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` cronología real; conversación ≠ publicación.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** conectores (E condicionales), `files.ts` (E); sin proveedor social asumido.
- **GAP:** `CommunityTimeline`; canal no conectado; publicación sin recibo; mensaje duplicado.
- **Handoffs/UX/bitácora:** a Ana, Juan y LAIA; Documentos con evidencia; LAIA usa hechos confirmados.

## C-07-2 · Extraer preguntas y temas repetidos
- **Objetivo:** mapa de necesidades con preguntas y temas repetidos.
- **Cadena:** 1) `[L E]` `CommunityTimeline`, `QuestionMap`, `UnderservedNeed` y conocimiento autorizado (condicionales); `[D A]` agrupa preguntas equivalentes, cuenta repeticiones y retira datos personales; 2) `[C A] llm_generate` `needs-map@v1` → `NeedsMap{periodRef, needs[{needRef, theme, questionRefs[], occurrences, sourceRefs[], evidenceRefs[], needType:"pregunta"|"objecion"|"tema", unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` mapa de necesidades; repetición en canal propio no es demanda de mercado.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E), `files.ts` (E); sin perfilado sensible.
- **GAP:** `NeedsMap`; duplicados semánticos; canal no conectado; muestra no representativa.
- **Handoffs/UX/bitácora:** a Ana, Marcos y Juan; Documentos con fuentes; LAIA separa necesidad de oferta.

## C-07-3 · Medir alcance, relación y contribución por separado
- **Objetivo:** indicadores reales que separan alcance, relación y contribución.
- **Cadena:** 1) `[L E]` `CommunityTimeline`, `FormatComparison`, `ActivityRead` y participaciones (condicionales); `[D A]` calcula por formato: alcance, conversaciones útiles, respuestas y contribuciones (participación en comunidad), cada uno con denominador y cobertura; interacción ≠ conversación útil; 2) `[C A] llm_generate` `community-measure@v1` → `CommunityMeasure{periodRef, byFormat[{format, reach?, interactions?, conversations?, contributions?, denominators, coverage, unknowns[]}], limits[]}`; 3) `[P E] save_artifact` indicadores reales; sin métrica si no hay fuente.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cálculos; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E); sin analítica nueva; Antonio valida coste.
- **GAP:** `CommunityMeasure`; alcance sin fuente; contribución sin denominador; atribución a ventas prohibida.
- **Handoffs/UX/bitácora:** a Ana, Antonio y LAIA; Documentos con definiciones; sin declarar ganador con muestra insuficiente.

## C-07-4 · Revisar calidad de leads con Marcos
- **Objetivo:** feedback comercial sobre calidad de leads derivados de comunidad.
- **Cadena:** 1) `[L E]` `RelationHandoff`, `MatureOpportunity`, `IntentSignals` y `LossAnalysis` de Marcos (condicionales); `[D A]` empareja por `handoffRef` y estado comercial; separa interés real de cortesía; 2) `[C A] llm_generate` `lead-feedback@v1` → `LeadFeedback{periodRef, leads[{leadRef, handoffRef?, state, qualityObservation, evidenceRefs[], unknowns[]}], patterns[], limits[]}`; 3) `[P E] save_artifact` feedback comercial; relación no es venta; muestra pequeña se marca.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `preparar-propuesta-piloto` no.
- **Capacidades:** `files.ts` (E), RAG (E); sin CRM universal.
- **GAP:** `LeadFeedback`; handoff sin referencia; estado comercial sin recibo; calidad no medida.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Juan; Documentos con evidencia; LAIA separa relación de oportunidad.

## C-07-5 · Contrastar costes con Antonio
- **Objetivo:** economía observada contrastando costes de comunidad con Antonio.
- **Cadena:** 1) `[L E]` `CommunityMeasure`, `ChannelCost`, `DistributionCost` y gasto autorizado (condicionales); `[D A]` calcula coste atribuible por canal solo con gasto y atribución documentados; si no ⇒ `unknown`; moneda explícita; la aritmética es de Antonio; 2) `[C A] llm_generate` `community-economics@v1` → `CommunityEconomics{periodRef, channels[{channelRef, spend?, currency?, attribution:"comprobada"|"parcial"|"insuficiente", costPerConversation?, costPerContribution?, assumptions[], unknowns[]}], limits[]}`; 3) `[P E] save_artifact` economía observada; coincidencia temporal no es prueba.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `files.ts` (E).
- **GAP:** `CommunityEconomics`; atribución insuficiente; coste sin fuente; gasto no aprobado.
- **Handoffs/UX/bitácora:** a Antonio, Ana y Alfonso; Documentos con estado de atribución; sin afirmar retorno real.

## C-07-6 · Preparar segunda ola con Ana
- **Objetivo:** activos nuevos para la segunda ola preparados con Ana (K, L, M).
- **Cadena:** 1) `[L E]` `NeedsMap`, `CampaignCandidate`, `ContentFamily`, `UsageRights` y `BrandResource` (condicionales); `[D A]` orienta cada material a una necesidad observada; comprueba derechos y claims; 2) `[C A] llm_generate` `creative-batch@v1` → `CreativeBatch{batchRef, candidates[{assetRef, version, needRefs[], format, textDraftRef, mediaRefs[], claimRefs[], rightsRefs[], status:"draft"|"blocked"}], unknowns[], approvalNeeded}`; 3) `[K A] video_preview` 1.1.0, `vm.social-post-prepare`, `vm.gmb-post-prepare` y `redes-package.ts` como familias candidatas; 4) `[P E] save_artifact` activos nuevos; sin publicar ni programar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `auditar-web-lead` no.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `branding.compile-design-tokens` (A).
- **GAP:** `CreativeBatch`; necesidad no observada; activo sin derecho; etiqueta sintética; aprobación por Alfonso.
- **Handoffs/UX/bitácora:** a Ana, Marcos y Juan; Documentos con versión; LAIA registra artefactos.

## C-07-7 · Consolidar aprendizajes con Juan
- **Objetivo:** fichas candidatas de aprendizaje de comunidad con Juan.
- **Cadena:** 1) `[L E]` `NeedsMap`, `LeadFeedback`, `CommunityEconomics`, `QuestionMap` y `UsageRights` (condicionales); `[D A]` agrupa aprendizajes con evidencia repetida, retira datos privados y secretos; 2) `[C A] llm_generate` `knowledge-card@v1` → `KnowledgeCard{docRef?, kind:"aprendizaje"|"pregunta"|"pauta"|"limite", title, body, sourceSegments[], evidenceRefs[], limits[], reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` + handoff a Juan; nunca se activa RAG.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin registro de capacidad.
- **GAP:** `KnowledgeCard`; anécdota tomada como patrón; dato privado; revisión humana pendiente.
- **Handoffs/UX/bitácora:** a Juan y LAIA; Documentos con estado; LAIA separa candidato de activo.

## C-07-8 · Atender pendientes y elevar bloqueos a LAIA
- **Objetivo:** continuidad y decisiones atendiendo pendientes y elevando bloqueos a LAIA.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `ContinuityTriage`, `ContinuityRisk`, `InboundItem` y aprobaciones pendientes (condicionales); `[D A]` identifica bloqueos reales, dependencias y pendientes de aprobación; no cancela ni reintenta ciegos; 2) `[C A] llm_generate` `community-escalation@v1` → `CommunityEscalation{items[{itemRef, kind:"bloqueo"|"dependencia"|"aprobacion"|"pendiente", scope, evidenceRefs[], ownerRef, nextAction, blocking:boolean}], continuityRefs[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA y responsables; fuera de disponibilidad se prepara para el momento permitido.
- **SOPs nativos:** `follow-up-3-dias` (E/A) borrador; `primer-contacto` (E/A) si canal y permiso.
- **Capacidades:** tareas/runtime nativos (E), conectores (E condicionales), `vm.whatsapp-reply-prepare` (E).
- **GAP:** `CommunityEscalation`; bloqueo sin evidencia; aprobación verbal; evaluación D07 y corte LAIA; propuesta D08 sin iniciar.
- **Handoffs/UX/bitácora:** a LAIA, Marcos y Ana; Task Planner bloqueos; LAIA mantiene continuidad con cursor.

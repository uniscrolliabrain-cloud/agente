# Carla — descomposición técnica granular D05

Ventana D05 (08:00–16:50), ocho sprints originales. Fuente [DIA-05 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-05.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-05.md` y dirección D05. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, redes y proveedores.

## C-05-1 · Leer actividad y respuestas reales
- **Objetivo:** datos con cobertura de actividad y respuestas reales en canales propios.
- **Cadena:** 1) `[L E] query_business`/lectura de canales y `save_artifact` de `InboundItem`/`CommunityReceipt` (condicionales); `[D A]` normaliza canal, fecha, periodo, deduplica por id de mensaje y calcula cobertura; ausencia de dato ⇒ ausencia, no cero ficticio; 2) `[C A] llm_generate` `activity-read@v1` → `ActivityRead{periodRef, sourceRefs[], counts[{channel, metric, value?, coverage, unknowns[]}], accessLimits[]}`; 3) `[P E] save_artifact` datos con cobertura.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** conectores (E condicionales), `files.ts` (E); sin proveedor social asumido.
- **GAP:** `ActivityRead`; cuenta no conectada; denominadores ausentes; dato personal innecesario.
- **Handoffs/UX/bitácora:** a Ana y LAIA; Analítica con fuente y cobertura; LAIA no inventa métricas.

## C-05-2 · Comparar formatos y calidad de conversación
- **Objetivo:** métricas con denominadores por formato y calidad de conversación.
- **Cadena:** 1) `[L E]` `ActivityRead` y `ConversationClass` (condicionales); `[D A]` compara formatos y categorías con denominadores y cobertura; denominador cero ⇒ `unknown`; interacción no es conversación útil; 2) `[C A] llm_generate` `format-compare@v1` → `FormatComparison{periodRef, groups[{format, counts, rates?, unknowns[]}], limitations[], evidenceRefs[]}`; 3) `[P E] save_artifact` métricas con denominadores.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cálculos; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de analítica nueva; `files.ts` (E).
- **GAP:** `FormatComparison`; muestra insuficiente; cambio de definición; atribución a ventas prohibida.
- **Handoffs/UX/bitácora:** a Ana y Marcos; Documentos con definiciones; sin declarar ganador con muestra insuficiente.

## C-05-3 · Identificar necesidades poco atendidas
- **Objetivo:** hipótesis sobre necesidades poco atendidas en conversaciones y mercado.
- **Cadena:** 1) `[L E]` `QuestionMap`, `FaqCandidate`, `InterestContext` y conocimiento autorizado (Juan/RAG, condicionales); `[D A]` agrupa preguntas equivalentes y detecta huecos sin afirmar demanda; 2) `[C A] llm_generate` `underserved-need@v1` → `UnderservedNeed{needRef, questionRefs[], evidenceRefs[], hypothesis, gaps[], unknowns[], testProposal}`; 3) `[P E] save_artifact` hipótesis; etiqueta explícita hipótesis; sin perfilado sensible.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E), `Clientes` (E) lectura; `marketing_segment_audience` (A condicional).
- **GAP:** `UnderservedNeed`; fuente revocada; pregunta duplicada; hipótesis no es necesidad probada.
- **Handoffs/UX/bitácora:** a Ana, Marcos y Juan; Documentos con fuentes y desconocidos.

## C-05-4 · Crear series educativas
- **Objetivo:** activos versionados de series educativas con derechos y claims.
- **Cadena:** 1) `[L E]` `SeriesBrief`, `ProblemSynthesis` y `UsageRights` (condicionales); `[D A]` comprueba derechos, claims, duración y límites de canal; 2) `[C A] llm_generate` `educational-series@v1` → `EducationalSeries{seriesKey, problemRef, variants[{variantRef, format, durationLimit, textRef, mediaRefs[], limits, status}], rightsRefs[], claimRefs[], approvalState}`; 3) `[K A] video_preview` 1.1.0 / `motion.behavior.compile` / `vm.social-post-prepare` / `vm.gmb-post-prepare` como familias candidatas (recibo, `reviewRequired`, at-most-once); 4) `[P E] save_artifact` activos versionados; sin publicación.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `auditar-web-lead` no.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `branding.compile-design-tokens` (A).
- **GAP:** `EducationalSeries`; activo sin derecho; etiqueta sintética; sin publicar; aprobación por Alfonso.
- **Handoffs/UX/bitácora:** a Ana y Pedro; Documentos con versión; LAIA registra artefactos.

## C-05-5 · Crear respuestas a objeciones
- **Objetivo:** recursos revisables que respondan objeciones con evidencia.
- **Cadena:** 1) `[L E]` `ObjectionMatrix`, `TechnicalResponse`, `FaqCandidate` y conocimiento autorizado (condicionales); `[D A]` valida fuente por objeción y ausencia de promesas; 2) `[C A] llm_generate` `objection-resource@v1` → `ObjectionResource{objectionRef, answerDraft, sourceRefs[], proofRefs[], channel, limitations[], unknowns[], status:"draft"|"blocked"}`; 3) `[K E/A] vm.social-post-prepare`/`vm.whatsapp-reply-prepare` solo preparación; 4) `[P E] save_artifact` recursos revisables; objeción técnica requiere Pedro; económica Antonio.
- **SOPs nativos:** `primer-contacto` (E/A) patrón; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `vm.whatsapp-reply-prepare` (E), `vm.social-post-prepare` (E), RAG (E).
- **GAP:** `ObjectionResource`; respuesta con promesa; fuente caducada; sin envío.
- **Handoffs/UX/bitácora:** a Ana, Pedro, Antonio y Juan; Documentos con estado; LAIA no confunde borrador con enviado.

## C-05-6 · Preparar participación comunitaria
- **Objetivo:** propuestas legítimas de participación en comunidades, sin presión ni incentivos.
- **Cadena:** 1) `[L E]` `CommunityMap`, `ChannelBrief` y reglas del canal (condicionales); `[D A]` verifica reglas, pertenencia declarada y ausencia de incentivo condicionado; 2) `[C A] llm_generate` `community-proposal@v1` → `CommunityProposal{communityKey, sourceRef, rulesRef, contribution, valueForMembers, authorRef, permissionNotes[], unknowns[], status:"draft"|"blocked"}`; 3) `[P E] save_artifact` propuestas legítimas; sin publicar ni contactar.
- **SOPs nativos:** `primer-contacto` (E/A) solo si hay canal y permiso; `verificar-base-contacto` (E/A) si duda.
- **Capacidades:** `files.ts` (E), RAG (E); conectores comunitarios no asumidos.
- **GAP:** `CommunityProposal`; regla no disponible; incentivo prohibido; dato sensible.
- **Handoffs/UX/bitácora:** a Ana y Juan; estado borrador/bloqueado; LAIA registra propuesta.

## C-05-7 · Contrastar oportunidades con Marcos y precisión con Pedro
- **Objetivo:** correcciones y handoffs: contrastar oportunidades con Marcos y precisión con Pedro.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `IntentSignals`, `ResourceMatch` y `TechnicalResponse` (condicionales); `[D A]` enlaza afirmación con evidencia y detecta imprecisión técnica o comercial; 2) `[C A] llm_generate` `collaboration-check@v1` → `CollaborationCheck{itemRef, toRef, correction?, evidenceRefs[], unknownRefs[], status:"pending"|"reviewed"|"resolved"}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos/Pedro; no inventa respuesta ni corrección sin fuente.
- **SOPs nativos:** `plan-implementacion-piloto` (E) spec de referencia; `revisar-pipeline` no.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), RAG (E).
- **GAP:** `CollaborationCheck`; hecho sin fuente; dato privado; corrección sin verificación.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Juan; Documentos con estado; LAIA registra handoff.

## C-05-8 · Revisar escala y calidad con Ana
- **Objetivo:** experimentos siguientes a partir de escala y calidad revisadas con Ana.
- **Cadena:** 1) `[L E]` `FormatComparison`, `ActivityRead`, `QualityCheck` y `ContinuityOptions` de Ana (condicionales); `[D A]` prioriza por evidencia y coste, sin declarar ganador con muestra insuficiente; 2) `[C A] llm_generate` `scale-quality@v1` → `ScaleQuality{periodRef, findings[], unknowns[], proposals[{proposalRef, hypothesis, evidenceRefs[], costRefs[], riskRefs[], reversible}]}`; 3) `[P E] save_artifact` experimentos siguientes; sin lanzar campañas.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E); ninguna de gasto; approval de Alfonso para campañas.
- **GAP:** `ScaleQuality`; atribución insuficiente; coste ausente; evaluación D05 y corte LAIA; propuesta D06 sin iniciar.
- **Handoffs/UX/bitácora:** a Ana, Marcos, Antonio y Alfonso; propuestas con fuentes y desconocidos.

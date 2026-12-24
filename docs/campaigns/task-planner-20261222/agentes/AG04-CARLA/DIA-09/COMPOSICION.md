# Carla — descomposición técnica granular D09

Ventana D09 (08:00–16:50), ocho sprints originales. Fuente [DIA-09 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-09.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-09.md` y dirección D09. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, redes, publicaciones y proveedores.

## C-09-1 · Leer preguntas explícitas y contexto permitido
- **Objetivo:** señales con fuente desde preguntas explícitas y contexto permitido de comunidad.
- **Cadena:** 1) `[L E] query_business`/lectura de canales y `CommunityTimeline`, `QuestionMap`, `NeedsMap` y `CommunityContext` (condicionales); `[D A]` recoge solo preguntas explícitas en espacios permitidos; no infiere de perfiles ni conversaciones privadas; agrupa y cita fuente; 2) `[C A] llm_generate` `explicit-signals@v1` → `ExplicitSignals{periodRef, signals[{signalRef, question, channelRef, sourceRefs[], countsBasis, contextRuleRefs[], limits[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` señales con fuente; sin consentimiento no se usa.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E), conectores (E condicionales), `files.ts` (E); sin perfilado sensible.
- **GAP:** `ExplicitSignals`; canal no conectado; contexto privado; muestra pequeña.
- **Handoffs/UX/bitácora:** a Ana, Marcos y Juan; Documentos con fuentes; LAIA separa señal de necesidad probada.

## C-09-2 · Formular hipótesis sobre pérdida de consultas
- **Objetivo:** hipótesis no diagnósticas sobre por qué se pierden consultas (señal L: consultas perdidas).
- **Cadena:** 1) `[L E]` `ExplicitSignals`, `ConversationClass`, `CommunityMeasure`, `RelationHandoff` y `LossAnalysis` (condicionales); `[D A]` contrasta preguntas reales con fugas observadas (sin respuesta, respuesta tardía, fuera de horario, derivación fallida); marca hipótesis, no diagnóstico; 2) `[C A] llm_generate` `lost-inquiry-hypothesis@v1` → `LostInquiryHypotheses{hypotheses[{hypRef, leakStageRefs[], evidenceRefs[], hypothesis, confidence, verificationQuestions[], diagnostic:false, unknowns[]}], gaps[], limits[]}`; 3) `[P E] save_artifact` hipótesis no diagnósticas; sin afirmar causa sin prueba.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E), `files.ts` (E); sin analítica nueva.
- **GAP:** `LostInquiryHypotheses`; fuga no medida; atribución causal; muestra pequeña.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Juan; Documentos con límites; LAIA separa hipótesis de hecho.

## C-09-3 · Formular hipótesis sobre ausencias y reservas
- **Objetivo:** preguntas de descubrimiento sobre ausencias y reservas (L y K).
- **Cadena:** 1) `[L E]` `ExplicitSignals`, `BookingPaymentFlow`, `CustomerJourney`, `Calendar` (solo lectura de disponibilidad declarada) y `CommunityContext` (condicionales); `[D A]` relaciona ausencias/cancelaciones con posibles fricciones de reserva; marca vacíos de dato; 2) `[C A] llm_generate` `absence-hypothesis@v1` → `AbsenceHypotheses{hypotheses[{hypRef, kind:"ausencia"|"cancelacion"|"no_reserva", evidenceRefs[], hypothesis, verificationQuestions[], unknowns[]}], discoveryQuestions[{qRef, topic, forRoleRef, rationale}], limits[]}`; 3) `[P E] save_artifact` preguntas de descubrimiento; no diagnostica ni culpa al cliente.
- **SOPs nativos:** `agendar-discovery-call` (E/A) propuesta de sesión; `revisar-pipeline` (E) formato.
- **Capacidades:** RAG (E), Calendar (E condicional), `files.ts` (E).
- **GAP:** `AbsenceHypotheses`; dato de reservas no disponible; cancelación sin motivo; fricción supuesta.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Juan; Documentos con preguntas; LAIA registra hipótesis, no diagnóstico.

## C-09-4 · Preparar contenido de reconocimiento de problemas
- **Objetivo:** piezas educativas que reconozcan problemas reales sin revelar información privada.
- **Cadena:** 1) `[L E]` `ExplicitSignals`, `LostInquiryHypotheses`, `AbsenceHypotheses`, `DecisionMap`, `NeedsMap` y `UsageRights` (condicionales); `[D A]` convierte problemas reales en piezas educativas anónimas; retira clientes, cifras identificables y datos personales; 2) `[C A] llm_generate` `problem-content@v1` → `ProblemContent{assetRef, version, needRefs[], format:"video"|"carrusel"|"texto", text, claimRefs[], privacyChecks[], evidenceRefs[], limits[], status:"draft"|"blocked", approvalNeeded}`; 3) `[K A] video_preview` 1.1.0, `vm.social-post-prepare`, `vm.gmb-post-prepare`, `branding.compile-design-tokens` como familias candidatas; 4) `[P E] save_artifact` piezas educativas; sin publicar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `auditar-web-lead` no.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `branding.compile-design-tokens` (A).
- **GAP:** `ProblemContent`; información privada en ejemplo; claim sin fuente; etiqueta sintética ausente.
- **Handoffs/UX/bitácora:** a Ana, Pedro y Juan; Documentos con versión; LAIA registra pieza.

## C-09-5 · Contrastar ejemplos con Pedro
- **Objetivo:** precisión técnica de ejemplos y afirmaciones sobre problemas, contrastada con Pedro.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `ProblemContent`, `DemoAccuracy`, `TechnicalResponse`, `IntegralDemo` y `TechnicalBrief` (condicionales); `[D A]` empareja afirmación con límite técnico; lo no verificado se corrige o elimina; 2) `[C A] llm_generate` `example-accuracy@v1` → `ExampleAccuracy{items[{itemRef, assetRef, version, claim, evidenceRefs[], verification:"verificado"|"parcial"|"sin_prueba", correction, limits[]}], unknowns[]}`; 3) `[P E] save_artifact` precisión técnica + handoff a Pedro, Ana y Juan; sin prometer capacidad no comprobada.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia pública si aplica; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `webstudio.artifact.inspect` (E/A), `vm.audit-web` (E), `files.ts` (E).
- **GAP:** `ExampleAccuracy`; ejemplo sin prueba; demo privada no validada; versión desactualizada.
- **Handoffs/UX/bitácora:** a Pedro, Ana y Juan; Documentos con verificación; LAIA registra corrección.

## C-09-6 · Ajustar lenguaje con Ana
- **Objetivo:** variantes de lenguaje coherentes con la marca, ajustadas con Ana.
- **Cadena:** 1) `[L E]` `ProblemContent`, `BrandResource`, `ClosingKit`, `DiscoveryMessage` y `SectorVariant` (condicionales); `[D A]` comprueba tono, claims, derechos y ausencia de datos privados; 2) `[K A] branding.compile-design-tokens` (no inventa paleta), `vm.social-post-prepare`, `vm.gmb-post-prepare`; 3) `[C A] llm_generate` `language-variant@v1` → `LanguageVariant{variantRef, baseAssetRef, audienceRef, version, changes[], brandChecksRefs[], claimsRefs[], limits[], status:"draft"|"blocked"}`; 4) `[P E] save_artifact` variantes; sin publicar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `verificar-base-contacto` no.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `files.ts` (E).
- **GAP:** `LanguageVariant`; tono contradictorio con marca; paleta inventada; versión sin revisar.
- **Handoffs/UX/bitácora:** a Ana, Juan y LAIA; Documentos con versión; LAIA no confunde variante con publicado.

## C-09-7 · Transferir hipótesis a Marcos y Juan
- **Objetivo:** handoffs y conocimiento desde hipótesis de comunidad hacia Marcos y Juan (incluye prueba de alertas L).
- **Cadena:** 1) `[L E]` `LostInquiryHypotheses`, `AbsenceHypotheses`, `ExplicitSignals`, `ExampleAccuracy` y `KnowledgeCard` (condicionales); `[D A]` agrupa por hipótesis con evidencia, limita a lo observado y retira datos privados; 2) `[C A] llm_generate` `hypothesis-handoff@v1` → `HypothesisHandoff{handoffs[{handoffRef, toRef:"Marcos"|"Juan", hypRef, context, evidenceRefs[], limits[], requestRef?, status:"propuesto"|"enviado"|"recibido"}]} y `KnowledgeCard{kind:"hipotesis"|"pregunta"|"pauta", title, body, sourceSegments[], evidenceRefs[], limits[], status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos y Juan; sin activar RAG.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, tareas/runtime nativos (E), `files.ts` (E).
- **GAP:** `HypothesisHandoff`, `KnowledgeCard`; hipótesis sin pregunta de verificación; dato privado; revisión pendiente.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Documentos con estado; LAIA separa hipótesis de hecho.

## C-09-8 · Atender relaciones y explorar sectores nuevos
- **Objetivo:** continuidad atendiendo relaciones actuales y explorando sectores nuevos (N, O).
- **Cadena:** 1) `[L E]` `CommunityRefresh`, `InboundItem`, `RelationHandoff`, `ContinuityTriage`, `ContinuityRisk` y `ChannelHypotheses` (condicionales); `[D A]` separa atención de relaciones actuales de exploración; conserva pendientes y bloqueos; verifica permisos y ventana; 2) `[C A] llm_generate` `relationships-continuity@v1` → `RelationshipsContinuity{asOf, currentRelations[{relationRef, state, pendingRefs[], nextStep, evidenceRefs[]}], newSectorHypotheses[{hypRef, sectorRef, evidenceRefs[], unknowns[], nextStep}], blockers[], limits[]}`; 3) `[P E] save_artifact` continuidad + `[P A]` handoff a LAIA y Marcos; fuera de disponibilidad se prepara para el siguiente momento permitido; sin publicar.
- **SOPs nativos:** `follow-up-3-dias` (E/A) borrador; `primer-contacto` (E/A) si canal y permiso.
- **Capacidades:** conectores (E condicionales), `vm.whatsapp-reply-prepare` (E), `files.ts` (E); sin prospección no autorizada.
- **GAP:** `RelationshipsContinuity`; sector nuevo sin fuente; relación sin seguimiento; evaluación D09 y corte LAIA; propuesta D10 sin iniciar.
- **Handoffs/UX/bitácora:** a LAIA, Marcos y Ana; Documentos con estado; LAIA mantiene continuidad con cursor.

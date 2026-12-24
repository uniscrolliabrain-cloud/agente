# Carla — descomposición técnica granular D04

Ventana D04 (08:00–16:50), ocho sprints originales. Fuente [DIA-04 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-04.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-04.md` y dirección D04. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, redes y proveedores.

## C-04-1 · Consultar pruebas de Pedro
- **Objetivo:** evidencia disponible de pruebas de Pedro para comunicar con precisión.
- **Cadena:** 1) `[L E]` `files.ts`/`save_artifact` de `DeliverableReadiness`, `TestReceipt` y `DemoEvidence` (condicionales); `[D A]` verifica recibos y limita afirmaciones a evidencia; 2) `[C A] llm_generate` `evidence-for-comms@v1` → `CommsEvidence{engagementRef, allowedClaimsRefs[], evidenceRefs[], limitations[], unknowns[]}`; 3) `[P E] save_artifact` evidencia disponible; prueba sin recibo no se comunica como confirmada.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia si aplica; `revisar-pipeline` (E) patrón.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo.
- **GAP:** `CommsEvidence`; recibo parcial; dato privado; sin afirmar resultados.
- **Handoffs/UX/bitácora:** a Ana y Marcos; Documentos con evidencia y límites; LAIA separa prueba de aceptación.

## C-04-2 · Verificar permisos de casos con Juan
- **Objetivo:** derechos registrados para casos, testimonios y activos.
- **Cadena:** 1) `[L E]` `RightsChecklist`, `UsageRights` y `BrandResource` (condicionales); `[D A]` comprueba consentimiento, vigencia, canal y revocación; sin consentimiento ⇒ uso prohibido; 2) `[C A] llm_generate` `case-permissions@v1` → `CasePermission{caseRef, assetRefs[], consentRefs[], channels[], restrictions[], expiry?, status:"authorized"|"pending"|"denied", reviewRef?}`; 3) `[P E] save_artifact` derechos registrados; Juan verifica base y Alfonso aprueba.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte candidato; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin autoridad jurídica propia.
- **GAP:** `CasePermission`; permiso verbal; revocación; dato identificable.
- **Handoffs/UX/bitácora:** a Juan, Ana y Marcos; estado por activo; LAIA registra permiso solo con fuente.

## C-04-3 · Preparar demo general si no hay permiso
- **Objetivo:** ejemplo sintético cuando no existe permiso de caso real.
- **Cadena:** 1) `[D A]` datos sintéticos etiquetados y activos propios autorizados; 2) `[C A] llm_generate` `synthetic-demo@v1` → `SyntheticExample{exampleRef, scenarioRef, syntheticDataRefs[], scenes[], claimsAllowed[], claimRefs[], status:"draft"|"blocked"}`; 3) `[K A] motion.behavior.compile`, `video_preview` 1.1.0 y `branding.compile-design-tokens` como familias candidatas (recibo, `reviewRequired`, at-most-once); 4) `[P E] save_artifact` ejemplo sintético; sin publicación.
- **SOPs nativos:** `auditar-web-lead` no; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `branding.compile-design-tokens` (A).
- **GAP:** `SyntheticExample`; proveedor no asumido; claim prohibido; etiqueta sintética obligatoria.
- **Handoffs/UX/bitácora:** a Ana y Pedro; Documentos con versión; Alfonso aprueba uso.

## C-04-4 · Explicar solución en segundos
- **Objetivo:** piezas breves que expliquen la solución en segundos con marca y límites de canal.
- **Cadena:** 1) `[L E] recall_memory` oferta/problema/claims permitidos; `[D A]` comprueba duración, claim y derechos; 2) `[C A] llm_generate` `short-explainer@v1` → `ShortExplainer{pieceRef, problemRef, solutionRef, text, duration, channel, claimRefs[], rightsRefs[], status:"draft"|"blocked"}`; 3) `[K E/A] vm.social-post-prepare`/`vm.gmb-post-prepare`/`branding.compile-design-tokens`; 4) `[P E] save_artifact` piezas breves; no prometer resultados.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `primer-contacto` no.
- **Capacidades:** `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `branding.compile-design-tokens` (E/A).
- **GAP:** `ShortExplainer`; límite de caracteres; media sin derecho; sin publicar.
- **Handoffs/UX/bitácora:** a Ana y Alfonso; Documentos con estado; ninguna pieza aprobada por generarse.

## C-04-5 · Convertir preguntas de clientes en educación
- **Objetivo:** FAQ y guiones educativos desde preguntas reales de clientes.
- **Cadena:** 1) `[L E]` `QuestionMap`, `FaqCandidate`, `PurchaseAnswer` y conocimiento autorizado (Juan/RAG); `[D A]` agrupa y deduplica por tema; validación de fuente; 2) `[C A] llm_generate` `faq-script@v1` → `FaqScript{scriptRef, questionKey, answerDraft, sourceRefs[], limitations[], channel, reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` FAQ y guiones; toda respuesta precisa requiere Pedro/Juan; sin activar RAG.
- **SOPs nativos:** `primer-contacto` (E/A) patrón; `verificar-base-contacto` no aplica a piezas.
- **Capacidades:** RAG (E), `files.ts` (E), `vm.social-post-prepare` (E/A).
- **GAP:** `FaqScript`; respuesta con promesa; fuente vencida; pregunta duplicada.
- **Handoffs/UX/bitácora:** a Ana, Juan y Pedro; cola de conocimiento; propuesta de aprendizaje separada.

## C-04-6 · Adaptar formatos con Ana
- **Objetivo:** kit de distribución con formatos adaptados y derechos.
- **Cadena:** 1) `[L E]` `DistributionKit` de Ana y activos propios (condicionales); `[D A]` cruza audiencia, canal, formato, duración y derechos; 2) `[C A] llm_generate` `format-variants@v1` → `FormatVariants{kitRef, variants[{variantRef, channel, format, textRef, limits, rightsRef, status}], gaps[], pendingReview[]}`; 3) `[K A] video_preview`/`motion.behavior.compile`/`vm.social-post-prepare`/`redes-package.ts` como familias candidatas y manifiesto de preparación (hashes, `approvalId`); 4) `[P E] save_artifact` kit de distribución; sin publicación ni programación sin aprobación.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (E), `redes-package.ts` (E/A, `redesC8` para variante final).
- **GAP:** `FormatVariants`; canal/cuenta no conectada; derecho vencido; aprobación por versión/canal.
- **Handoffs/UX/bitácora:** a Ana y Alfonso; kit con estado; LAIA no confunde preparación con publicación.

## C-04-7 · Atender consultas autorizadas
- **Objetivo:** respuestas y recibos de consultas autorizadas en canales vigentes.
- **Cadena:** 1) `[L E]` `InboundItem`, `ConversationClass` y exclusión vigente; `[D A]` comprueba permiso, oposición y límite por destinatario; 2) `[C A] llm_generate` `authorized-reply@v1` → `ConversationDraft{threadRef, channel, category, draft, policyRefs[], permissionCheckRef, status:"draft"|"blocked"}`; 3) `[S E/A] vm.whatsapp-reply-prepare` si aplica; `[A A]` envío es operación separada por runtime/conector con recibo único; 4) `[P E] save_artifact` respuestas y recibos; incertidumbre no se repite.
- **SOPs nativos:** `primer-contacto` (E/A) patrón, `verificar-base-contacto` (E/A), `follow-up-3-dias` (E/A) si elegible.
- **Capacidades:** conectores WhatsApp/Gmail/redes (E condicionales), `vm.whatsapp-reply-prepare` (E).
- **GAP:** `CommunityReceipt`/`ConversationDraft`; reconciliación post-despacho; negativa prevalece; cuenta no conectada.
- **Handoffs/UX/bitácora:** a Marcos/Juan; bandeja con estado y motivo; LAIA solo registra recibo confirmado.

## C-04-8 · Revisar reputación sin inventar impacto
- **Objetivo:** señales y aprendizaje sobre reputación sin inventar impacto.
- **Cadena:** 1) `[L E] query_business`/`files.ts` y señales públicas permitidas (condicionales); `[D A]` calcula agregados solo con cobertura y denominador; si faltan ⇒ `unknown`; 2) `[C A] llm_generate` `reputation-review@v1` → `ReputationSignals{period, sourceRefs[], observations[], counts?, unknowns[], hypotheses[], learningProposal?}`; 3) `[P E] save_artifact` señales y aprendizaje; reseñas voluntarias sin incentivo; no declarar ganador con muestra insuficiente.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `files.ts` (E); sin capacidad de publicación.
- **GAP:** `ReputationSignals`; correlación no es causa; evaluación D04 y corte LAIA con cursor; propuesta D05 sin iniciar.
- **Handoffs/UX/bitácora:** a Ana, Marcos, Juan y Alfonso; estado de atribución visible; sin spam.

# Carla — descomposición técnica granular D06

Ventana D06 (08:00–16:50), ocho sprints originales. Fuente [DIA-06 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-06.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-06.md` y dirección D06. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, redes, publicaciones y proveedores.

## C-06-1 · Investigar asociaciones y comunidades locales
- **Objetivo:** mapa de relaciones con asociaciones y comunidades locales y fuentes.
- **Cadena:** 1) `[L E] query_business`/cartera y búsqueda web pública autorizada (condicionales); `[D A]` normaliza nombre, territorio, tipo y fuente; deduplica por dominio y evita datos personales de miembros; 2) `[C A] llm_generate` `relation-map@v1` → `RelationMap{territoryRef, relations[{relationRef, kind, name, publicNotes?, sourceRefs[], participationRulesRef?, contactAllowed:boolean|"unknown", unknowns[]}], sourceLimits[]}`; 3) `[P E] save_artifact` mapa de relaciones; presencia pública no es permiso ni acuerdo; Places (E) con límites query 3–500, limit 1–20, timeout 15 s.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` no busca.
- **Capacidades:** Google Places (E condicional), `files.ts` (E); sin scrapers nuevos.
- **GAP:** `RelationMap`; fuente no conectada; reglas de comunidad ausentes; presupuesto de créditos.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; Documentos con fuentes; sin contacto.

## C-06-2 · Leer reglas e intereses comunitarios
- **Objetivo:** contexto de participación con reglas e intereses comunitarios documentados.
- **Cadena:** 1) `[L E] read_web`/lectura pública de normas e intereses (condicionales); `[D A]` extrae reglas de participación, temas permitidos y restricciones; si no se puede leer ⇒ `unknown`; 2) `[C A] llm_generate` `community-context@v1` → `CommunityContext{relationRef, rulesRefs[], participationRules[], topics[], restrictions[], interpretationLimits[], unknowns[]}`; 3) `[P E] save_artifact` contexto de participación; sin asumir afiliación ni permiso.
- **SOPs nativos:** `auditar-web-lead` (E/A) solo lectura pública; `verificar-base-contacto` (E/A) aporte interpretativo.
- **Capacidades:** `read_web` (E), `vm.audit-web` (E), `files.ts` (E).
- **GAP:** `CommunityContext`; sección privada de la comunidad; regla ambigua; sin autoridad jurídica.
- **Handoffs/UX/bitácora:** a Ana y Juan; Documentos con texto fuente; LAIA separa lectura de permiso.

## C-06-3 · Identificar aportaciones útiles
- **Objetivo:** ideas de colaboración y aportaciones útiles al contexto leído.
- **Cadena:** 1) `[L E]` `CommunityContext`, `UnderservedNeed`, `QuestionMap` y `SharedDemandBrief` (condicionales); `[D A]` cruza tema, regla permitida y utilidad; excluye venta directa e incentivos; 2) `[C A] llm_generate` `contribution-idea@v1` → `ContributionIdea{ideaRef, relationRef, theme, usefulness, evidenceRefs[], ruleRefs[], formatSuggestion, limits[], status:"idea"|"blocked"}`; 3) `[P E] save_artifact` ideas de colaboración; sin enviar ni publicar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `primer-contacto` no.
- **Capacidades:** RAG (E), `marketing_segment_audience` (A condicional), `files.ts` (E).
- **GAP:** `ContributionIdea`; utilidad no verificada; tema no permitido; interés personal oculto.
- **Handoffs/UX/bitácora:** a Ana y Marcos; Documentos con reglas y fuentes; LAIA registra idea.

## C-06-4 · Preparar entrevistas y sesiones educativas
- **Objetivo:** propuestas revisables de entrevistas y sesiones educativas con activos versionados.
- **Cadena:** 1) `[L E]` `ContributionIdea`, `BrandResource`, `UsageRights` y `ContentFamily` (condicionales); `[D A]` comprueba derechos, consentimiento de participantes, claims y límites de formato; 2) `[C A] llm_generate` `session-proposal@v1` → `SessionProposal{proposalRef, format, topic, guestsRefs[], questionsDraft[], mediaRefs[], rightsRefs[], claimRefs[], logisticsRefs[], status:"draft"|"blocked", approvedBy?}`; 3) `[K A] video_preview` 1.1.0, `motion.behavior.compile` y `redes-package.ts` como familias candidatas; 4) `[P E] save_artifact` propuestas revisables; sin grabar ni publicar.
- **SOPs nativos:** `agendar-discovery-call` (E/A) propuesta si hay sesión; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `branding.compile-design-tokens` (A), `files.ts` (E).
- **GAP:** `SessionProposal`; consentimiento de invitados; grabación de terceros; activo sin derecho.
- **Handoffs/UX/bitácora:** a Juan, Ana y Alfonso; Documentos con versión; LAIA no confunde propuesta con sesión.

## C-06-5 · Coordinar materiales con Ana y Marcos
- **Objetivo:** dossier por interlocutor con materiales coordinados y sin datos privados cruzados.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `AllyDeck`, `SessionProposal`, `MutualValue` y `UsageRights` (condicionales); `[D A]` valida versión vigente, rights y que no se mezclen datos de clientes; 2) `[C A] llm_generate` `interlocutor-dossier@v1` → `InterlocutorDossier{dossierRef, interlocutorRef, items[{itemRef, version, rightsRefs[], claimRefs[], status}], reviewState, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Ana y Marcos; sin envío ni publicación.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `verificar-base-contacto` (E/A) si duda.
- **Capacidades:** `redes-package.ts` (E) manifiesto, `files.ts` (E), `vm.propuesta` (A).
- **GAP:** `InterlocutorDossier`; versión desactualizada; claim sin fuente; dato privado compartido.
- **Handoffs/UX/bitácora:** a Ana, Marcos y Juan; Documentos con versión; LAIA mantiene handoff trazable.

## C-06-6 · Solicitar aprobación de compromisos
- **Objetivo:** decisiones pendientes sobre compromisos, sin asumirlos como aprobados.
- **Cadena:** 1) `[L E]` `SessionProposal`, `InterlocutorDossier`, `ValueExchangeModel` y `UsageRights` (condicionales); `[D A]` identifica qué requiere aprobación humana: compromiso público, mención de marca, gasto, exclusividad; 2) `[C A] llm_generate` `commitment-request@v1` → `CommitmentRequest{requestRef, commitment, scope, evidenceRefs[], costRefs[], riskRefs[], approverRef, approvalRef?, status:"pendiente"|"aprobada"|"rechazada", decisionNotes?}`; 3) `[P E] save_artifact` + `[P A]` handoff a Alfonso y fundador; `[A E]` decisión solo por aprobación nativa registrada; si pendiente, se prepara para el siguiente momento permitido.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` no se ejecuta.
- **Capacidades:** Kernel/aprobaciones (E) referencia, tareas/runtime nativos (E), `files.ts` (E).
- **GAP:** `CommitmentRequest`; aprobación verbal; aprobación caducada; `approvalRef` vacío.
- **Handoffs/UX/bitácora:** a Alfonso, Ana y Marcos; estado por compromiso; LAIA no simula decisión.

## C-06-7 · Atender consultas y contenidos actuales
- **Objetivo:** continuidad de consultas y contenidos actuales mientras se explora lo nuevo.
- **Cadena:** 1) `[L E]` `ActivityRead`, `InboundItem`, `CommunityReceipt`, respuestas y calendario de contenidos (condicionales); `[D A]` clasifica consulta, urgencia, oposición y contenido programado; excluye contactos con baja; 2) `[C A] llm_generate` `continuity-triage@v1` → `ContinuityTriage{asOf, items[{itemRef, channel, kind:"consulta"|"respuesta"|"contenido", state, nextStep, evidenceRefs[]}], pendingApprovals[], unknowns[]}`; 3) `[P E] save_artifact` continuidad; `[K E] vm.whatsapp-reply-prepare`/`vm.social-post-prepare` preparan borradores; fuera de disponibilidad se prepara para el momento permitido, sin envío.
- **SOPs nativos:** `follow-up-3-dias` (E/A) borrador; `primer-contacto` (E/A) si canal y permiso; `verificar-base-contacto` (E/A).
- **Capacidades:** conectores (E condicionales), `vm.whatsapp-reply-prepare` (E), `vm.social-post-prepare` (E).
- **GAP:** `ContinuityTriage`; canal no conectado; respuesta incierta no se repite; sin envío automático.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; bandeja con estado; LAIA registra recibos.

## C-06-8 · Derivar oportunidades sin convertir relación en venta
- **Objetivo:** handoff contextualizado de oportunidades sin presentar la relación como venta.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de `InboundItem`, `SessionProposal`, `MatureOpportunity` y `ChannelAttribution` (condicionales); `[D A]` verifica interés explícito y consentimiento antes de derivar; una conversación no es oportunidad; 2) `[C A] llm_generate` `relation-handoff@v1` → `RelationHandoff{handoffRef, relationRef, opportunityRef?, context, interestEvidenceRefs[], consentRefs[], toRef:"Marcos", nextStep, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos; sin crear oportunidad comercial sin evidencia.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), tareas/runtime nativos (E), `clientes.case.read` (E).
- **GAP:** `RelationHandoff`; interés supuesto; dato personal sin base; evaluación D06 y corte LAIA; propuesta D07 sin iniciar.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con interés y consentimiento; LAIA no suma relaciones como ventas.

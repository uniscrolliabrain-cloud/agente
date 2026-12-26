# Carla — descomposición técnica granular D12

Ventana D12 (08:00–16:50), ocho sprints originales. Fuente [DIA-12 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-12.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-12.md` y dirección D12 (alianzas y expansión; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; R es una oportunidad compartida ficticia.

## C-12-1 · 08:00–08:50 · Explorar comunidades y mercados nuevos
- **Objetivo:** mapa ampliado de comunidades y mercados nuevos.
- **Cadena:** 1) `[L E] query_business` (Clientes), `read_web`/búsqueda, `RecurringQuestionMap` y conversaciones comunitarias autorizadas (condicionales); `[D A]` agrupa comunidades por tema, canal y reglas de participación; marca lo ya atendido; una comunidad no es audiencia comprada; 2) `[C A] llm_generate` `community-map@v1` → `CommunityMap{mapRef, period, communities[{communityRef, topic, channel, language, participationRules[], sourceRefs[], alreadyReached:boolean, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` mapa ampliado; sin métrica fabricada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` (E/A) evidencia pública.
- **Capacidades:** `read_web` (E), `/api/company` (E), `files.ts` (E).
- **GAP:** `CommunityMap`; comunidad tomada como mercado; reglas no verificadas; fuente caducada.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; Documentos con periodo; LAIA separa comunidad de oportunidad.

## C-12-2 · 09:00–09:50 · Evaluar afinidad y reglas de participación
- **Objetivo:** contexto de afinidad y reglas de participación por comunidad.
- **Cadena:** 1) `[L E]` Redes, RAG, `CommunityMap`, `EditorialLine` y `PermissionScope` (condicionales); `[D A]` evalúa afinidad con la oferta y con la visión editorial; verifica normas de la comunidad, consentimiento y límites de promoción; comunidad con reglas incompatibles queda excluida; 2) `[C A] llm_generate` `community-context@v1` → `CommunityContext{contextRef, communityRef, affinity, ruleRefs[], participationLimits[], promotionAllowed:boolean, permissionRefs[], unknowns[]}`; 3) `[P E] save_artifact` contexto; sin participar ni publicar.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** RAG (E), `read_web` (E), `files.ts` (E).
- **GAP:** `CommunityContext`; norma no leída; promoción prohibida ignorada; afinidad supuesta.
- **Handoffs/UX/bitácora:** a Ana y LAIA; Documentos con estado; LAIA registra comunidad excluida y motivo.

## C-12-3 · 10:00–10:50 · Diseñar colaboración de valor mutuo
- **Objetivo:** propuestas de colaboración de valor mutuo, sin exclusividad.
- **Cadena:** 1) `[L E]` Marketing, Ventas, `PartnerCandidate`, `CommunityContext` y `OfferKnowledgeCard` (condicionales); `[D A]` define valor para ambas partes, alcance y límites; excluye exclusividad, cesión de clientes y compromisos no aprobados; deriva a Juan y Marcos; 2) `[C A] llm_generate` `collaboration-offer@v1` → `CollaborationOffer{offerRef, partnerRef, mutualValue, scopeDraft, exclusions[], sharedAssets[], approvalRequired:true, unknowns[]}`; 3) `[P E] save_artifact` propuestas + `[P A]` handoff a Marcos y Juan; sin contacto ni acuerdo.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A) patrón; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `files.ts` (E), `save_artifact` (E), `redes-package.ts` (E) solo referencia.
- **GAP:** `CollaborationOffer`; exclusividad implícita; valor mutuo no evidenciado; cesión de datos.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Documentos con versión; `approvalRequired` visible.

## C-12-4 · 11:00–11:50 · Preparar presentación y contenido conjunto
- **Objetivo:** dossier de presentación y contenido conjunto para revisión.
- **Cadena:** 1) `[L E]` Branding, Video, `CollaborationOffer`, `ExpansionPrototype`, `BrandingTokens` y `PermissionScope` (condicionales); `[D A]` usa solo marca aprobada, datos sintéticos y piezas permitidas; cada pieza declara versión, hash y límite; sin nombres de clientes; 2) `[K E] branding.compile-design-tokens` solo con marca aprobada; `video_preview` 1.1.0 con identidad, claim, aprobación y at-most-once, `reviewRequired`; `redes-package.ts` prepara con hashes y `approvalId`; preparar no publica; 3) `[C A] llm_generate` `collab-dossier@v1` → `CollabDossier{dossierRef, version, pieces[{pieceRef, kind, hash, channel, permissionRef?, approvalRef?, status}], exclusions[], reviewRequired:true, unknowns[]}`; 4) `[P E] save_artifact` dossier; sin publicar ni enviar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; ninguno publica.
- **Capacidades:** `branding.compile-design-tokens` (E), `video_preview` (E), `redes-package.ts` (E), `vm.social-post-prepare` (A) sandbox.
- **GAP:** `CollabDossier`; pieza con cliente identificable; vídeo sin identidad o claim; publicación sin aprobación.
- **Handoffs/UX/bitácora:** a Ana, Marcos, Juan y LAIA; Documentos con hash y estado; LAIA registra dossier no publicado.

## C-12-5 · 12:00–12:50 · Contrastar demos con Pedro
- **Objetivo:** viabilidad de demos contrastada con Pedro.
- **Cadena:** 1) `[L E]` Files, tareas nativas, `EducationalDemo`, `ExpansionPrototype` y `OfferLimits` (condicionales); `[D A]` cruza cada demo con capacidad demostrada o pendiente; si la demo necesita capacidad no demostrada queda condicionada; verifica datos sintéticos y versión; 2) `[C A] llm_generate` `demo-viability@v1` → `DemoViability{viabilityRef, demoRef, version, capabilityState, limits[], blockedBy[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro, Ana y LAIA; sin promesa técnica.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) límites; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), tareas nativas (E), `webstudio.artifact.inspect` (E) solo referencia.
- **GAP:** `DemoViability`; demo sin prueba; capacidad pendiente omitida; dato real en demo.
- **Handoffs/UX/bitácora:** a Pedro, Ana y LAIA; Documentos con estado; LAIA registra demo condicionada.

## C-12-6 · 13:00–13:50 · Contrastar costes con Antonio y marca con Ana
- **Objetivo:** alternativas de colaboración contrastando costes con Antonio y marca con Ana.
- **Cadena:** 1) `[L E]` PG, Branding, `CollabDossier`, `ExpansionEconomics` y `BrandingTokens` (condicionales); `[D A]` cruza coste de producción y distribución con marca y alcance; aritmética exacta en decimal con moneda; separa coste observado de supuesto; 2) `[C A] llm_generate` `collab-alternatives@v1` → `CollabAlternatives{alternativesRef, offerRef, currency, options[{optionRef, costLines[], brandFit, reachAssumption, risks[], unknowns[]}], recommendation?}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio, Ana y LAIA; sin compromiso de gasto.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `branding.compile-design-tokens` (E), `sales.quote.calculate` (A) solo con snapshot y aprobación.
- **GAP:** `CollabAlternatives`; alcance supuesto; coste sin fuente; marca usada fuera de guía.
- **Handoffs/UX/bitácora:** a Antonio, Ana y LAIA; Documentos con supuestos; LAIA separa coste de inversión.

## C-12-7 · 15:00–15:50 · Elevar compromisos al fundador
- **Objetivo:** decisiones sobre compromisos de colaboración elevadas al fundador.
- **Cadena:** 1) `[L E]` Files, tareas nativas, `CollaborationOffer`, `CollabAlternatives`, `PartnerCandidate` y `PublicationChecklist` (condicionales); `[D A]` enumera compromisos concretos que requieren aprobación: exclusividad (excluida), cesión de canal, gasto, uso de marca, derivaciones de clientes; sin aprobación no hay compromiso; 2) `[C A] llm_generate` `commitment-escalation@v1` → `CommitmentEscalation{escalationRef, commitments[{commitmentRef, kind, description, costRef, riskRef, reversible}], optionsRefs[], decisionNeeded, humanDecisionRef?, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA y Alfonso; sin decisión atribuida.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `files.ts` (E), `ask_user` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `CommitmentEscalation`; compromiso adquirido sin aprobación; exclusividad aceptada; `humanDecisionRef` vacío.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con estado; `decisionNeeded` explícito.

## C-12-8 · 16:00–16:50 · Mantener relaciones actuales y registrar aprendizaje
- **Objetivo:** continuidad manteniendo relaciones actuales y registrando aprendizaje.
- **Cadena:** 1) `[L E]` Redes, RAG, `ReplyDraft`, `CommunityContext`, `QuestionMap` y `LearningLog` (condicionales); `[D A]` verifica canal, consentimiento y baja para responder; mantiene atención a relaciones vigentes sin interrumpir por la exploración; solo registra aprendizaje de hechos observados; 2) `[C A] llm_generate` `continuity-learning@v1` → `ContinuityLearning{learningRef, period, relationsMaintained[], questionsAnswered[], learnings[{learningRef, factRefs[], confidence, hypothesis:boolean}], gaps[], unknowns[]}`; 3) `[A A]` borrador por `vm.whatsapp-reply-prepare`/`vm.social-post-prepare` (sandbox) y envío separado con aprobación y recibo; `[P E] save_artifact` aprendizaje; sin respuesta automática.
- **SOPs nativos:** `follow-up-3-dias` (E/A) solo con elegibilidad; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `vm.whatsapp-reply-prepare` (E), `vm.social-post-prepare` (A), Gmail/WhatsApp (E condicionales), `prepare_email` (E).
- **GAP:** `ContinuityLearning`; relación descuidada por exploración; aprendizaje como hecho; envío sin aprobación.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; Documentos con periodo; LAIA registra aprendizaje separado de hipótesis.

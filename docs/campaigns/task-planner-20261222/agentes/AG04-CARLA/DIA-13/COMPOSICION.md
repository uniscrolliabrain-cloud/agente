# Carla — descomposición técnica granular D13

Ventana D13 (08:00–16:50), ocho sprints originales. Fuente [DIA-13 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-13.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-13.md` y dirección D13 (caja y cartera futura; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; R es una oportunidad compartida ficticia.

## C-13-1 · 08:00–08:50 · Revisar conversaciones pendientes
- **Objetivo:** bandeja priorizada de conversaciones pendientes.
- **Cadena:** 1) `[L E]` Redes (`redes-package.ts` E solo referencia), PG, `CommunityContext`, `ReplyDraft` y `PermissionScope` (condicionales); `[D A]` deduplica por conversación y canal; verifica consentimiento, oposición y reglas de comunidad; separa observación, hipótesis e intención confirmada; 2) `[C A] llm_generate` `inbox-triage@v1` → `InboxTriage{triageRef, asOf, threads[{threadRef, channel, communityRef?, summary, state, permissionRef, nextAction}], excluded[], unknowns[]}`; 3) `[P E] save_artifact` bandeja priorizada; sin responder ni publicar.
- **SOPs nativos:** `follow-up-3-dias` (E/A) solo con elegibilidad; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** Redes (`redes-package.ts`, E solo referencia), Gmail/WhatsApp (E condicionales), `files.ts` (E).
- **GAP:** `InboxTriage`; conversación sin permiso; oposición ignorada; interacción inventada.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; Chat/Documentos con estado; LAIA registra conversación pendiente sin responder.

## C-13-2 · 09:00–09:50 · Revisar compromisos autorizados
- **Objetivo:** agenda real de compromisos autorizados de comunidad y marca.
- **Cadena:** 1) `[L E]` PG, `/api/agenda`, Calendar, `AuthorizedCommitment` y `PermissionScope` (condicionales); `[D A]` por compromiso: fecha, canal, autorización y responsable; un compromiso sin autorización documentada queda `pendiente`; deduplica por referencia; 2) `[C A] llm_generate` `authorized-commitment@v1` → `AuthorizedCommitment{checkRef, asOf, items[{ref, kind, dueAt, channel, permissionRef?, owner, state, evidenceRefs[]}], unconfirmed[], unknowns[]}`; 3) `[P E] save_artifact` agenda real; sin crear ni mover eventos.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `agendar-discovery-call` (E) no se ejecuta.
- **Capacidades:** `/api/agenda` (E), Calendar (E condicional), PG (E).
- **GAP:** `AuthorizedCommitment`; compromiso sin autorización; fecha duplicada; canal sin permiso.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; Agenda con estado; LAIA separa compromiso autorizado de propuesta.

## C-13-3 · 10:00–10:50 · Inventariar contenidos reutilizables
- **Objetivo:** versiones y derechos de contenidos reutilizables.
- **Cadena:** 1) `[L E]` Files, RAG, `AssetMap`, `CollabDossier`, `ExpansionPrototype` y `CommunicationRights` (condicionales); `[D A]` por contenido: versión, hash, fuente, derecho por canal y vigencia; contenido sin derecho documentado queda `bloqueado`; excluye piezas obsoletas; 2) `[C A] llm_generate` `content-inventory@v1` → `ContentInventory{inventoryRef, version, items[{contentRef, version, hash, sourceRefs[], license?, permissionRef?, allowedChannels[], status:\\\"reutilizable\\\"|\\\"pendiente\\\"|\\\"bloqueado\\\"}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` inventario + `[P A]` handoff a Ana, Juan y LAIA; sin publicar ni reutilizar sin permiso.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), RAG (E), `ask_user` (E); sin autoridad jurídica.
- **GAP:** `ContentInventory`; licencia no verificada; pieza obsoleta reutilizada; derecho por canal incompleto.
- **Handoffs/UX/bitácora:** a Ana, Juan y LAIA; Documentos con hash y estado; LAIA registra contenido bloqueado por derecho.

## C-13-4 · 11:00–11:50 · Preparar líneas editoriales con Ana
- **Objetivo:** briefs futuros con líneas editoriales preparadas con Ana.
- **Cadena:** 1) `[L E]` Marketing, Branding, `EditorialPlan`, `ContentInventory`, `AssetMap` y `BrandingTokens` (condicionales); `[D A]` usa solo marca aprobada y contenido reutilizable permitido; cada línea declara audiencia, oferta, canal y límite de afirmación; sin nombres de clientes ni promesas sin prueba; 2) `[C A] llm_generate` `editorial-brief@v1` → `EditorialBrief{briefRef, version, lines[{lineRef, audience, offerRef, channel, assetRefs[], claimLimits[]}], dependencies[], reviewRequired:true, unknowns[]}`; 3) `[P E] save_artifact` briefs futuros + `[P A]` handoff a Ana y LAIA; sin publicar ni programar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `branding.compile-design-tokens` (E), `redes-package.ts` (E solo referencia), `files.ts` (E).
- **GAP:** `EditorialBrief`; marca sin aprobación; pieza sin derecho; promesa comercial sin prueba.
- **Handoffs/UX/bitácora:** a Ana y LAIA; Documentos con versión; `reviewRequired` visible.

## C-13-5 · 12:00–12:50 · Coordinar seguimiento con Marcos
- **Objetivo:** próximas acciones coordinando seguimiento con Marcos.
- **Cadena:** 1) `[L E]` Ventas, PG, `PriorityPortfolio`, `InboxTriage`, `AuthorizedCommitment` y `EditorialBrief` (condicionales); `[D A]` cruza conversaciones de comunidad con oportunidades de cartera (M, N, O, P, Q, R); separa contacto exploratorio de cliente; Q y R siguen en conversación, sin contrato anticipado; 2) `[C A] llm_generate` `next-action-list@v1` → `NextActionList{actionsRef, asOf, items[{actionRef, threadRef?, opportunityRef?, owner, action, dueAt?, precondition, permissionRef}], blocked[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos y LAIA; sin contactar sin permiso.
- **SOPs nativos:** `follow-up-3-dias` (E/A) solo con elegibilidad; `revisar-pipeline` (E) patrón.
- **Capacidades:** PG (E), tareas nativas (E), `prepare_email` (E) solo borrador.
- **GAP:** `NextActionList`; contacto sin permiso; oportunidad exploratoria tomada como cliente; acción duplicada.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con estado; LAIA separa conversación de cierre.

## C-13-6 · 13:00–13:50 · Consolidar fuentes y permisos con Juan
- **Objetivo:** patrimonio de fuentes y permisos consolidado con Juan.
- **Cadena:** 1) `[L E]` Files, RAG, `ContentInventory`, `EditorialBrief`, `SourceRegistry`, `CommunicationRights` y `PermissionScope` (condicionales); `[D A]` por pieza: fuente, autoría, licencia, permiso por canal y vigencia; consolidado sin duplicados; pieza sin derecho queda `bloqueado`; 2) `[C A] llm_generate` `rights-inventory@v1` → `RightsInventory{rightsRef, version, items[{pieceRef, version, sourceRefs[], license?, permissionRef?, allowedChannels[], status:\\\"ok\\\"|\\\"pendiente\\\"|\\\"bloqueado\\\"}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` patrimonio + `[P A]` handoff a Juan, Ana y LAIA; sin publicar.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste de derechos; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), RAG (E), `ask_user` (E); sin autoridad jurídica.
- **GAP:** `RightsInventory`; permiso genérico; licencia caducada; derecho no vigente.
- **Handoffs/UX/bitácora:** a Juan, Ana y LAIA; Documentos con estado; LAIA registra patrimonio revisable sin publicar.

## C-13-7 · 15:00–15:50 · Elevar prioridades a LAIA
- **Objetivo:** dependencias de comunidad y marca elevando prioridades a LAIA.
- **Cadena:** 1) `[L E]` tareas nativas, PG, `InboxTriage`, `AuthorizedCommitment`, `ContentInventory`, `NextActionList` y `RightsInventory` (condicionales); `[D A]` agrupa dependencias que requieren decisión o capacidad: piezas bloqueadas por derecho, conversaciones sin responsable, compromisos sin autorización; cada una con efecto de bloqueo; 2) `[C A] llm_generate` `priority-escalation@v1` → `PriorityEscalation{escalationRef, items[{itemRef, kind, description, blocking, ownerSuggestion, reversible}], decisionNeeded, humanDecisionRef?, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA y Marcos; sin decisión atribuida.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** tareas nativas (E), `ask_user` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `PriorityEscalation`; prioridad sin responsable; decisión supuesta; dependencia duplicada.
- **Handoffs/UX/bitácora:** a LAIA, Marcos y Ana; Documentos con estado; `decisionNeeded` explícito.

## C-13-8 · 16:00–16:50 · Continuar respuesta y exploración
- **Objetivo:** actividad actual manteniendo respuesta a la comunidad y exploración.
- **Cadena:** 1) `[L E]` runtime (E, solo lectura de estado), Redes, `InboxTriage`, `NextActionList`, `RightsInventory` y `CommunityContext` (condicionales); `[D A]` verifica canal, consentimiento y baja antes de cualquier borrador; atiende relaciones vigentes sin interrumpir por la exploración; solo registra aprendizaje de hechos observados; 2) `[A A]` borrador por `vm.whatsapp-reply-prepare`/`vm.social-post-prepare` (sandbox) y `redes-package.ts` con hashes y `approvalId`; envío separado con aprobación y recibo; nunca publica ni envía solo; 3) `[C A] llm_generate` `community-continuity@v1` → `CommunityContinuity{continuityRef, asOf, relationsMaintained[], drafts[{draftRef, channel, status, approvalRequired:true}], learnings[{learningRef, factRefs[], hypothesis:boolean}], gaps[], unknowns[]}`; 4) `[P E] save_artifact` actividad actual; sin respuesta automática.
- **SOPs nativos:** `follow-up-3-dias` (E/A) solo con elegibilidad; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `vm.whatsapp-reply-prepare` (E), `vm.social-post-prepare` (A), `redes-package.ts` (E), Gmail/WhatsApp (E condicionales).
- **GAP:** `CommunityContinuity`; respuesta sin aprobación; comunidad desatendida; oposición no respetada.
- **Handoffs/UX/bitácora:** a Ana, Marcos y LAIA; Documentos con estado; LAIA registra borradores separados de envíos.

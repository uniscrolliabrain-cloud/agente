# Carla — descomposición técnica granular D14

Ventana D14 (08:00–16:50), ocho sprints originales. Fuente [DIA-14 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-14.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-14.md` y dirección D14 (una empresa en marcha; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias.

## C-14-1 · 08:00–08:50 · Mantener atención autorizada
- **Objetivo:** conversaciones actuales con canal, permiso, estado y próxima acción reales.
- **Cadena:** 1) `[L E]` Redes, runtime (E, solo lectura de estado), `InboxTriage`, `ConversationRecord` y `PermissionScope` (condicionales); `[D A]` deduplica eventos por conversación y canal; verifica permiso, oposición y reglas del canal; distingue observación, hipótesis e intención confirmada; sin acceso queda en `blocked[]`; 2) `[C A] llm_generate` `community-status@v1` → `CommunityStatus{statusRef, asOf, conversations[{conversationRef, channel, assetRef?, permissionRef?, state, evidenceRefs[], nextAction?}], blocked[], unknowns[]}`; 3) `[P E] save_artifact` conversaciones; sin responder ni publicar.
- **SOPs nativos:** `primer-contacto` (E) no se ejecuta; `verificar-base-contacto` (E/A) contraste; `follow-up-3-dias` (E) no aplica.
- **Capacidades:** Redes (A: `redes-package.ts` preparación con hashes y `approvalId`), runtime (E, lectura), `files.ts` (E).
- **GAP:** `CommunityStatus`; interacción inventada; canal sin permiso; oposición ignorada.
- **Handoffs/UX/bitácora:** a LAIA, Marcos y Ana; Chat/Documentos con estado; LAIA registra conversación sin inventar interacción.

## C-14-2 · 09:00–09:50 · Reconstruir actividad de quincena
- **Objetivo:** cronología de la actividad de comunidad y redes de los 14 días.
- **Cadena:** 1) `[L E]` PG, Files, `ConversationRecord` y `PublicationRecord` (condicionales); `[D A]` agrupa por canal y fecha; separa preparado, aprobado, publicado y confirmado con recibo; publicación sin recibo no es publicada; 2) `[C A] llm_generate` `community-rebuild@v1` → `CommunityRebuild{rebuildRef, windowRef, items[{ref, channel, at, state, sourceRefs[], receiptRef?}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y LAIA; sin reescribir historia.
- **SOPs nativos:** `resumen-negocio` (E) formato; `revisar-pipeline` (E) patrón.
- **Capacidades:** PG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `CommunityRebuild`; borrador como publicado; recibo ausente; fecha sin fuente.
- **Handoffs/UX/bitácora:** a Juan, LAIA y Ana; Documentos con cronología; LAIA registra hechos de canal.

## C-14-3 · 10:00–10:50 · Medir relaciones y oportunidades reales
- **Objetivo:** indicadores con cobertura de relaciones y oportunidades reales.
- **Cadena:** 1) `[L E]` PG, `ConversationRecord`, `OpportunityRecord` y `CommunityRebuild` (condicionales); `[D A]` cuenta por conversación y oportunidad con denominador y fecha de corte; J es relación exploratoria, no cliente ni oportunidad firme; O–R en cartera no son ventas; sin dato de interacción no se estima; 2) `[C A] llm_generate` `relations-measure@v1` → `RelationsMeasure{measureRef, asOf, metrics[{metricRef, label, numerator, denominator, value, basis, evidenceRefs[]}], attributionLimits[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos, Antonio y LAIA; sin inflar cobertura.
- **SOPs nativos:** `revisar-pipeline` (E/A) base; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `marketing_segment_audience` (A) solo referencia, `files.ts` (E).
- **GAP:** `RelationsMeasure`; exploratoria como oportunidad; denominador omitido; métrica sin fuente.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Documentos con fecha de corte; LAIA separa relación de cliente.

## C-14-4 · 11:00–11:50 · Contrastar contribución comercial con Antonio y Marcos
- **Objetivo:** atribución condicionada de la contribución comercial de comunidad y redes.
- **Cadena:** 1) `[L E]` PG, Ventas, `OpportunityRecord`, `ResultsMeasure` y `RelationsMeasure` (condicionales); `[D A]` cruza conversación, canal, oportunidad y cobro con fuente; un canal no tiene atribución exclusiva sin prueba; O–R en cartera no generan contribución; separa contacto influido de venta atribuida; 2) `[C A] llm_generate` `commercial-contribution@v1` → `CommercialContribution{contributionRef, asOf, items[{opportunityRef, channel, influence, basis, evidenceRefs[], verified:boolean}], limits[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos, Antonio y LAIA; sin reclamar ventas no acreditadas.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `query_business` (E), `files.ts` (E).
- **GAP:** `CommercialContribution`; influencia como venta; atribución exclusiva sin prueba; moneda ambigua.
- **Handoffs/UX/bitácora:** a Marcos, Antonio, LAIA y fundador; Documentos con supuestos; LAIA registra atribución condicionada.

## C-14-5 · 12:00–12:50 · Evaluar aportes de Ana y Pedro
- **Objetivo:** aprendizajes colectivos a partir de los aportes de Ana y Pedro con evidencia.
- **Cadena:** 1) `[L E]` Files, tareas nativas, `Agenda` y handoffs de Ana y Pedro (condicionales); `[D A]` por aporte: activo o prueba recibida, versión, estado y fuente; un aporte planificado no es entregado; sin evidencia no hay aprendizaje acreditado; 2) `[C A] llm_generate` `contributions-review@v1` → `ContributionsReview{reviewRef, asOf, items[{from, ref, artifactRef?, state, resultRef?, evidenceRefs[]}], learnings[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA, Ana y Pedro; sin evaluar personas con supuestos.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** tareas nativas (E), `files.ts` (E), RAG (E condicional).
- **GAP:** `ContributionsReview`; aporte supuesto; aprendizaje sin fuente; doble conteo.
- **Handoffs/UX/bitácora:** a LAIA, Ana y Pedro; Documentos con estado; LAIA registra aportes comprobables.

## C-14-6 · 13:00–13:50 · Consolidar conocimiento con Juan
- **Objetivo:** fichas versionadas de comunidad y contenidos consolidadas con Juan.
- **Cadena:** 1) `[L E]` RAG, Files, `CommunityRebuild`, `ContributionsReview` y `DocVersion` (condicionales); `[D A]` cada ficha exige fuente, versión y derecho; excluye datos personales de conversaciones; separa práctica con uso real de propuesta; no activa SOP ni publica; 2) `[C A] llm_generate` `community-patrimony@v1` → `CommunityPatrimony{patrimonyRef, cards[{cardRef, topic, version, factRefs[], sourceRefs[], rightsStatus}], practicesCandidate[{ref, stepsSummary, exampleRef?, evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y LAIA; sin sobrescribir originales.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica; `auditar-web-lead` (E) no aplica.
- **Capacidades:** RAG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `CommunityPatrimony`; ficha sin fuente; dato personal expuesto; propuesta como SOP vigente.
- **Handoffs/UX/bitácora:** a Juan, LAIA y Ana; Documentos con versión; LAIA registra patrimonio candidato.

## C-14-7 · 15:00–15:50 · Presentar balance al fundador y LAIA
- **Objetivo:** informe verificable de comunidad y redes con hechos, límites y decisiones abiertas.
- **Cadena:** 1) `[L E]` `CommunityStatus`, `CommunityRebuild`, `RelationsMeasure`, `CommercialContribution`, `ContributionsReview` y `CommunityPatrimony` (condicionales); `[D A]` resume solo lo registrado; conversación activa no es venta; atribución condicionada visible; separa resultado verificado de pendiente; 2) `[C A] llm_generate` `community-balance@v1` → `CommunityBalance{balanceRef, windowRef, facts[], verifiedResults[], pending[], openDecisions[], limits[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA y Alfonso; sin declarar éxito no verificado.
- **SOPs nativos:** `resumen-negocio` (E/A) formato; `revisar-pipeline` (E) patrón.
- **Capacidades:** `save_artifact` (E), PG (E), `files.ts` (E).
- **GAP:** `CommunityBalance`; atribución como venta; pendiente omitido; hecho sin recibo.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con versión; `decisionNeeded` explícito.

## C-14-8 · 16:00–16:50 · Preparar siguiente ola sin cerrar relaciones
- **Objetivo:** horizonte abierto con la siguiente ola de contenidos sin cerrar relaciones ni conversaciones.
- **Cadena:** 1) `[L E]` Marketing, Redes, RAG, `CommunityBalance`, `ConversationRecord` y `ContinuityCampaign` (condicionales); `[D A]` relaciones vigentes y J como exploratoria conservan seguimiento; piezas nuevas con derecho y permiso; preparar no publica; verifica canal y oposición antes de proponer contacto; 2) `[C A] llm_generate` `next-community-wave@v1` → `NextCommunityWave{planRef, windowRef, openRelations[{ref, channel, state, nextStep}], newPieces[{pieceRef, purpose, channel, rightsStatus, approvalRequired:true}], preparedReplies[{ref, channel, permissionRef, status}], decisionNeeded, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, Alfonso, Ana y LAIA; sin publicar ni contactar.
- **SOPs nativos:** `follow-up-3-dias` (E/A) solo con elegibilidad; `verificar-base-contacto` (E/A) contraste; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `redes-package.ts` (A) preparación con `approvalId`, `vm.social-post-prepare` (A) sandbox, `vm.whatsapp-reply-prepare` (A) sandbox, `save_artifact` (E).
- **GAP:** `NextCommunityWave`; relación cerrada por calendario; pieza sin derecho; publicación sin aprobación.
- **Handoffs/UX/bitácora:** a fundador, Alfonso, Ana y LAIA; Documentos con estado; `decisionNeeded` explícito.

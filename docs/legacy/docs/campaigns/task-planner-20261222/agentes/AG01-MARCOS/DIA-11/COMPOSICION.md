# Marcos — descomposición técnica granular D11

Ventana D11 (08:00–16:50), ocho sprints originales. Fuente [DIA-11 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-11.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-11.md` y dirección D11 (reputación y continuidad; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; A2 es una ampliación ficticia.

## M-11-1 · 08:00–08:50 · Recuperar resultados
- **Objetivo:** evidencias autorizables leyendo pruebas y aceptación de entregas.
- **Cadena:** 1) `[L E] files.ts`/PG sobre `DeliveryProofs`, `AcceptanceStatus`, `DeliveryPackage` y `PermissionScope` (condicionales); `[D A]` relaciona por encargo y revisión: entrega, prueba, aceptación y permiso vigente; una prueba sin aceptación o sin permiso no es evidencia autorizable; 2) `[C A] llm_generate` `evidence-pack@v1` → `EvidencePack{packRef, items[{itemRef, engagementRef, proofRef, acceptanceRef?, permissionRef?, anonymized, status:\"autorizable\"|\"pendiente_permiso\"|\"sin_aceptacion\", unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` evidencias autorizables; sin entradas elegibles se registra ausencia.
- **SOPs nativos:** `revisar-pipeline` (E) patrón de lectura agregada; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); lectura sin CRM universal.
- **GAP:** `EvidencePack`; prueba sin aceptación; permiso de uso ausente; dato privado en prueba.
- **Handoffs/UX/bitácora:** a Juan, Pedro y LAIA; Documentos con estado; LAIA separa evidencia de derecho de uso.

## M-11-2 · 09:00–09:50 · Verificar permisos
- **Objetivo:** registro de alcance de permiso para usar casos y datos, consultando a Juan.
- **Cadena:** 1) `[L E] recall_memory`/RAG y Files sobre `ReferenceConsent`, `PublicationPermission` y `PermissionScope` (condicionales); `[D A]` exige permiso específico por cliente, finalidad, canal, pieza y vigencia; permiso genérico, caducado o supuesto no habilita; contrasta con lo registrado por Juan; 2) `[C A] llm_generate` `permission-scope@v1` → `PermissionScope{scopeRef, clientRef, allowedPurposes[], allowedChannels[], allowedAssets[], restrictions[], expiresAt?, evidenceRefs[], status:\"vigente\"|\"limitado\"|\"denegado\"|\"no_registrado\", unknowns[]}`; 3) `[P E] save_artifact` registro de alcance; `[P A]` handoff a Juan, Ana y Carla; sin permiso no se presume uso.
- **SOPs nativos:** `verificar-base-contacto` (E/A) patrón de contraste interpretativo; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** RAG (E), `files.ts` (E), `ask_user` (E) para confirmación humana; Gmail (E condicional) solo lectura de hilos de permiso.
- **GAP:** `PermissionScope`; permiso tácito; finalidad no declarada; caducidad sin fecha.
- **Handoffs/UX/bitácora:** a Juan, Ana y Carla; Documentos con estado; LAIA advierte permiso no registrado como bloqueo.

## M-11-3 · 10:00–10:50 · Preparar casos
- **Objetivo:** caso comercial revisable extrayendo resultados comprobados sin promesas.
- **Cadena:** 1) `[L E]` `EvidencePack`, `PermissionScope`, `AcceptanceRecord` y `DeliveryProofs` (condicionales); `[D A]` solo incluye ítems con permiso vigente y aceptación registrada; excluye promesas, cifras no acreditadas y comparaciones sin fuente; 2) `[C A] llm_generate` `case-draft@v1` → `CaseDraft{caseRef, version, clientRef?, anonymized, claimRefs[], evidenceRefs[], permissionRef, excludedClaims[], reviewRequired:true, unknowns[]}`; 3) `[P E] save_artifact` caso revisable; pendiente de revisión humana no es caso publicable.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A) patrón de redacción con evidencia; `auditar-web-lead` (E) solo evidencia pública.
- **Capacidades:** RAG (E), `files.ts` (E), `vm.propuesta` (A) borrador sandbox con `reviewRequired`.
- **GAP:** `CaseDraft`; testimonio inventado; promesa de resultado; caso con permiso vencido; atribución sin fuente.
- **Handoffs/UX/bitácora:** a Ana, Carla y Juan; Documentos con versión; Chat distingue borrador de pieza aprobada.

## M-11-4 · 11:00–11:50 · Compartir activos
- **Objetivo:** entregar a Ana y Carla versiones autorizadas con brief y referencias.
- **Cadena:** 1) `[L E]` Files, tareas nativas, `CaseDraft`, `PermissionScope` y `EvidencePack` (condicionales); `[D A]` comprueba versión, hash y vigencia del permiso antes de compartir; solo la versión revisada y aprobada; un borrador posterior no invalida la versión entregada sin registro; 2) `[C A] llm_generate` `asset-brief@v1` → `AssetBrief{briefRef, version, assetRefs[{assetRef, hash, version, permissionRef, allowedChannels[]}], limits[], recipientRefs[], evidenceRefs[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Ana y Carla; entrega registrada, no publicación.
- **SOPs nativos:** `plan-implementacion-piloto` (E) patrón de plan y entrega; ninguno publica.
- **Capacidades:** `files.ts` (E), `redes-package.ts` (E) referencia de hashes; tareas nativas (E).
- **GAP:** `AssetBrief`; versión obsoleta compartida; activo sin permiso; entrega sin recibo.
- **Handoffs/UX/bitácora:** a Ana, Carla, Juan y LAIA; Documentos por versión; LAIA relaciona activo permitido con canal.

## M-11-5 · 12:00–12:50 · Usar demostraciones
- **Objetivo:** material personalizado adaptando evidencia a necesidades nuevas.
- **Cadena:** 1) `[L E]` `EvidencePack`, `PermissionScope`, necesidades de `OpportunityRecord`/`MarketDemand` y `EducationalDemo` (condicionales); `[D A]` si no existe permiso identificable usa demostración genérica con datos sintéticos; no adapta caso identificable a una oportunidad concreta; 2) `[C A] llm_generate` `demo-material@v1` → `DemoMaterial{materialRef, opportunityRef, pieceType, sourceAssetRefs[], synthetic:boolean, permissionRef?, excludedClaims[], reviewRequired:true, unknowns[]}`; 3) `[P E] save_artifact` material personalizado; sin envío.
- **SOPs nativos:** `auditar-web-lead` (E/A) patrón de evidencia y borrador; `preparar-propuesta-piloto` (E) alcance.
- **Capacidades:** `webstudio.audit.html` (E) solo artefacto aprobado; `branding.compile-design-tokens` (E); `files.ts` (E).
- **GAP:** `DemoMaterial`; caso no autorizado adaptado; datos sintéticos no declarados; mezcla de canal permitido.
- **Handoffs/UX/bitácora:** a Pedro, Ana y LAIA; bandeja de oportunidades con material; LAIA separa demostración de referencia real.

## M-11-6 · 13:00–13:50 · Atender demanda entrante
- **Objetivo:** oportunidades registradas clasificando consultas y respondiendo por canal permitido.
- **Cadena:** 1) `[L E] read_mail_thread`/Gmail y WhatsApp (E condicionales), `query_business` y `IntakeItem` (condicionales); `[D A]` clasifica consulta en trabajo pertinente, fuera de alcance o spam; verifica consentimiento, canal y baja; no responde por canal no autorizado; 2) `[C A] llm_generate` `intake-classify@v1` → `IntakeItem{intakeRef, channel, threadRef, contactRef?, category, needSummary, suggestedOwner, consentRef?, draftRef?, status:\"nuevo\"|\"clasificado\"|\"borrador\"|\"enviado\", unknowns[]}`; 3) `[A A]` borrador por `prepare_email`/`vm.whatsapp-reply-prepare` y envío separado con aprobación y recibo; `[P E] save_artifact` oportunidades registradas.
- **SOPs nativos:** `primer-contacto` (E/A) si hay canal, permiso y oposición; `follow-up-3-dias` (E/A) solo con elegibilidad determinista.
- **Capacidades:** Gmail/WhatsApp (E condicionales), `prepare_email` (E), `vm.whatsapp-reply-prepare` (E sandbox, `reviewRequired`).
- **GAP:** `IntakeItem`; canal no conectado; respuesta automática no autorizada; consulta duplicada.
- **Handoffs/UX/bitácora:** a Ana, Carla y LAIA; bandeja con estado; LAIA registra respuesta real, no supuesta.

## M-11-7 · 15:00–15:50 · Negociar con evidencia
- **Objetivo:** propuestas fundamentadas relacionando propuesta y caso pertinente (L, M, N).
- **Cadena:** 1) `[L E] recall_memory`/RAG, `AdditionalOffer`/`OfferDraft`, `CaseDraft`, `PermissionScope`, `AdvanceCondition` y `OfferKnowledgeCard` (condicionales); `[D A]` vincula solo casos con permiso vigente, alcance comparable y sin promesa; si no hay caso pertinente, fundamenta con demostración genérica; 2) `[C A] llm_generate` `proposal-evidence@v1` → `ProposalEvidence{proposalRef, engagementRef, caseRefs[], demoRefs[], evidenceRefs[], conditions[], excludedClaims[], unknowns[]}`; 3) `[S E/A] preparar-propuesta-piloto` (`recall_memory→llm_generate→save_artifact→prepare_email`) adaptado; `[K A] sales.quote.calculate` 1.0.0 solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; si falta ⇒ sin cifra o `blocked`; 4) `[P E] save_artifact` propuesta; envío solo con aprobación y recibo.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A); `verificar-base-contacto` (E/A) no aplica a precio.
- **Capacidades:** `sales.quote.calculate` (A), `vm.propuesta` (A), `files.ts` (E).
- **GAP:** `ProposalEvidence`; caso no autorizado; precio sin snapshot; promesa de resultado; oportunidad tomada como acuerdo.
- **Handoffs/UX/bitácora:** a Antonio, Juan y LAIA; Documentos con versión; LAIA marca qué caso sostiene cada afirmación.

## M-11-8 · 16:00–16:50 · Medir reputación
- **Objetivo:** atribución con incertidumbre contrastando fuentes de demanda y conversiones.
- **Cadena:** 1) `[L E] query_business`/PG, `/api/analytics/overview`, `OpportunityRecord`, `IntakeItem` y `AssetBrief` (condicionales); `[D A]` cómputo exacto por cohorte, canal y periodo; marca datos incompletos o ausentes; no infiere causalidad entre contenido y conversión; 2) `[C A] llm_generate` `reputation-attribution@v1` → `AttributionReport{reportRef, period, sources[], cohorts[], metrics[], causalClaim:false, uncertaintyNotes[], gaps[], evidenceRefs[]}`; 3) `[P E] save_artifact` informe con incertidumbre; sin métrica inventada.
- **SOPs nativos:** `revisar-pipeline` (E/A) agregado; `resumen-negocio` (E) formato narrativo.
- **Capacidades:** `/api/company` (E), `/api/analytics/overview` (E), PG (E); sin fuente de atribución externa.
- **GAP:** `AttributionReport`; atribución causal; fuentes desconectadas; métrica sin denominador.
- **Handoffs/UX/bitácora:** a Antonio, Alfonso y LAIA; Documentos con periodo; LAIA registra señal no causal.

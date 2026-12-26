# Ana — descomposición técnica granular D13

Ventana D13 (08:00–16:50), ocho sprints originales. Fuente [DIA-13 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-13.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-13.md` y dirección D13 (caja y cartera futura; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; R es una oportunidad compartida ficticia.

## A-13-1 · 08:00–08:50 · Inventariar activos vigentes y obsoletos
- **Objetivo:** mapa de versiones de activos de marca vigentes y obsoletos.
- **Cadena:** 1) `[L E]` Files, RAG, `BrandingTokens`, `ExpansionPrototype` y `OfferKnowledgeCard` (condicionales); `[D A]` por activo: versión, hash, vigencia, propietario y uso permitido; separa vigente de obsoleto; activo sin fuente o sin aprobación queda `pendiente`; 2) `[C A] llm_generate` `asset-map@v1` → `AssetMap{mapRef, asOf, assets[{assetRef, kind, version, hash, status:\\\"vigente\\\"|\\\"obsoleto\\\"|\\\"pendiente\\\", owner, sourceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` mapa de versiones; sin borrar ni sustituir activos.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia pública; `revisar-pipeline` (E) patrón.
- **Capacidades:** `files.ts` (E), RAG (E), `branding.compile-design-tokens` (E) solo referencia.
- **GAP:** `AssetMap`; activo obsoleto en circulación; versión sin hash; propietario sin registrar.
- **Handoffs/UX/bitácora:** a Carla, Juan y LAIA; Documentos con versión; LAIA registra activo sin retirar.

## A-13-2 · 09:00–09:50 · Seleccionar campañas de continuidad
- **Objetivo:** prioridades con evidencia seleccionando campañas de continuidad.
- **Cadena:** 1) `[L E]` Marketing, PG, `AssetMap`, `CampaignStatus`, `OfferLimits` y `CommunityContext` (condicionales); `[D A]` por campaña: evidencia de resultado, coste, canal permitido y continuidad; no interrumpe campañas vigentes; sin métrica inventada ni campaña sin permiso; 2) `[C A] llm_generate` `continuity-campaign@v1` → `ContinuityCampaign{campaignRef, asOf, items[{campaignId, evidenceRefs[], costRef?, channel, permissionRef?, status, priority}], paused[], gaps[]}`; 3) `[P E] save_artifact` prioridades con evidencia + `[P A]` handoff a Carla y LAIA; sin lanzar ni pausar campañas.
- **SOPs nativos:** `revisar-pipeline` (E/A) estado; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `/api/company` (E), `files.ts` (E), `marketing_segment_audience` (A) solo referencia.
- **GAP:** `ContinuityCampaign`; campaña sin evidencia; permiso de canal omitido; campaña pausada sin decisión.
- **Handoffs/UX/bitácora:** a Carla, Marcos y LAIA; Documentos con estado; LAIA registra continuidad sin interrupción.

## A-13-3 · 10:00–10:50 · Explorar segmentos poco atendidos
- **Objetivo:** hipótesis nuevas sobre segmentos poco atendidos.
- **Cadena:** 1) `[L E] query_business` (Clientes), `read_web`/búsqueda, `MarketScan` y `SegmentHypothesis` previas (condicionales); `[D A]` agrupa segmentos por necesidad, territorio y canal; marca los ya cubiertos; una señal pública no es cliente; fecha y fuente por afirmación; 2) `[C A] llm_generate` `segment-hypothesis@v1` → `SegmentHypothesis{hypothesisRef, segmentRef, needHypothesis, signals[{signalRef, sourceRef, consultedAt}], alreadyCovered:boolean, confidence, validationNeeded[], unknowns[]}`; 3) `[P E] save_artifact` hipótesis nuevas; sin métrica inventada.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia pública; `investigar-leads` (E) no aplica.
- **Capacidades:** `query_business` (E), `read_web` (E), Google Places (E condicional, clave requerida).
- **GAP:** `SegmentHypothesis`; señal como demanda; fuente caducada; segmento ya saturado.
- **Handoffs/UX/bitácora:** a Carla, Marcos y LAIA; Documentos con fuentes; LAIA separa hipótesis de oportunidad.

## A-13-4 · 11:00–11:50 · Preparar líneas creativas con Carla
- **Objetivo:** plan editorial adaptable con líneas creativas preparadas con Carla.
- **Cadena:** 1) `[L E]` Branding, Redes, `AssetMap`, `ContinuityCampaign`, `SectorHypothesis` y `BrandingTokens` (condicionales); `[D A]` usa solo marca aprobada y activos vigentes; cada línea declara audiencia, oferta, canal y límite; sin nombres de clientes ni promesas sin prueba; 2) `[C A] llm_generate` `editorial-plan@v1` → `EditorialPlan{planRef, version, lines[{lineRef, audience, offerRef, claimLimits[], channels[], assetRefs[]}], dependencies[], reviewRequired:true, unknowns[]}`; 3) `[P E] save_artifact` plan editorial + `[P A]` handoff a Carla y LAIA; sin publicar ni programar envíos.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `branding.compile-design-tokens` (E), `redes-package.ts` (E) solo referencia, `files.ts` (E).
- **GAP:** `EditorialPlan`; activo obsoleto; promesa sin prueba; canal sin permiso.
- **Handoffs/UX/bitácora:** a Carla, Marcos y LAIA; Documentos con versión; `reviewRequired` visible.

## A-13-5 · 12:00–12:50 · Anticipar recursos de Marcos y demos de Pedro
- **Objetivo:** briefs compartidos anticipando recursos de Marcos y demos de Pedro.
- **Cadena:** 1) `[L E]` Ventas, Video, `PriorityPortfolio`, `ComponentVersion`, `DemoViability`, `EditorialPlan` y `OfferLimits` (condicionales); `[D A]` cruza cada recurso o demo con capacidad demostrada, pendiente o no viable; datos sintéticos y versión; lo no demostrado queda fuera del brief o condicionado; 2) `[C A] llm_generate` `resource-brief@v1` → `ResourceBrief{briefRef, version, items[{itemRef, kind:\\\"recurso\\\"|\\\"demo\\\", sourceRef, capabilityState, limits[], allowedChannels[], approvalRequired:true}], excluded[], unknowns[]}`; 3) `[P E] save_artifact` briefs + `[P A]` handoff a Marcos, Pedro, Carla y LAIA; sin prometer recursos.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) límites; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `video_preview` (E) solo referencia, `files.ts` (E), tareas nativas (E).
- **GAP:** `ResourceBrief`; demo pendiente ofertada; recurso sin versión; dato real en demo.
- **Handoffs/UX/bitácora:** a Marcos, Pedro, Carla y LAIA; Documentos con estado; `approvalRequired` visible.

## A-13-6 · 13:00–13:50 · Organizar derechos y fuentes con Juan
- **Objetivo:** patrimonio revisable organizando derechos y fuentes con Juan.
- **Cadena:** 1) `[L E]` Files, RAG, `AssetMap`, `EditorialPlan`, `ResourceBrief`, `CommunicationRights` y `SourceRegistry` (condicionales); `[D A]` por activo o pieza: fuente, autoría, licencia, permiso por canal y vigencia; pieza sin derecho documentado queda `bloqueado`; marca de terceros no se usa sin permiso; 2) `[C A] llm_generate` `source-rights@v1` → `SourceRights{rightsRef, version, items[{itemRef, version, sourceRefs[], license?, permissionRef?, allowedChannels[], status:\\\"ok\\\"|\\\"pendiente\\\"|\\\"bloqueado\\\"}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` patrimonio revisable + `[P A]` handoff a Juan, Carla y LAIA; sin publicar.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste de derechos; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), RAG (E), `ask_user` (E); sin autoridad jurídica.
- **GAP:** `SourceRights`; licencia no verificada; fuente sin fecha; derecho por canal incompleto.
- **Handoffs/UX/bitácora:** a Juan, Carla y LAIA; Documentos con estado; LAIA registra pieza bloqueada por derecho.

## A-13-7 · 15:00–15:50 · Contrastar escenarios de inversión con Antonio y LAIA
- **Objetivo:** decisiones pendientes contrastando escenarios de inversión con Antonio y LAIA.
- **Cadena:** 1) `[L E]` PG, tareas nativas, `ContinuityCampaign`, `EditorialPlan`, `ExpansionEconomics` y `CashPosition` (condicionales); `[D A]` aritmética exacta en decimal con moneda; separa coste observado de supuesto y previsión de caja; cada escenario etiquetado como hipótesis; sin compromiso de gasto; 2) `[C A] llm_generate` `investment-scenario@v1` → `InvestmentScenario{scenarioRef, currency, options[{optionRef, scope, costLines[], expectedEffectBasis, assumptions[], evidenceRefs[], reversible}], risks[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio, LAIA y fundador; sin decidir inversión.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `sales.quote.calculate` (A) solo con snapshot y aprobación, `files.ts` (E).
- **GAP:** `InvestmentScenario`; escenario como caja; coste sin fuente; decisión sin `humanDecisionRef`.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y fundador; Documentos con supuestos; LAIA separa coste de inversión.

## A-13-8 · 16:00–16:50 · Continuar producción y captación
- **Objetivo:** activos actuales manteniendo producción y captación sin interrupción.
- **Cadena:** 1) `[L E]` Marketing, WebStudio, `ContinuityCampaign`, `EditorialPlan`, `SourceRights` y `AssetMap` (condicionales); `[D A]` verifica que campañas y activos vigentes siguen activos con permiso y versión; deriva piezas a revisión; no publica ni gasta sin aprobación; 2) `[K E]` `webstudio.audit.html` sobre `web_artifact` aprobado (límite 32768) y `webstudio.artifact.inspect` si aplica; `webstudio.audit.html` no es crawler; si falta aprobación ⇒ `blocked`; 3) `[C A] llm_generate` `current-assets@v1` → `CurrentAssets{assetsRef, asOf, activeCampaigns[], preparedAssets[{assetRef, version, hash, status, permissionRef?, approvalRef?}], blocked[], unknowns[]}`; 4) `[P E] save_artifact` activos actuales; sin publicar.
- **SOPs nativos:** `auditar-web-lead` (E/A) patrón; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `webstudio.audit.html` (E), `webstudio.artifact.inspect` (E), `marketing_segment_audience` (A) solo referencia.
- **GAP:** `CurrentAssets`; pieza sin derecho; campaña detenida por exploración; activo obsoleto publicado.
- **Handoffs/UX/bitácora:** a Carla, Marcos y LAIA; Documentos con estado; LAIA registra producción y captación activas.

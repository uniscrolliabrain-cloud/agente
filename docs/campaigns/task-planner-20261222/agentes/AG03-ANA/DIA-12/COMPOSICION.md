# Ana — descomposición técnica granular D12

Ventana D12 (08:00–16:50), ocho sprints originales. Fuente [DIA-12 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-12.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-12.md` y dirección D12 (alianzas y expansión; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; R es una oportunidad compartida ficticia.

## A-12-1 · 08:00–08:50 · Explorar sectores no aprovechados
- **Objetivo:** mapa de mercados de sectores no aprovechados.
- **Cadena:** 1) `[L E] query_business` (Clientes), `read_web`/búsqueda y `RecurringQuestionMap` (condicionales); `[D A]` agrupa sectores por necesidad y territorio; marca los que ya cubre la cartera; una pregunta no es un sector; 2) `[C A] llm_generate` `sector-map@v1` → `MarketScan{scanRef, period, sectors[{sectorRef, needHypothesis, languageNotes, sourceRefs[], alreadyCovered:boolean, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` mapa de mercados; sin métrica inventada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` (E/A) evidencia pública.
- **Capacidades:** `read_web` (E), `/api/company` (E), `files.ts` (E).
- **GAP:** `MarketScan`; sector tomado como demanda; fuente caducada; territorio sin definir.
- **Handoffs/UX/bitácora:** a Marcos, Carla y LAIA; Documentos con periodo; LAIA separa sector de oportunidad.

## A-12-2 · 09:00–09:50 · Comparar lenguaje competencia y barreras
- **Objetivo:** hipótesis por sector comparando lenguaje, competencia y barreras.
- **Cadena:** 1) `[L E]` Marketing, RAG, `MarketScan`, `SourceRegistry` y `SourcedNotes` (condicionales); `[D A]` exige fuente pública por afirmación sobre competencia; distingue barrera declarada de barrera observada; sin comparativa sin fecha; 2) `[C A] llm_generate` `sector-hypothesis@v1` → `SectorHypothesis{hypothesisRef, sectorRef, languagePatterns[], competitors[{name, claim, sourceRef}], barriers[{barrier, evidenceRef, observed:boolean}], confidence, unknowns[]}`; 3) `[P E] save_artifact` hipótesis por sector; sin denostar competidores.
- **SOPs nativos:** `auditar-web-lead` (E/A); `verificar-base-contacto` (E) no aplica.
- **Capacidades:** `read_web` (E), RAG (E), `files.ts` (E).
- **GAP:** `SectorHypothesis`; competidor sin fuente; barrera supuesta; lenguaje ofensivo o promesa comparativa.
- **Handoffs/UX/bitácora:** a Marcos, Carla y LAIA; Documentos con fuentes; LAIA registra hipótesis por sector.

## A-12-3 · 10:00–10:50 · Investigar colaboradores complementarios
- **Objetivo:** candidatos de colaboradores complementarios con valor mutuo.
- **Cadena:** 1) `[L E] query_business` (Clientes, Ventas), `PartnerCandidate` y `OfferKnowledgeCard` (condicionales); `[D A]` valora complementariedad de oferta, canal y audiencia; detecta solape o conflicto; excluye exclusividad y compromisos no aprobados; 2) `[C A] llm_generate` `collaborator-candidate@v1` → `PartnerCandidate{candidateRef, organizationRef, complementarity, sharedAudience, sharedOpportunityRefs[], conflicts[], conditions[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` candidatos + `[P A]` handoff a Marcos y Carla; sin contacto ni acuerdo.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `query_business` (E), `files.ts` (E), `read_web` (E) solo evidencia pública.
- **GAP:** `PartnerCandidate`; complementariedad supuesta; exclusividad implícita; solape con oferta vigente.
- **Handoffs/UX/bitácora:** a Marcos, Carla y LAIA; Documentos con estado; LAIA registra candidato sin acuerdo.

## A-12-4 · 11:00–11:50 · Preparar activos iniciales de expansión
- **Objetivo:** prototipos de activos iniciales de expansión para revisión.
- **Cadena:** 1) `[L E]` Branding, WebStudio, `SectorHypothesis`, `PartnerCandidate` y `BrandingTokens` (condicionales); `[D A]` usa solo datos sintéticos y marca aprobada; sin referencias a clientes reales; cada prototipo declara sector y límite; 2) `[K E] branding.compile-design-tokens` solo con marca aprobada; `webstudio.audit.html` sobre `web_artifact` aprobado (límite 32768); `video_preview` (E) solo si hay pieza visual con identidad, claim y aprobación; si falta aprobación ⇒ `blocked`; 3) `[C A] llm_generate` `expansion-asset@v1` → `ExpansionPrototype{prototypeRef, version, sectorRef, hash, assetKind, sourceRefs[], permissionRef?, approvalRef?, reviewRequired:true, unknowns[]}`; 4) `[P E] save_artifact` prototipos; sin publicar ni enviar.
- **SOPs nativos:** `auditar-web-lead` (E/A) patrón; `plan-implementacion-piloto` (E) pasos.
- **Capacidades:** `branding.compile-design-tokens` (E), `webstudio.audit.html` (E), `vm.audit-web` (A) sandbox, `redes-package.ts` (E) hashes.
- **GAP:** `ExpansionPrototype`; prototipo con cliente identificable; marca sin aprobación; pieza tomada como publicada.
- **Handoffs/UX/bitácora:** a Carla, Pedro y LAIA; Documentos con hash y estado; LAIA registra prototipo no publicado.

## A-12-5 · 12:00–12:50 · Contrastar viabilidad de oferta con Pedro
- **Objetivo:** límites técnicos contrastando viabilidad de la oferta con Pedro.
- **Cadena:** 1) `[L E]` tareas nativas, Files, `ViabilityMap`, `TechnicalHypothesis`, `CapabilityStatus` y `ExpansionPrototype` (condicionales); `[D A]` cruza cada promesa del prototipo con capacidad demostrada, pendiente o no viable; lo no demostrado queda fuera de la oferta o condicionado; 2) `[C A] llm_generate` `offer-limits@v1` → `OfferLimits{limitsRef, prototypeRef, claims[{claimRef, capabilityState, limit, allowedChannels[]}], excludedClaims[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro, Carla y LAIA; sin promesa técnica.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) límites; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** tareas nativas (E), `files.ts` (E), catálogo de capacidades (E solo referencia).
- **GAP:** `OfferLimits`; capacidad pendiente ofertada; límite sin fuente; prototipo confundido con servicio.
- **Handoffs/UX/bitácora:** a Pedro, Carla y LAIA; Documentos con versión; LAIA registra límites de oferta.

## A-12-6 · 13:00–13:50 · Comparar costes y escenarios con Antonio
- **Objetivo:** economía condicionada comparando costes y escenarios con Antonio.
- **Cadena:** 1) `[L E]` PG, `EconomicScenario`, `SustainabilityScenario` y `OfferLimits` (condicionales); `[D A]` aritmética exacta en decimal con moneda; separa coste observado de supuesto; marca cada escenario como hipótesis; 2) `[C A] llm_generate` `expansion-economics@v1` → `ExpansionEconomics{economicsRef, prototypeRef, currency, scenarios[{scenarioRef, lines[], assumptions[], observedRefs[], unknowns[]}], risks[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio y LAIA; sin previsión presentada como hecho.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `files.ts` (E), `sales.quote.calculate` (A) solo con snapshot y aprobación.
- **GAP:** `ExpansionEconomics`; coste sin fuente; escenario como previsión; moneda sin declarar.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y LAIA; Documentos con supuestos; LAIA separa hipótesis de hecho.

## A-12-7 · 15:00–15:50 · Diseñar criterios de experimento y canales con Carla
- **Objetivo:** plan de prueba con criterios de experimento y canales, con Carla.
- **Cadena:** 1) `[L E]` Marketing, Redes, `MarketExperiment`, `OfferLimits`, `SectorHypothesis` y `CommunityContext` (condicionales); `[D A]` exige hipótesis, canal permitido, presupuesto máximo, criterio de éxito y de parada; sin permiso de canal no hay prueba; no pausa campañas vigentes; 2) `[C A] llm_generate` `test-plan@v1` → `TestPlan{planRef, experimentRef, hypotheses[], channels[{channelRef, permissionRef, audience, budgetCap}], successCriteria[], stopCriteria[], approvalRequired:true, unknowns[]}`; 3) `[P E] save_artifact` plan de prueba + `[P A]` handoff a Carla, Marcos y LAIA; sin ejecutar ni gastar.
- **SOPs nativos:** `primer-contacto` (E) no se ejecuta; `plan-implementacion-piloto` (E) pasos; `auditar-web-lead` (E) no aplica.
- **Capacidades:** Redes (`redes-package.ts` E) solo referencia, `marketing_segment_audience` (A) solo con snapshot, permiso y aprobación, `files.ts` (E).
- **GAP:** `TestPlan`; canal sin permiso; criterio de parada ausente; campaña vigente interrumpida.
- **Handoffs/UX/bitácora:** a Carla, Marcos y LAIA; Documentos con estado; `approvalRequired` visible.

## A-12-8 · 16:00–16:50 · Presentar opciones al fundador sin parar campañas
- **Objetivo:** decisiones de expansión presentadas al fundador sin parar campañas.
- **Cadena:** 1) `[L E]` `MarketScan`, `SectorHypothesis`, `PartnerCandidate`, `ExpansionPrototype`, `OfferLimits`, `ExpansionEconomics` y `TestPlan` (condicionales); `[D A]` reúne alternativas con coste, riesgo, canal y reversibilidad; separa hecho, hipótesis y decisión; verifica que campañas vigentes siguen activas; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}` y `DecisionDossier{dossierRef, windowRef, options[], campaignsPaused:false, decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA y Alfonso; ninguna decisión atribuida.
- **SOPs nativos:** `resumen-negocio` (E) formato; `preparar-propuesta-piloto` (E) no se ejecuta.
- **Capacidades:** `files.ts` (E), `save_artifact` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `DecisionDossier`; campaña pausada sin decisión; opción sin coste; decisión supuesta.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con versión; `decisionNeeded` explícito.

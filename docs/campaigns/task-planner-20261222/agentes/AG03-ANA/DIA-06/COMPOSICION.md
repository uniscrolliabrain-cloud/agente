# Ana — descomposición técnica granular D06

Ventana D06 (08:00–16:50), ocho sprints originales. Fuente [DIA-06 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-06.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-06.md` y dirección D06. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, campañas, publicaciones y proveedores.

## A-06-1 · Investigar asociaciones y medios locales
- **Objetivo:** mapa de canales con asociaciones y medios locales y fuentes.
- **Cadena:** 1) `[L E] query_business`/cartera y búsqueda web pública autorizada (condicionales); `[D A]` normaliza nombre, territorio, tipo (asociación, medio, comunidad) y fuente; deduplica por dominio; 2) `[C A] llm_generate` `local-channel-map@v1` → `LocalChannelMap{territoryRef, channels[{channelRef, kind, name, audienceNotes?, sourceRefs[], contactAllowed:boolean|"unknown", unknowns[]}], sourceLimits[]}`; 3) `[P E] save_artifact` mapa de canales; presencia pública no es permiso de contacto; Places (E) con límites query 3–500, limit 1–20, timeout 15 s.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` no busca.
- **Capacidades:** Google Places (E condicional), `files.ts` (E); sin scrapers nuevos.
- **GAP:** `LocalChannelMap`; fuente no conectada; contacto no verificado; presupuesto de créditos.
- **Handoffs/UX/bitácora:** a Carla, Marcos y LAIA; Documentos con fuentes; sin envío.

## A-06-2 · Evaluar comunidades y complementariedad
- **Objetivo:** candidatos con evidencia de comunidades y complementariedad.
- **Cadena:** 1) `[L E] recall_memory`/RAG y `LocalChannelMap`, `SharedDemandBrief`, lectura de reglas de comunidad (condicionales); `[D A]` puntúa pertinencia por evidencia (tema, actividad, solape), sin inventar audiencia ni tamaño; 2) `[C A] llm_generate` `community-fit@v1` → `CommunityFit{candidateRef, evidenceRefs[], fitHypothesis, audienceRisks[], participationRulesRefs[], unknowns[], verificationNeeded[]}`; 3) `[P E] save_artifact` candidatos con evidencia; afiliación no comprada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `verificar-base-contacto` (E/A) solo como aporte interpretativo.
- **Capacidades:** RAG (E), redes (E condicional), `files.ts` (E).
- **GAP:** `CommunityFit`; tamaño de comunidad sin fuente; reglas ausentes; incentivo no permitido.
- **Handoffs/UX/bitácora:** a Carla y Marcos; Documentos con evidencia; LAIA separa hipótesis de relación.

## A-06-3 · Diseñar valor mutuo con Marcos
- **Objetivo:** propuestas de colaboración con valor mutuo diseñadas con Marcos.
- **Cadena:** 1) `[L E]` `CommunityFit`, `ComplementarityHypothesis`, `ValueExchangeModel` y `ServiceContribution` (condicionales); `[D A]` comprueba coherencia de oferta, margen autorizado y ausencia de promesa; 2) `[C A] llm_generate` `mutual-value@v1` → `MutualValue{uRef, allyRef, valueForThem[], valueForUs[], evidenceRefs[], costRefs[], conditions[], decisionNeeded, unknowns[]}`; 3) `[K A] sales.quote.calculate` solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; si falta ⇒ sin cifra; 4) `[P E] save_artifact` propuestas de colaboración; sin compromiso.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `sales.quote.calculate` (A), `files.ts` (E), `marketing_segment_audience` (A).
- **GAP:** `MutualValue`; margen no confirmado; exclusividad; precio sin snapshot.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Alfonso; Documentos con versión; decisión humana explícita.

## A-06-4 · Crear presentaciones específicas
- **Objetivo:** dossier por aliado con presentaciones específicas y claims con fuente.
- **Cadena:** 1) `[L E]` `MutualValue`, `OfferKnowledgeCard`, `UsageRights` y `BrandResource` (condicionales); `[D A]` comprueba claims con fuente, derechos de marca y ausencia de datos de clientes; 2) `[K A] branding.compile-design-tokens` y `video_preview` 1.1.0 como familias candidatas (aprobación, at-most-once); 3) `[C A] llm_generate` `ally-deck@v1` → `AllyDeck{deckRef, allyRef, version, sections[{title, body, claimRefs[], mediaRefs[]}], rightsRefs[], reviewState, approvedBy?}`; 4) `[P E] save_artifact` dossier por aliado; sin publicar ni enviar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `primer-contacto` no.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `video_preview` 1.1.0 (A), `vm.propuesta` (A) borrador sandbox.
- **GAP:** `AllyDeck`; dato de cliente reutilizado sin permiso; claim sin fuente; versión no aprobada.
- **Handoffs/UX/bitácora:** a Marcos, Carla y Juan; Documentos con versión; LAIA no confunde dossier con envío.

## A-06-5 · Preparar aportaciones útiles con Carla
- **Objetivo:** contenido no intrusivo y útil para comunidades, preparado con Carla.
- **Cadena:** 1) `[L E]` `CommunityFit`, `QuestionMap` y reglas del canal (condicionales); `[D A]` comprueba utilidad, ausencia de venta encubierta, incentivos y datos personales; 2) `[C A] llm_generate` `useful-contribution@v1` → `UsefulContribution{contributionRef, channelRef, theme, format, textDraftRef, evidenceRefs[], valueForMembers, limits[], status:"draft"|"blocked"}`; 3) `[P E] save_artifact` contenido no intrusivo; publicación es paso distinto con aprobación.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `verificar-base-contacto` no.
- **Capacidades:** `vm.social-post-prepare` (E), `redes-package.ts` (E) manifiesto; `video_preview` (A).
- **GAP:** `UsefulContribution`; regla de comunidad ausente; promesa comercial encubierta; sin publicación.
- **Handoffs/UX/bitácora:** a Carla y Marcos; Documentos con estado; LAIA registra borrador.

## A-06-6 · Comparar costes de distribución con Antonio
- **Objetivo:** escenarios económicos de costes de distribución con Antonio.
- **Cadena:** 1) `[L E]` `ChannelCost`, `CashForecast`, `ServiceContribution` y `MutualValue` (condicionales); `[D A]` compara canales con gasto autorizado y coste atribuible; moneda explícita; la aritmética es de Antonio; 2) `[C A] llm_generate` `distribution-cost@v1` → `DistributionCost{channelRefs[], scenarios[{scenarioRef, spend?, currency?, assumptions[], evidenceRefs[], unknowns[]}], recommendationBasis, attribution:"comprobada"|"parcial"|"insuficiente"}`; 3) `[P E] save_artifact` escenarios económicos; escenario no es gasto comprometido.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `marketing_segment_audience` (A) no es medición.
- **GAP:** `DistributionCost`; atribución insuficiente; comisión de aliado sin contrato; gasto no aprobado.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Alfonso; Documentos con supuestos; sin incurrir en gasto.

## A-06-7 · Preparar solicitudes de autorización
- **Objetivo:** cola de decisiones con solicitudes de autorización claras y completas.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `AllyDeck`, `UsefulContribution`, `DistributionCost` y `UsageRights` (condicionales); `[D A]` agrupa qué requiere aprobación (contacto, publicación, gasto, compromiso), con alcance, coste, riesgo y fecha; 2) `[C A] llm_generate` `approval-queue@v1` → `ApprovalQueue{items[{itemRef, action, scope, costRefs[], riskRefs[], evidenceRefs[], approverRef, approvalRecordRef?, status:"pendiente"|"aprobada"|"rechazada"}], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Alfonso y fundador; sin ejecutar la acción solicitada.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` no se ejecuta.
- **Capacidades:** Kernel/aprobaciones (E) referencia, tareas/runtime nativos (E); sin aprobación simulada.
- **GAP:** `ApprovalQueue`; aprobación verbal sin registro; solicitud incompleta; `approvalRecordRef` vacío.
- **Handoffs/UX/bitácora:** a Alfonso y fundador; cola con estado; LAIA solo registra aprobación real.

## A-06-8 · Mantener campañas inmediatas y explorar otros canales
- **Objetivo:** cartera de iniciativas que mantiene campañas inmediatas y explora otros canales.
- **Cadena:** 1) `[L E]` `CohortComparison`, `CacReview`, `QualityCheck`, `ContinuityOptions` y `CommunityFit` (condicionales); `[D A]` verifica cobertura y prioriza por evidencia y coste; no declara ganador con muestra insuficiente; 2) `[C A] llm_generate` `initiative-portfolio@v1` → `InitiativePortfolio{asOf, initiatives[{initiativeRef, kind:"inmediata"|"exploracion", channelRef, evidenceRefs[], costRefs[], status, nextStep, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` cartera de iniciativas; `auditar-web-lead`/`webstudio.artifact.inspect` solo sobre artefacto aprobado si aplica.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `auditar-web-lead` (E/A) lectura pública.
- **Capacidades:** RAG (E), `webstudio.artifact.inspect` (E/A), `files.ts` (E).
- **GAP:** `InitiativePortfolio`; atribución insuficiente; coste ausente; evaluación D06 y corte LAIA; propuesta D07 sin iniciar.
- **Handoffs/UX/bitácora:** a Carla, Marcos, Antonio y Alfonso; Documentos con fuentes y desconocidos.

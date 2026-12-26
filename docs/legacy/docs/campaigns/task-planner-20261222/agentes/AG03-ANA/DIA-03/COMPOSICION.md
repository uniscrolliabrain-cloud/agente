# Ana — descomposición técnica granular D03

Ventana D03 (08:00–16:50), ocho sprints originales. Fuente [DIA-03 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-03.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-03.md` y dirección D03. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, campañas y proveedores.

## A-03-1 · Identificar oportunidades maduras sin asumir venta
- **Objetivo:** cola de apoyo comercial para oportunidades maduras sin asumir venta.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de `MatureOpportunity` y `OfferDraft` (condicionales); `[D A]` cruza por `leadRef`/revisión y detecta materiales que faltan; 2) `[C A] llm_generate` `sales-support-queue@v1` → `SalesSupportItem{leadRef, offerRef, needRefs[], gapRefs[], proposedSupport, status:"pending"|"ready", unknowns[]}`; 3) `[P E] save_artifact` cola de apoyo; oportunidad madura no es venta; no contactar por cuenta propia.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E), `files.ts` (E); sin capacidad de envío.
- **GAP:** `SalesSupportItem`; aceptación solo con `AcceptanceRecord`; sin datos inventados de cierre.
- **Handoffs/UX/bitácora:** a Marcos y Carla; cola con estado; LAIA no confunde apoyo con cobro.

## A-03-2 · Clasificar objeciones por evidencia
- **Objetivo:** matriz de objeciones clasificadas por evidencia disponible.
- **Cadena:** 1) `[L E] read_mail_thread`/hilos autorizados y `ObjectionResponse`/`ConversationClass` (condicionales); `[D A]` agrupa objeciones equivalentes y comprueba si existe evidencia que las responda; 2) `[C A] llm_generate` `objection-matrix@v1` → `ObjectionMatrix{objectionKey, objectionRefs[], category, evidenceRefs[], gapRefs[], proposedMaterial, unknowns[]}`; 3) `[P E] save_artifact` matriz; objeción sin evidencia ⇒ hueco de material, no respuesta inventada.
- **SOPs nativos:** `verificar-base-contacto` (E/A) referencia; `revisar-pipeline` (E) patrón.
- **Capacidades:** RAG (E), `files.ts` (E).
- **GAP:** `ObjectionMatrix`; objeción técnica requiere respuesta de Pedro; objeción económica de Antonio.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y Carla; matriz con evidencia y huecos.

## A-03-3 · Crear comparativas de alcance verificables
- **Objetivo:** material de decisión con comparativas de alcance verificables.
- **Cadena:** 1) `[L E]` `ScopeRevision`, `ScopeOption` y `PriceScenario` (condicionales); `[D A]` comprueba que cada afirmación y cifra tiene fuente autorizada; 2) `[K A] branding.compile-design-tokens` para identidad aprobada; 3) `[C A] llm_generate` `scope-comparison@v1` → `ScopeComparison{comparisonRef, optionsRefs[], criteria[], claimRefs[], priceRefs[], unknowns[], status:"draft"|"blocked"}`; 4) `[P E] save_artifact` material; sin snapshot aprobado no hay columna de precio.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) referencia de claims; `plan-implementacion-piloto` (E) límites.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `vm.propuesta` (A) borrador sandbox; `sales.quote.calculate` (A) solo con snapshot.
- **GAP:** `ScopeComparison`; cifra sin fuente; comparación que promete resultados; sin publicación.
- **Handoffs/UX/bitácora:** a Marcos y Alfonso; Documentos con estado y versión.

## A-03-4 · Adaptar demos de Pedro a dudas concretas
- **Objetivo:** demostraciones revisables adaptadas a dudas concretas.
- **Cadena:** 1) `[L E]` `demoRef` acreditado, `DemoEvidence`, `ObjectionMatrix` y `ScriptSpec` (condicionales); 2) `[C A] llm_generate` `demo-adaptation@v1` → `DemoAdaptation{demoRef, objectionRef, sceneRefs[], syntheticDataRefs[], claimRefs[], duration, channel, rightsRefs[], status:"draft"|"blocked"}`; 3) `[K A] video_preview` 1.1.0, `motion.behavior.compile`, `vm.social-post-prepare` como familias candidatas (at-most-once, `reviewRequired`); 4) `[P E] save_artifact` demo revisable; demo sin recibo ⇒ bloqueada.
- **SOPs nativos:** `auditar-web-lead` no; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (E/A).
- **GAP:** `DemoAdaptation`; derechos y claim; etiqueta sintética; sin publicación.
- **Handoffs/UX/bitácora:** a Pedro y Carla; Alfonso aprueba uso; Documentos con versión.

## A-03-5 · Preparar campañas sectoriales independientes
- **Objetivo:** activos pendientes de autorización para campañas sectoriales independientes.
- **Cadena:** 1) `[L E]` `SegmentBrief`, `CampaignBrief`, `MessageSpec` y `LandingSpec` (condicionales); `[D A]` comprueba presupuesto máximo, periodo, criterio de parada y permisos; 2) `[C A] llm_generate` `campaign-brief@v1` → `CampaignBrief{campaignKey, revision, offerRef, audienceRef, problemRef, channel, cta, claimsAllowed[], budgetLimit?, currency?, start?, end?, stopCriteria[], approvalRef?}`; 3) `[K A] marketing_segment_audience` 1.1.0 (snapshot/revisión/permiso/aprobación, salida 512 KiB) como familia candidata; `webstudio.artifact.inspect` solo artefacto aprobado; 4) `[P E] save_artifact` activos con `approvalNeeded`; nunca `scheduled` sin aprobación.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `primer-contacto` no.
- **Capacidades:** `marketing_segment_audience` (A), `vm.social-post-prepare` (E/A), `vm.propuesta` (A), `branding.compile-design-tokens` (A).
- **GAP:** `CampaignBrief`; proveedor no asumido; aprobación de contenido ≠ aprobación de gasto; gasto solo por Alfonso.
- **Handoffs/UX/bitácora:** a Carla (canales), Antonio (presupuesto) y Alfonso (decisión); activos con estado.

## A-03-6 · Contrastar origen de oportunidades y costes
- **Objetivo:** atribución condicionada: cruzar origen de oportunidades con costes.
- **Cadena:** 1) `[L E]` eventos/utm declarados, `MeasurementPlan` y `AcquisitionScenario` (condicionales); `[D A]` denominadores, fuente, periodo, cobertura y deduplicación; si atribución insuficiente ⇒ `unknown`; 2) `[C A] llm_generate` `attribution-review@v1` → `AttributionReview{campaignKey, opportunityRefs[], sourceRefs[], costRefs[], attribution:"comprobada"|"parcial"|"insuficiente", unknowns[]}`; 3) `[P E] save_artifact` atribución condicionada; no afirmar CAC ni ventas por coincidencia temporal.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `sales.quote.calculate` (A) no aplica a atribución.
- **GAP:** `AttributionReview`; sin denominador ⇒ `unknown`; Antonio confirma caja.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Alfonso; estado explícito de atribución.

## A-03-7 · Preparar criterios de permiso para futuros casos
- **Objetivo:** checklist de derechos para futuros casos, sin activar nada.
- **Cadena:** 1) `[L E]` fuentes actuales de casos/testimonios y `BrandResource` de Juan (condicionales); `[D A]` comprueba consentimiento, vigencia, canal y revocación; 2) `[C A] llm_generate` `rights-checklist@v1` → `RightsChecklist{itemRef, useAllowed[], consentRefs[], restrictions[], expiry?, reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` checklist; sin consentimiento vigente ⇒ uso prohibido; Juan verifica base y Alfonso aprueba.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporta evaluación candidata; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo.
- **GAP:** `RightsChecklist`; testimonio sin permiso; revocación; no es asesoramiento jurídico.
- **Handoffs/UX/bitácora:** a Juan y Alfonso; checklist revisable; LAIA registra propuesta, no permiso.

## A-03-8 · Revisar retrasos de conversión y nuevas hipótesis
- **Objetivo:** plan de mejora ante retrasos de conversión con nuevas hipótesis etiquetadas.
- **Cadena:** 1) `[L E]` eventos reales, `ObjectionMatrix`, `AttributionReview` y estado de Marcos (condicionales); `[D A]` calcula tiempos y tasas solo con denominador y cobertura; si faltan ⇒ `unknown`; 2) `[C A] llm_generate` `conversion-review@v1` → `ConversionReview{period, counts, unknowns, hypotheses[{hypothesisRef, evidenceRefs[], testProposal}], nextExperiment?}`; 3) `[P E] save_artifact` plan de mejora; hipótesis no es causa; sin declarar ganador con muestra insuficiente.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `files.ts` (E); sin campaña activada.
- **GAP:** `ConversionReview`; atribución insuficiente; evaluación D03 y corte LAIA con cursor; propuesta D04 sin iniciar.
- **Handoffs/UX/bitácora:** a Marcos, Carla y Juan; plan con fuentes y desconocidos.

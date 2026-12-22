# Ana — descomposición técnica granular D08

Ventana D08 (08:00–16:50), ocho sprints originales. Fuente [DIA-08 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-08.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-08.md` y dirección D08. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, campañas, publicaciones y proveedores. K y L son hipótesis narrativas.

## A-08-1 · Actualizar segmentos según señales reales
- **Objetivo:** prioridades revisadas de segmentos a partir de señales reales de la segunda ola.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de `MessageFunnel`, `AttributionReview`, `ReceptionSignals`, `SegmentBrief` y `SegmentAudit` (condicionales); `[D A]` actualiza segmentos solo con evidencia (consultas cualificadas, necesidades observadas), separa impresión y muestra pequeña; 2) `[C A] llm_generate` `segment-refresh@v1` → `SegmentRefresh{asOf, segments[{segmentRef, evidenceRefs[], signals[], confidence, priorPriority, newPriority, rationale, unknowns[]}], dropped[], gaps[]}`; 3) `[P E] save_artifact` prioridades revisadas; sin fuente no hay cambio de prioridad.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `marketing_segment_audience` (A), `files.ts` (E), `clientes.case.read` (E, binding).
- **GAP:** `SegmentRefresh`; señal sin denominador; segmento sin fuente; atribución desconocida.
- **Handoffs/UX/bitácora:** a Marcos, Carla y LAIA; Documentos con evidencia; LAIA no afirma retorno real.

## A-08-2 · Diseñar nueva generación de campañas
- **Objetivo:** familias creativas de nueva generación orientadas a las ofertas más eficaces.
- **Cadena:** 1) `[L E]` `SegmentRefresh`, `CampaignCandidate`, `OfferKnowledgeCard` y `UsageRights` (condicionales); `[D A]` comprueba claim con fuente, derecho vigente y coherencia con alcance; 2) `[K A] branding.compile-design-tokens` y `marketing_segment_audience` 1.1.0 como familias candidatas (aprobación, 512 KiB); 3) `[C A] llm_generate` `campaign-family@v1` → `CampaignFamily{familyRef, segmentRefs[], offerRefs[], angle, claimsRefs[], assetsDraftRefs[], channels[], rightsRefs[], status:"draft"|"blocked", approvalNeeded, unknowns[]}`; 4) `[P E] save_artifact` familias creativas; sin lanzar ni gastar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `primer-contacto` no.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `marketing_segment_audience` (A), `vm.propuesta` (A), `files.ts` (E).
- **GAP:** `CampaignFamily`; oferta no aprobada; derecho ausente; gasto no aprobado.
- **Handoffs/UX/bitácora:** a Carla, Marcos y Alfonso; Documentos con versión; LAIA no confunde borrador con publicado.

## A-08-3 · Producir contenidos educativos y demos
- **Objetivo:** activos de campaña de contenido educativo y demos con etiqueta y derechos.
- **Cadena:** 1) `[L E]` `CampaignFamily`, `SectorDemo`, `DemoAccuracy`, `ContentFamily` y `BrandResource` (condicionales); `[D A]` verifica que la demo use datos sintéticos y que el contenido no prometa producto; 2) `[C A] llm_generate` `campaign-asset@v1` → `CampaignAsset{assetRef, version, familyRef, kind:"educativo"|"demo"|"carrusel"|"texto", textRef, mediaRefs[], syntheticData?:boolean, claimRefs[], rightsRefs[], limits[], status:"draft"|"blocked"}`; 3) `[K A] video_preview` 1.1.0, `motion.behavior.compile`, `vm.social-post-prepare`, `vm.gmb-post-prepare` (recibo, `reviewRequired`, at-most-once); IAMotion (N/A) no asumido; 4) `[P E] save_artifact` activos de campaña; sin publicar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `auditar-web-lead` no.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `branding.compile-design-tokens` (A).
- **GAP:** `CampaignAsset`; IAMotion sin contrato observado; claim sin fuente; etiqueta sintética ausente.
- **Handoffs/UX/bitácora:** a Carla, Pedro y Juan; Documentos con versión; LAIA registra artefactos.

## A-08-4 · Adaptar páginas y CTA
- **Objetivo:** landings probadas con CTA adaptado por segmento y con prueba de recepción.
- **Cadena:** 1) `[L E]` `CampaignFamily`, `LandingSpec`, `LandingAudit`, `BookingPaymentFlow` y destino de prueba propio (condicionales); `[D A]` comprueba CTA, destino, formulario, política de privacidad y manejo de error; sin datos reales de terceros; 2) `[K E/A] webstudio.artifact.inspect` sobre artefacto aprobado y `vm.audit-web` (solo lectura); `[D E/A] code_run`/`code_await` en sandbox para prueba de recepción controlada; 3) `[C A] llm_generate` `landing-test@v1` → `LandingTest{landingRef, version, segmentRef, ctaRef, destinationRef, checksRefs[], tests[{caseRef, expected, outputRef, pass}], limitations[], unknowns[]}`; 4) `[P E] save_artifact` landings probadas; sin publicar en dominio real sin aprobación.
- **SOPs nativos:** `auditar-web-lead` (E/A) lectura pública; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `webstudio.artifact.inspect` (E/A), `vm.audit-web` (E), `code_run`/`code_await` (E), `files.ts` (E).
- **GAP:** `LandingTest`; dominio real no tocado; prueba sintética no demuestra proveedor; límite 32768.
- **Handoffs/UX/bitácora:** a Pedro (revisión) y Carla; Documentos con versión; LAIA registra artefacto, no publicación.

## A-08-5 · Coordinar recepción de consultas con Marcos
- **Objetivo:** handoff de leads con recepción de consultas coordinada con Marcos.
- **Cadena:** 1) `[L E]` `LandingTest`, `MessageFunnel`, `InboundItem` y `OpportunityHypothesis` (condicionales); `[D A]` define qué constituye consulta cualificada, comprueba consentimiento y excluye baja; 2) `[C A] llm_generate` `lead-handoff@v1` → `LeadHandoff{items[{inquiryRef, sourceRefs[], segmentRef, qualificationBasis, consentRefs[], evidenceRefs[], qualified:boolean, reasons[], nextStep}], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos por tareas nativas; no crea oportunidad sin evidencia de interés.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` no.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), conectores (E condicionales).
- **GAP:** `LeadHandoff`; consulta sin consentimiento; formulario no conectado en real; atribución desconocida.
- **Handoffs/UX/bitácora:** a Marcos, Carla y LAIA; Documentos con interés y consentimiento; LAIA separa consulta de venta.

## A-08-6 · Adaptar comunicación por comunidad con Carla
- **Objetivo:** variantes de distribución adaptadas por comunidad con Carla, legítimas y no intrusivas.
- **Cadena:** 1) `[L E]` `CommunityContext`, `RelationMap`, `CampaignAsset`, `UsefulContribution` y `CampaignFamily` (condicionales); `[D A]` comprueba reglas comunitarias, ausencia de venta encubierta e incentivos; 2) `[C A] llm_generate` `distribution-variant@v1` → `DistributionVariant{variantRef, communityRef, familyRef, assetRefs[], adaptation, ruleRefs[], rightsRefs[], limits[], status:"draft"|"blocked"|"excluded", unknowns[]}`; 3) `[P E] save_artifact` variantes de distribución; sin publicar ni contactar.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` no se ejecuta.
- **Capacidades:** `marketing_segment_audience` (A), `vm.social-post-prepare` (E), `files.ts` (E).
- **GAP:** `DistributionVariant`; regla comunitaria ausente; incentivo prohibido; dato sensible.
- **Handoffs/UX/bitácora:** a Carla, Juan y LAIA; Documentos con estado; LAIA no convierte comunidad en canal propio.

## A-08-7 · Comparar inversión aprobada y alternativa orgánica
- **Objetivo:** escenarios y límites comparando inversión aprobada con alternativa orgánica.
- **Cadena:** 1) `[L E]` `DistributionCost`, `AcquisitionWeek`, `CashFlowScenario`, `LiquidityScenario` y gasto efectivamente aprobado (condicionales); `[D A]` modela escenario con gasto aprobado y escenario orgánico sin gasto con aritmética exacta y moneda; separa propuesto/autorizado/comprometido; la liquidez es de Antonio; 2) `[C A] llm_generate` `investment-organic@v1` → `InvestmentOrganic{scenarios[{scenarioRef, kind:"aprobada"|"organica", spend?, currency?, assumptions[], evidenceRefs[], expectedBasis, limits[], unknowns[]}], comparisonBasis, recommendationBasis}`; 3) `[P E] save_artifact` escenarios y límites; orgánico no es gratis; sin retorno garantizado.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `files.ts` (E).
- **GAP:** `InvestmentOrganic`; gasto no aprobado; atribución insuficiente; coste de tiempo ignorado.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Alfonso; Documentos con supuestos; decisión humana explícita.

## A-08-8 · Preparar publicación autorizada y medir recibos
- **Objetivo:** estado real de campaña con publicación autorizada y recibos medidos.
- **Cadena:** 1) `[L E]` `CampaignAsset`, `DistributionVariant`, `ReviewOptions`, `PublishReceipt` y `UsageRights` (condicionales); `[D A]` verifica aprobación por activo y versión, canal, derechos y recibo; sin recibo queda `pending`; 2) `[C A] llm_generate` `campaign-state@v1` → `CampaignState{asOf, items[{assetRef, version, channelRef, approvalRef?, publishReceiptRef?, state:"borrador"|"aprobado"|"pendiente_recibo"|"publicado"|"rechazado", evidenceRefs[]}], receiptsMeasured[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` estado real de campaña; [A E] la publicación efectiva es externa y solo la confirma su recibo; fuera de disponibilidad se prepara para el momento permitido.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `auditar-web-lead` no.
- **Capacidades:** `redes-package.ts` (E) manifiesto, `vm.social-post-prepare` (E), conectores (E condicionales); sin publicación propia.
- **GAP:** `CampaignState`; recibo no reconciliado; aprobación por activo ausente; evaluación D08 y corte LAIA; propuesta D09 sin iniciar.
- **Handoffs/UX/bitácora:** a Carla, Marcos, Alfonso y LAIA; Documentos con estado y recibo; LAIA no confunde aprobado con publicado.

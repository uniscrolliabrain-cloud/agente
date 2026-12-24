# Ana — descomposición técnica granular D05

Ventana D05 (08:00–16:50), ocho sprints originales. Fuente [DIA-05 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-05.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-05.md` y dirección D05. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, campañas y proveedores.

## A-05-1 · Leer impresiones, clics, consultas y propuestas disponibles
- **Objetivo:** datos con cobertura: leer impresiones, clics, consultas y propuestas disponibles.
- **Cadena:** 1) `[L E] query_business`/informes de canales aprobados (Marketing/analítica condicionales) y `save_artifact`; `[D A]` normaliza origen, periodo, canal, deduplica por evento y calcula cobertura; eventos ausentes se declaran ausentes, no cero ficticio; 2) `[C A] llm_generate` `marketing-data-read@v1` → `MarketingDataRead{periodRef, sourceRefs[], counts[{metric, value?, coverage, unknowns[]}], dedupeKey, accessLimits[]}`; 3) `[P E] save_artifact` datos con cobertura.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `marketing_segment_audience` 1.1.0 (A), RAG (E), `files.ts` (E); sin proveedor de anuncios asumido.
- **GAP:** `MarketingDataRead`; métricas sin denominador; fuente no conectada; dato personal innecesario.
- **Handoffs/UX/bitácora:** a Carla y LAIA; Analítica con fuente y cobertura; LAIA no inventa métricas.

## A-05-2 · Comparar cohortes y denominadores
- **Objetivo:** métricas comparables: comparar cohortes y denominadores homogéneos.
- **Cadena:** 1) `[L E]` `MarketingDataRead` y eventos de consulta/propuesta (condicionales); `[D A]` define cohortes por periodo y fuente, verifica denominadores, deduplica y calcula tasas exactas; denominador cero ⇒ `unknown`; 2) `[C A] llm_generate` `cohort-compare@v1` → `CohortComparison{cohortRefs[], metricDefs[], values[], unknowns[], limitations[], sourceRefs[]}`; 3) `[P E] save_artifact` métricas comparables; cohortes no homogéneas quedan marcadas.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cálculos; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de analítica nueva; `files.ts` (E).
- **GAP:** `CohortComparison`; muestra insuficiente; cambios de definición; atribución insuficiente.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Documentos con definiciones y cobertura; sin declarar ganador con muestra insuficiente.

## A-05-3 · Contrastar calidad de oportunidades con Marcos
- **Objetivo:** señales de intención: contrastar calidad de oportunidades con Marcos.
- **Cadena:** 1) `[L E]` `MatureOpportunity`, `FunnelMeasure` y `save_artifact` de Marcos (condicionales); `[D A]` cruza por `leadRef`/revisión y comprueba evidencia de intención; 2) `[C A] llm_generate` `intent-signals@v1` → `IntentSignals{opportunityRef, signalRefs[{kind, evidenceRef, confirmed}], qualityBand, evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` señales de intención; no equiparar clic o consulta con compra.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E), `files.ts` (E); sin envío.
- **GAP:** `IntentSignals`; señal duplicada; sin evidencia de intención; calidad no es venta.
- **Handoffs/UX/bitácora:** a Marcos y Carla; Documentos con estado; LAIA separa señal de resultado.

## A-05-4 · Evaluar coste de adquisición con Antonio
- **Objetivo:** CAC solo si atribuible; evaluar coste de adquisición con Antonio.
- **Cadena:** 1) `[L E]` `AcquisitionAttribution`/`CashForecast` de Antonio y gasto autorizado (condicionales); `[D A]` CAC solo con gasto atribuible y clientes atribuibles; si falta denominador o atribución ⇒ `unknown`; separa coste propuesto/autorizado/comprometido/caja; 2) `[C A] llm_generate` `cac-review@v1` → `CacReview{campaignKey, spend?, currency, attributedClients?, cac?, attribution:"comprobada"|"parcial"|"insuficiente", assumptions[], unknowns[]}`; 3) `[P E] save_artifact` CAC condicionado; el cálculo exacto es de Antonio.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de gasto; `sales.quote.calculate` (A) no aplica a CAC.
- **GAP:** `CacReview`; coincidencia temporal prohibida como atribución; moneda mixta; aprobación de gasto de Alfonso.
- **Handoffs/UX/bitácora:** a Antonio y Marcos; estado explícito de atribución; no afirmar retorno real.

## A-05-5 · Crear variantes para segmentos prometedores
- **Objetivo:** creatividades versionadas para segmentos prometedores.
- **Cadena:** 1) `[L E] recall_memory` brief, `SegmentBrief` y `SharedDemandBrief` (condicionales); `[D A]` comprueba claims con fuente, derechos y límites de canal; 2) `[K A] branding.compile-design-tokens` y `marketing_segment_audience` 1.1.0 como familias candidatas (aprobación, 512 KiB); 3) `[C A] llm_generate` `creative-variant@v1` → `CreativeVariant{creatorRef, segmentRef, channel, format, text, claimRefs[], landingRef?, rightsRefs[], reviewState, approvedBy?}`; 4) `[P E] save_artifact` creatividades versionadas; borrador, revisión, aprobado y publicado son distintos.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `primer-contacto` no.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `marketing_segment_audience` (A), `vm.social-post-prepare` (E/A), `vm.propuesta` (A).
- **GAP:** `CreativeVariant`; claim sin fuente; derecho ausente; sin publicación ni gasto.
- **Handoffs/UX/bitácora:** a Carla y Alfonso; Documentos con versión; LAIA no confunde borrador con publicado.

## A-05-6 · Explorar ofertas poco comunicadas
- **Objetivo:** nuevas hipótesis sobre ofertas poco comunicadas, con fuentes.
- **Cadena:** 1) `[L E]` `OfferKnowledgeCard`, `FunnelMeasure` y datos de conversación (condicionales); `[D A]` identifica ofertas con poca comunicación sin afirmar causa; 2) `[C A] llm_generate` `undercommunicated@v1` → `OfferHypothesis{offerRef, evidenceRefs[], communicationGapHypothesis, riskRefs[], testProposal, unknowns[]}`; 3) `[K A] webstudio.artifact.inspect` solo sobre artefacto aprobado si aplica; `[P E] save_artifact` nuevas hipótesis; sin prometer retorno.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` (E/A) si hay landing pública autorizada.
- **Capacidades:** RAG (E), `webstudio.artifact.inspect` (E/A), `sales.quote.calculate` (A) solo con snapshot.
- **GAP:** `OfferHypothesis`; fuente vencida; oferta sin alcance; hipótesis no es conclusión.
- **Handoffs/UX/bitácora:** a Marcos, Carla y Juan; Documentos con fuentes y desconocidos.

## A-05-7 · Revisar accesibilidad y claridad de activos
- **Objetivo:** pruebas de calidad de accesibilidad y claridad de activos.
- **Cadena:** 1) `[L E]` activos versionados (`LandingSpec`, `CreativeVariant`, `ContentFamily`) y su ref; `[D A]` reglas deterministas de accesibilidad/claridad sobre el artefacto aprobado (contraste, estructura, texto alternativo, claridad de CTA), sin navegador real; 2) `[K E/A] webstudio.artifact.inspect` sobre `web_artifact` aprobado; 3) `[D E/A] code_run`/`code_await` si prueba gobernada en sandbox; 4) `[P E] save_artifact` `QualityCheck{assetRef, version, checks[{checkRef, result, evidenceRef}], findings[], limitations[], unknowns[]}`; sin métricas reales de impacto.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia pública si aplica.
- **Capacidades:** `webstudio.artifact.inspect` (E/A), `vm.audit-web` (E), `code_run` (E), `files.ts` (E).
- **GAP:** `QualityCheck`; artefacto no aprobado; límite 32768 caracteres; accesibilidad no certificada sin herramienta real.
- **Handoffs/UX/bitácora:** a Carla, Pedro y Juan; Documentos con pruebas y límites.

## A-05-8 · Preparar decisiones de continuidad o cambio
- **Objetivo:** experimentos revisables que preparen continuidad o cambio.
- **Cadena:** 1) `[L E]` `CohortComparison`, `CacReview`, `OfferHypothesis`, `QualityCheck` y `LearningProposal` (condicionales); `[D A]` prioriza por evidencia y coste, sin declarar ganador con muestra insuficiente; 2) `[C A] llm_generate` `continuity-options@v1` → `ContinuityOptions{decisionRef, options[{optionRef, action, evidenceRefs[], costRefs[], riskRefs[], reversible}], nextExperiment?, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio, Carla, Alfonso y LAIA; experimento no se lanza aquí.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), tareas/runtime nativos (E); sin gasto ni publicación.
- **GAP:** `ContinuityOptions`; opción sin coste; decisión ya tomada; evaluación D05 y corte LAIA con cursor; propuesta D06 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, Antonio, Carla y LAIA; opciones con fuentes y desconocidos.

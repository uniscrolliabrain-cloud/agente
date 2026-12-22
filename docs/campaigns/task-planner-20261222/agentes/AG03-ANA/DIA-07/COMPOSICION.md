# Ana — descomposición técnica granular D07

Ventana D07 (08:00–16:50), ocho sprints originales. Fuente [DIA-07 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-07.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-07.md` y dirección D07. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, campañas, publicaciones y proveedores.

## A-07-1 · Reconstruir activos y publicaciones reales
- **Objetivo:** inventario versionado de activos y publicaciones reales de la semana.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `CreativeVariant`, `AllyDeck`, `LandingSpec`, `PublishReceipt` y programación (condicionales); `[D A]` reconstruye versión, estado (borrador/revisado/aprobado/publicado) y fecha con recibo; publicación sin recibo queda `pending`; 2) `[C A] llm_generate` `asset-inventory@v1` → `AssetInventory{periodRef, assets[{assetRef, version, kind, state, publishedAt?, receiptRef?, rightsRefs[], sourceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` inventario versionado; borrador no es publicado.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `redes-package.ts` (E) manifiesto; sin publicación.
- **GAP:** `AssetInventory`; publicación sin recibo; versión duplicada; derecho caducado.
- **Handoffs/UX/bitácora:** a Carla, Juan y LAIA; Documentos con versión y recibo; LAIA separa borrador de publicado.

## A-07-2 · Relacionar mensajes y audiencias con consultas
- **Objetivo:** embudo con fuentes relacionando mensajes y audiencias con consultas y oportunidades cualificadas.
- **Cadena:** 1) `[L E]` `MarketingDataRead`, `CohortComparison`, `AssetInventory` y eventos de consulta (condicionales); `[D A]` relaciona por `assetRef`/UTM/fuente declarada, deduplica por evento y exige denominador; impresiones no son oportunidades; 2) `[C A] llm_generate` `message-funnel@v1` → `MessageFunnel{periodRef, rows[{assetRefs[], audienceRef, impressions?, visits?, inquiries?, qualified?, qualifiedBasisRefs[], attribution:"comprobada"|"parcial"|"insuficiente", unknowns[]}], limits[]}`; 3) `[P E] save_artifact` embudo con fuentes; sin fila cuando no hay fuente.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cálculos; `resumen-negocio` (E) formato.
- **Capacidades:** `marketing_segment_audience` (A), `files.ts` (E); sin analítica nueva.
- **GAP:** `MessageFunnel`; UTM ausente; atribución insuficiente; impresiones tomadas como oportunidades.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Analítica con cobertura; sin declarar ganador con muestra insuficiente.

## A-07-3 · Contrastar propuestas y cobros con Marcos y Antonio
- **Objetivo:** atribución verificable o desconocida contrastando propuestas y cobros.
- **Cadena:** 1) `[L E]` `MessageFunnel`, `OfferDraft`, `CommercialReconciliation` y `AcquisitionAttribution` (condicionales); `[D A]` empareja consulta–propuesta–aceptación–cobro por referencia; cuando el vínculo no está documentado ⇒ `desconocida`; 2) `[C A] llm_generate` `attribution-review@v1` → `AttributionReview{periodRef, paths[{consultationRef, assetRefs[], proposalRef?, acceptanceRef?, movementRef?, status:"verificable"|"desconocida"|"parcial", evidenceRefs[]}], unknowns[], limits[]}`; 3) `[P E] save_artifact` atribución verificable o desconocida; la aritmética de cobro es de Antonio.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `conciliacion-mensual` (E) de Antonio.
- **Capacidades:** `files.ts` (E); ninguna de cobro.
- **GAP:** `AttributionReview`; vínculo ausente; múltiples toques; coincidencia temporal prohibida como prueba.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Alfonso; Documentos con estado de atribución; no afirmar retorno real.

## A-07-4 · Revisar recepción con Carla
- **Objetivo:** señales cualitativas de recepción revisadas con Carla.
- **Cadena:** 1) `[L E]` `ActivityRead`, `FormatComparison`, `ConversationClass` y `CommunityContext` (condicionales); `[D A]` agrupa respuestas reales por tema y canal; retira datos personales; no generaliza desde anécdotas; 2) `[C A] llm_generate` `reception-signals@v1` → `ReceptionSignals{periodRef, signals[{signalRef, kind:"pregunta"|"objecion"|"interes"|"silencio", theme, sourceRefs[], countBasis, limits[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` señales cualitativas etiquetadas como no representativas.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E), `files.ts` (E); conectores (E condicionales).
- **GAP:** `ReceptionSignals`; muestra pequeña; canal no conectado; sesgo de selección.
- **Handoffs/UX/bitácora:** a Carla, Marcos y Juan; Documentos con límites; LAIA separa señal de resultado.

## A-07-5 · Revisar precisión de demos con Pedro
- **Objetivo:** correcciones de precisión de demos revisadas con Pedro.
- **Cadena:** 1) `[L E]` `DemoRevision`, `CreativeVariant`, `QualityCheck` y `AllyDeck` (condicionales); `[D A]` contrasta afirmación de demo con `evidenceRefs` y límites de Pedro; claim sin prueba se corrige o elimina; 2) `[C A] llm_generate` `demo-accuracy@v1` → `DemoAccuracy{items[{itemRef, assetRef, version, claim, evidenceRefs[], verification:"verificado"|"parcial"|"sin_prueba", correction, limits[]}], unknowns[]}`; 3) `[P E] save_artifact` correcciones + handoff a Carla y Juan; demo no es producto.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia pública si aplica; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `webstudio.artifact.inspect` (E/A), `vm.audit-web` (E), `files.ts` (E).
- **GAP:** `DemoAccuracy`; demo privada sin validar; claim sin fuente; versión desactualizada.
- **Handoffs/UX/bitácora:** a Pedro, Carla y Juan; Documentos con verificación; LAIA registra corrección.

## A-07-6 · Preparar segunda ola sin detener producción
- **Objetivo:** campañas candidatas de segunda ola (K, L, M) sin detener producción.
- **Cadena:** 1) `[L E]` `MessageFunnel`, `ReceptionSignals`, `ContinuityOptions`, `OfferKnowledgeCard` y `SecondWavePlan` de Marcos (condicionales); `[D A]` selecciona por evidencia de tracción, no por impresiones; comprueba derechos, coste y capacidad; 2) `[C A] llm_generate` `campaign-candidate@v1` → `CampaignCandidate{candidateRef, segmentRef, offerRef, observedNeedRefs[], evidenceRefs[], messageAngle, assetDraftRefs[], channels[], costRefs[], capacityFit, risks[], status:"candidate"|"blocked", approvalNeeded}`; 3) `[K A] marketing_segment_audience` 1.1.0, `branding.compile-design-tokens` y `webstudio.artifact.inspect` solo sobre artefacto aprobado; 4) `[P E] save_artifact` campañas candidatas; sin lanzar ni gastar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `revisar-pipeline` (E/A) patrón.
- **Capacidades:** `marketing_segment_audience` (A), `branding.compile-design-tokens` (E/A), `files.ts` (E).
- **GAP:** `CampaignCandidate`; tracción con muestra insuficiente; gasto no aprobado; capacidad no confirmada.
- **Handoffs/UX/bitácora:** a Marcos, Carla y Alfonso; Documentos con fuentes; decisión humana explícita.

## A-07-7 · Identificar activos reutilizables con Juan
- **Objetivo:** patrimonio creativo de activos reutilizables con Juan.
- **Cadena:** 1) `[L E]` `AssetInventory`, `GeneralPattern`, `UsageRights` y `BusinessSopCandidate` (condicionales); `[D A]` separa activos reutilizables con derecho vigente de los que requieren nueva versión; retira datos privados; 2) `[C A] llm_generate` `creative-patrimony@v1` → `CreativePatrimony{items[{assetRef, version, reusable:boolean|"unknown", rightsRefs[], abstractionNeeded[], sourceRefs[], limits[]}], patterns[], gaps[]}`; 3) `[P E] save_artifact` + handoff a Juan y LAIA; no activa RAG ni publica.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `auditar-web-lead` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin registro de capacidad.
- **GAP:** `CreativePatrimony`; derecho caducado; activo con dato de cliente; versión no aprobada.
- **Handoffs/UX/bitácora:** a Juan, Carla y LAIA; Documentos con derechos y versión; LAIA separa patrimonio de publicación.

## A-07-8 · Presentar decisiones a LAIA y fundador
- **Objetivo:** balance y alternativas con decisiones para LAIA y fundador.
- **Cadena:** 1) `[L E]` `MessageFunnel`, `AttributionReview`, `ReceptionSignals`, `DemoAccuracy`, `CampaignCandidate` y `CreativePatrimony` del día; `[D A]` agrega por referencia y revisión, sin doble conteo; separa hecho, hipótesis y ambición; 2) `[C A] llm_generate` `weekly-balance@v1` → `WeeklyBalance{periodRef, factsRefs[], findings[], unknowns[], options[{optionRef, action, evidenceRefs[], costRefs[], risks[], reversible, decisionNeeded}], reviewRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA y fundador; sin lanzar.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), Kernel/aprobaciones (E) referencia; sin efecto comercial.
- **GAP:** `WeeklyBalance`; atribución desconocida presentada como logro; coste ausente; evaluación D07 y corte LAIA; propuesta D08 sin iniciar.
- **Handoffs/UX/bitácora:** a LAIA, Alfonso y fundador; Documentos con fuentes y desconocidos.

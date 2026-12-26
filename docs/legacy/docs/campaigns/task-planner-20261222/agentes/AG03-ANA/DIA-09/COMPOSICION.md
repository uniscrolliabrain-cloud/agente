# Ana — descomposición técnica granular D09

Ventana D09 (08:00–16:50), ocho sprints originales. Fuente [DIA-09 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-09.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-09.md` y dirección D09. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, campañas, publicaciones y proveedores.

## A-09-1 · Recuperar objeciones y preocupaciones
- **Objetivo:** mapa de decisión a partir de objeciones y preocupaciones recuperadas de conversaciones reales.
- **Cadena:** 1) `[L E] query_business`/`recall_memory` sobre `ObjectionMatrix`, `ObjectionResource`, `ReceptionSignals`, `LossAnalysis` y hilos (condicionales); `[D A]` agrupa objeciones por tipo (precio, confianza, momento, alcance, riesgo) y etapa; cita fuente; retira datos personales; 2) `[C A] llm_generate` `decision-map@v1` → `DecisionMap{periodRef, objections[{objectionRef, kind, stageRefs[], frequencyBasis, sourceRefs[], concern, evidenceRefs[], unknowns[]}], patterns[], gaps[]}`; 3) `[P E] save_artifact` mapa de decisión; objeción sin fuente no entra.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E), `read_mail_thread` (E), Gmail (E condicional), `files.ts` (E).
- **GAP:** `DecisionMap`; muestra pequeña; objeción implícita; hilo no disponible.
- **Handoffs/UX/bitácora:** a Marcos, Carla y Juan; Documentos con fuentes; LAIA separa objeción de pérdida.

## A-09-2 · Comparar alternativas de mercado con fuentes
- **Objetivo:** hipótesis de diferenciación comparando alternativas de mercado con fuentes fechadas.
- **Cadena:** 1) `[L E] read_web`/búsqueda pública autorizada y `OfferKnowledgeCard`, `DecisionMap` y `MessageFunnel` (condicionales); `[D A]` registra alternativa, fuente y fecha; compara alcance y modelo publicado, no calidad no verificada; 2) `[C A] llm_generate` `market-alternatives@v1` → `MarketAlternatives{alternatives[{altRef, name, offeringPublic, sourcesRefs[], consultedAt, pricePublicRef?, gaps[]}], differentiationHypotheses[{hypRef, vsAltRefs[], evidenceRefs[], claimRisk, unknowns[]}], limits[]}`; 3) `[P E] save_artifact` hipótesis de diferenciación; sin copiar material ajeno ni afirmar superioridad sin prueba.
- **SOPs nativos:** `auditar-web-lead` (E/A) solo lectura pública; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `read_web` (E), `vm.audit-web` (E), RAG (E), `files.ts` (E).
- **GAP:** `MarketAlternatives`; fuente desactualizada; comparación sin prueba; scraping no autorizado.
- **Handoffs/UX/bitácora:** a Marcos y Juan; Documentos con fuentes y fecha; LAIA no afirma superioridad.

## A-09-3 · Diseñar mensajes de descubrimiento
- **Objetivo:** activos de entrada que ayuden a descubrir el problema sin revelar información privada.
- **Cadena:** 1) `[L E]` `DecisionMap`, `NeedsMap`, `ReceptionSignals`, `SharedDemandBrief` y `UsageRights` (condicionales); `[D A]` convierte dolores reales en lenguaje comprensible, retira datos de clientes y comprueba derechos; 2) `[K A] branding.compile-design-tokens` y `marketing_segment_audience` 1.1.0 (aprobación, 512 KiB); 3) `[C A] llm_generate` `discovery-message@v1` → `DiscoveryMessage{assetRef, version, audienceRef, problemRefs[], text, claimsRefs[], privacyCheck[], channels[], status:"draft"|"blocked", approvalNeeded}`; 4) `[P E] save_artifact` activos de entrada; sin publicar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `primer-contacto` no.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `marketing_segment_audience` (A), `vm.propuesta` (A), `files.ts` (E).
- **GAP:** `DiscoveryMessage`; dato privado en ejemplo; claim sin fuente; publicación sin aprobación.
- **Handoffs/UX/bitácora:** a Carla, Marcos y Juan; Documentos con versión; LAIA no confunde borrador con publicado.

## A-09-4 · Diseñar materiales de diagnóstico y comparación
- **Objetivo:** recursos de evaluación (diagnóstico y comparación) que apoyen la decisión del cliente.
- **Cadena:** 1) `[L E]` `DecisionMap`, `MarketAlternatives`, `ProcessDiagnosis`, `TechnicalBrief` y `LandingTest` (condicionales); `[D A]` verifica que cada afirmación y comparación tenga evidencia de Pedro/Juan y que no prometa disponibilidad; 2) `[C A] llm_generate` `evaluation-resource@v1` → `EvaluationResource{resourceRef, version, kind:"diagnostico"|"comparacion"|"checklist", sections[{title, bodyRef, claimRefs[], evidenceRefs[]}], limits[], excluded[], status:"draft"|"blocked"}`; 3) `[D E/A] code_run`/`code_await` para maqueta de material comparativo si aplica; `[K A] webstudio.artifact.inspect` sobre artefacto aprobado; 4) `[P E] save_artifact` recursos de evaluación; sin publicar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `webstudio.artifact.inspect` (E/A), `video_preview` 1.1.0 (A), `branding.compile-design-tokens` (A), `files.ts` (E).
- **GAP:** `EvaluationResource`; comparación sin fuente; alcance prometido; maqueta sintética.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Juan; Documentos con verificación; LAIA registra recurso.

## A-09-5 · Diseñar materiales de propuesta y confianza
- **Objetivo:** kit de cierre con materiales de propuesta y confianza, sin promesas fuera de prueba.
- **Cadena:** 1) `[L E]` `DecisionMap`, `ModularOffer`, `EvaluationResource`, `TechnicalBrief` y `UsageRights` (condicionales); `[D A]` comprueba claims de confianza (pruebas, experiencia, garantías) contra evidencia; garantía no respaldada se elimina; 2) `[K A] vm.propuesta` (borrador sandbox, `reviewRequired`) y `branding.compile-design-tokens`; 3) `[C A] llm_generate` `closing-kit@v1` → `ClosingKit{kitRef, version, offerRef, sections[{sectionRef, title, bodyRef, proofRefs[], claimRefs[]}], exclusions[], limits[], status:"draft"|"blocked"}`; 4) `[P E] save_artifact` + `files.ts` kit de cierre; sin publicar ni enviar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A) borrador; `verificar-base-contacto` (E/A) aporte.
- **Capacidades:** `vm.propuesta` (A), `branding.compile-design-tokens` (E/A), `files.ts` (E).
- **GAP:** `ClosingKit`; promesa sin prueba; dato de cliente sin permiso; kit sin versión.
- **Handoffs/UX/bitácora:** a Marcos, Juan y Alfonso; Documentos con versión; LAIA separa kit de propuesta enviada.

## A-09-6 · Adaptar ejemplos por sector sin fragmentar marca
- **Objetivo:** variantes coherentes por sector que adapten ejemplos sin fragmentar la marca.
- **Cadena:** 1) `[L E]` `BrandResource`, `Branding`, `ClosingKit` y `SectorDemo` (condicionales); `[D A]` conserva paleta, tono y claims; solo cambian ejemplos y casos sintéticos; comprueba derecho de uso; 2) `[K A] branding.compile-design-tokens` (no inventa paleta), `video_preview` 1.1.0, `motion.behavior.compile`, `vm.social-post-prepare`; IAMotion (N/A) no asumido; 3) `[C A] llm_generate` `sector-variant@v1` → `SectorVariant{variantRef, sectorRef, baseAssetRef, version, changes[], brandChecksRefs[], claimsRefs[], syntheticExamples:boolean, status:"draft"|"blocked"}`; 4) `[P E] save_artifact` variantes coherentes; sin publicar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `auditar-web-lead` no.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (E).
- **GAP:** `SectorVariant`; IAMotion sin contrato observado; paleta inventada; ejemplo real sin derecho.
- **Handoffs/UX/bitácora:** a Carla, Pedro y Juan; Documentos con versión; LAIA registra variante.

## A-09-7 · Validar afirmaciones con Pedro y Juan
- **Objetivo:** registro de evidencia validando afirmaciones de materiales con Pedro y Juan.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `DiscoveryMessage`, `EvaluationResource`, `ClosingKit`, `SectorVariant`, `FactLabel` y `BusinessSopCandidate` (condicionales); `[D A]` empareja cada afirmación con evidencia o la marca `sin_prueba`; evidencia de Pedro/Juan con referencia y versión; 2) `[C A] llm_generate` `evidence-register@v1` → `EvidenceRegister{items[{claimRef, assetRef, version, claim, evidenceRefs[], verifiedByRefs[], status:"verificado"|"parcial"|"sin_prueba", correction?, limits[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro y Juan; afirmaciones sin prueba bloquean publicación.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia pública si aplica; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** RAG (E), `files.ts` (E), `webstudio.artifact.inspect` (E/A).
- **GAP:** `EvidenceRegister`; claim sin verificar; evidencia caducada; dato privado en prueba.
- **Handoffs/UX/bitácora:** a Pedro, Juan, Carla y Marcos; Documentos con estado; LAIA registra evidencia, no publicación.

## A-09-8 · Explorar nueva necesidad de alto valor
- **Objetivo:** hipótesis de campaña para una nueva necesidad de alto valor sin comprometer producción.
- **Cadena:** 1) `[L E]` `DecisionMap`, `MarketAlternatives`, `NeedsMap`, `ReceptionSignals`, `SegmentRefresh` y `ContinuityRisk` (condicionales); `[D A]` identifica necesidad no atendida con evidencia y fórmula hipótesis acotada; separa señal de oportunidad; 2) `[C A] llm_generate` `high-value-campaign@v1` → `HighValueCampaignHypothesis{hypRef, needRefs[], evidenceRefs[], audienceRef, messageAngle, evidenceGaps[], risks[], testProposal, costRefs?, unknowns[], decisionNeeded}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos, Carla, LAIA y Alfonso; sin lanzar ni gastar.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** RAG (E), `files.ts` (E), `marketing_segment_audience` (A condicional); sin gasto.
- **GAP:** `HighValueCampaignHypothesis`; necesidad sin prueba; coste ausente; evaluación D09 y corte LAIA; propuesta D10 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos, Carla y LAIA; Documentos con fuentes y desconocidos.

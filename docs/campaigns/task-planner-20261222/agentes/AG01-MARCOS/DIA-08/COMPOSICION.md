# Marcos — descomposición técnica granular D08

Ventana D08 (08:00–16:50), ocho sprints originales. Fuente [DIA-08 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-08.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-08.md` y dirección D08 (segunda ola, más capacidad). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–M son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio.

## M-08-1 · Actualizar contexto
- **Objetivo:** prioridades actuales leyendo compromisos, recursos y cambios de mercado.
- **Cadena:** 1) `[L E] query_business`/`recall_memory` sobre `ContinuityRisk`, `CapacityObserved`, `ContinuityTriage`, `SecondWavePlan` y cartera vigente (condicionales); `[D A]` relaciona compromisos activos, recursos y señales de mercado; separa cambio observado de rumor; 2) `[C A] llm_generate` `context-refresh@v1` → `ContextRefresh{asOf, commitments[{ref, state, dueOn?, evidenceRefs[]}], resourcesRefs[], marketChanges[{changeRef, evidenceRefs[], confirmed:boolean}], prioritiesProposed[], unknowns[]}`; 3) `[P E] save_artifact` prioridades actuales; sin medición de capacidad ⇒ `unknown`.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin analítica nueva.
- **GAP:** `ContextRefresh`; recurso no medido; cambio de mercado sin fuente; compromiso sin fecha.
- **Handoffs/UX/bitácora:** a LAIA, Ana y Pedro; Documentos con fuentes; prioridades propuestas no son decisiones.

## M-08-2 · Expandir territorio
- **Objetivo:** lotes de búsqueda seleccionando nuevas zonas y fuentes con criterio explícito.
- **Cadena:** 1) `[L E] query_business`/cartera y fuentes territoriales autorizadas (condicionales); `[D A]` excluye zonas ya cubiertas o sin fuente, define zona, radio y criterio; presupuesto de consultas acotado; 2) `[C A] llm_generate` `territory-batch@v1` → `TerritoryBatch{batchRef, zoneRefs[], sourceRefs[], criteria[], exclusions[], queryPlan[{query, limit ≤20}], budgetNotes, unknowns[]}`; 3) `[P E] save_artifact` lotes de búsqueda; Places (E) límites query 3–500, limit 1–20, timeout 15 s; territoriales (N) no asumidas.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `investigar-leads` no busca.
- **Capacidades:** Google Places (E condicional), `files.ts` (E); sin scrapers nuevos.
- **GAP:** `TerritoryBatch`; fuente territorial no instalada; coste de créditos; solape de zonas.
- **Handoffs/UX/bitácora:** a Ana y Antonio; Cartera con lote; aceptación de ficha es operación autorizada.

## M-08-3 · Cualificar a escala
- **Objetivo:** cartera cualificada deduplicando y verificando fichas en paralelo (K y L reciben diagnóstico; I y M en cartera).
- **Cadena:** 1) `[L E]` `TerritoryBatch` y fichas aceptadas (condicionales); `[D A]` deduplica por id/dominio/teléfono antes de encolar; 2) `[S E] investigar-leads` vía `service.execute` sobre lotes de hasta 50 `leadRefs` aceptadas → `LEAD_FICHA_V1` (score/fit, `value/verified/source`, `missing`, `nextStep`); 3) `[C A] llm_generate` `qualified-portfolio@v1` → `QualifiedPortfolio{portfolioRef, leads[{leadRef, fichaRef, duplicateOf?, needSignals[], fitRationale, unknowns[], nextAction}], batches[{batchRef, done, partial, waiting, failed}], limits[]}`; 4) `[P E] save_artifact` cartera cualificada; lotes como tareas nativas independientes con clave idempotente, checkpoint y resultado parcial; no se afirma necesidad no observada.
- **SOPs nativos:** `investigar-leads` (E, worker único; no llama Places aquí).
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); Places prohibido para persona/email.
- **GAP:** `QualifiedPortfolio`; lote parcial; ficha duplicada; fichas aceptadas ausentes ⇒ `waiting_input`.
- **Handoffs/UX/bitácora:** a Pedro, Ana y LAIA; Task Planner cartera; LAIA no convierte ficha en hecho comercial.

## M-08-4 · Auditar nuevos segmentos
- **Objetivo:** diagnósticos individuales de nuevos segmentos recuperando patrones sin extrapolar hechos (K y L).
- **Cadena:** 1) `[L E]` `QualifiedPortfolio`, `LearningCandidate`, `AuditArtifact` y artefactos web aprobados (condicionales); `[D A]` comprueba URL pública y evidencia por empresa; no extrapola un caso a todo el segmento; 2) `[S E/A] auditar-web-lead` (`read_web→llm_generate→save_artifact`) solo lectura pública; `[K E/A] webstudio.artifact.inspect` sobre artefacto aprobado; 3) `[C A] llm_generate` `segment-audit@v1` → `SegmentAudit{leadRef, segmentRef, checksRefs[], evidenceRefs[], findings[{findingRef, observation, evidenceRef, hypothesis:true}], limits[], unknowns[]}`; 4) `[P E] save_artifact` diagnósticos individuales; sin envío de formularios ni sondeo.
- **SOPs nativos:** `auditar-web-lead` (E/A).
- **Capacidades:** `read_web` (E), `vm.audit-web` (E), `webstudio.artifact.inspect` (E/A), `files.ts` (E).
- **GAP:** `SegmentAudit`; empresa sin web pública; límite de caracteres; hallazgo sin prueba.
- **Handoffs/UX/bitácora:** a Pedro (demo diagnóstico) y Ana; Documentos con evidencia por empresa; LAIA separa hallazgo de hecho.

## M-08-5 · Coordinar campaña
- **Objetivo:** brief por segmento compartiendo señales de demanda con Ana y Carla.
- **Cadena:** 1) `[L E]` `SegmentAudit`, `QualifiedPortfolio`, `SharedDemandBrief`, `GeneralPattern` y `UsageRights` (condicionales); `[D A]` retira datos identificables y comprueba permiso de uso; 2) `[C A] llm_generate` `segment-brief@v1` → `SegmentBrief{briefRef, segmentRef, needSignals[], anonymizedEvidenceRefs[], exclusions[], messageNotes, rightsRefs[], approvalNeeded, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Ana y Carla por tareas nativas; sin publicar ni activar campaña.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `primer-contacto` no.
- **Capacidades:** RAG (E), `vm.social-post-prepare` (E), `marketing_segment_audience` (A condicional); tareas/runtime nativos (E).
- **GAP:** `SegmentBrief`; patrón no autorizado; dato privado; canal sin permiso.
- **Handoffs/UX/bitácora:** a Ana, Carla y Juan; Brief revisable; LAIA relaciona referencias, no copia datos.

## M-08-6 · Preparar ofertas
- **Objetivo:** ofertas revisables seleccionando intervenciones según evidencia (I, K, M y otras).
- **Cadena:** 1) `[L E]` `SegmentAudit`, `PackageOffer`, `FeasibilityNote`, `PriceScenario` y `DemoRevision` (condicionales); `[D A]` elige intervención por hallazgo documentado y no por paquete genérico; valida margen autorizado; 2) `[C A] llm_generate` `offer-draft@v1` → `OfferDraft{offerRef, version "offer@v<n>", leadRef, engagementRef?, scopeRefs[], interventionRefs[], exclusions[], evidenceRefs[], feasibilityRef?, priceSnapshotRef?, quoteResultRef?, unknowns[], decisionNeeded[]}`; 3) `[K A] sales.quote.calculate` 1.0.0 solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; si falta ⇒ sin cifra o `blocked`; 4) `[P E] save_artifact` ofertas revisables; `prepare_email` no envía.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A), `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `sales.quote.calculate` (A), `vm.propuesta` (A) borrador sandbox, `files.ts` (E).
- **GAP:** `OfferDraft`; intervención sin evidencia; precio/margen solo de Antonio; sin snapshot no hay cifra.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y Alfonso; Documentos con versión; Chat explica límites.

## M-08-7 · Avanzar negociaciones
- **Objetivo:** siguientes pasos respondiendo a interés y preparando citas (H, I, K, L, M; J sin acuerdo).
- **Cadena:** 1) `[L E] read_mail_thread`/hilos (Gmail/WhatsApp/Calendar condicionales), `NegotiationTriage` y `EventProposal` (condicionales); `[D A]` deduplica por hilo, comprueba baja/oposición y disponibilidad; 2) `[C A] llm_generate` `negotiation-step@v1` → `NegotiationStep{items[{threadRef, leadRef, state, objectionsRefs[], evidenceRefs[], nextStep, slotRefs[], unknowns[]}]}`; 3) `[S E/A] agendar-discovery-call` (`prepare_event→save_artifact`) como propuesta; `[P E] save_artifact` siguientes pasos; `[A E/A]` `prepare_email`/`prepare_event` no envían ni confirman; J sigue en exploración sin contrato.
- **SOPs nativos:** `follow-up-3-dias` (E/A), `agendar-discovery-call` (E/A), `primer-contacto` (E/A), `verificar-base-contacto` (E/A).
- **Capacidades:** conectores (E condicionales), `prepare_email` (E), `prepare_event` (E), `vm.whatsapp-reply-prepare` (E).
- **GAP:** `NegotiationStep`; negativa precedente; calendario no conectado; respuesta incierta no se repite.
- **Handoffs/UX/bitácora:** a Pedro/LAIA según cita; bandeja y Agenda; LAIA solo registra recibo confirmado.

## M-08-8 · Revisar expansión
- **Objetivo:** decisiones de escala comparando calidad y capacidad sin cupos artificiales.
- **Cadena:** 1) `[L E]` `QualifiedPortfolio`, `SegmentAudit`, `FunnelMeasure`, `CapacityObserved`, `CapacityReview`, `ProductionBalance` y `ContextRefresh` (condicionales); `[D A]` cruza calidad por segmento, capacidad medida y compromisos; no usa cupos fijos sin evidencia; 2) `[S E/A] revisar-pipeline` (`query_business→llm_generate→save_artifact`) para el agregado determinista; 3) `[C A] llm_generate` `expansion-review@v1` → `ExpansionReview{asOf, segments[{segmentRef, qualityRefs[], volumeBasis?, capacityFit, risks[], blockers[], recommendation}], scalingOptions[], unknowns[], decisionNeeded}`; 4) `[P E] save_artifact` decisiones de escala; sin lanzar campañas ni comprometer producción.
- **SOPs nativos:** `revisar-pipeline` (E/A), `plan-implementacion-piloto` (E) esfuerzo.
- **Capacidades:** `files.ts` (E); sin gasto; capacidad medida con Pedro.
- **GAP:** `ExpansionReview`; capacidad no medida; calidad con muestra débil; evaluación D08 y revisión humana antes de D09.
- **Handoffs/UX/bitácora:** a Alfonso, Pedro, Ana y LAIA; Documentos con fuentes; corte LAIA con cursor.

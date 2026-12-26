# Marcos — descomposición técnica granular D12

Ventana D12 (08:00–16:50), ocho sprints originales. Fuente [DIA-12 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-12.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-12.md` y dirección D12 (alianzas y expansión; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias.

## M-12-1 · 08:00–08:50 · Explorar mercados
- **Objetivo:** mapa exploratorio de sectores y necesidades no cubiertas.
- **Cadena:** 1) `[L E] query_business` (Clientes), `read_web`/búsqueda y `OfferKnowledgeCard` (condicionales); `[D A]` agrupa por sector, necesidad y territorio; marca lo que ya cubre la cartera; un sector no es cliente; 2) `[C A] llm_generate` `market-scan@v1` → `MarketScan{scanRef, period, sectors[{sectorRef, needHypothesis, signals[], sourceRefs[], alreadyCovered:boolean, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` mapa exploratorio; sin métrica inventada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` (E/A) solo evidencia pública.
- **Capacidades:** `read_web` (E), `/api/company` (E), `files.ts` (E).
- **GAP:** `MarketScan`; sector tomado como demanda; fuente caducada; territorio sin definir.
- **Handoffs/UX/bitácora:** a Ana, LAIA y Antonio; Documentos con periodo; LAIA separa sector explorado de oportunidad.

## M-12-2 · 09:00–09:50 · Investigar demanda
- **Objetivo:** hipótesis de mercado contrastando señales y entrevistas disponibles.
- **Cadena:** 1) `[L E] investigar-leads` (E, worker tipado `LEAD_FICHA_V1`, solo fichas aceptadas, hasta 50 refs), `recall_memory`/RAG y `MarketScan` (condicionales); `[D A]` contrasta señal pública con entrevista registrada; separa evidencia de inferencia; fecha cada fuente; 2) `[C A] llm_generate` `market-hypothesis@v1` → `MarketHypothesis{hypothesisRef, sectorRef, claim, evidenceRefs[], counterEvidenceRefs[], confidence, validationNeeded[], unknowns[]}`; 3) `[P E] save_artifact` hipótesis de mercado; sin entrevista no hay cita.
- **SOPs nativos:** `investigar-leads` (E) solo fichas aceptadas, no busca en Places; `auditar-web-lead` (E) evidencia pública.
- **Capacidades:** worker `leads.ts` (E), Google Places (E, `query` 3–500, `limit` 1–20, timeout 15 s, clave requerida), RAG (E).
- **GAP:** `MarketHypothesis`; entrevista no registrada; señal como hecho; Places sin clave o sin ámbito.
- **Handoffs/UX/bitácora:** a Ana, Antonio y LAIA; Documentos con fuentes; LAIA distingue hipótesis de resultado.

## M-12-3 · 10:00–10:50 · Explorar alianzas
- **Objetivo:** candidatos documentados de socios y complementariedad, sin exclusividad.
- **Cadena:** 1) `[L E] query_business` (Clientes, Ventas), `PartnerCandidate` y `OfferKnowledgeCard` (condicionales); `[D A]` valora complementariedad por necesidad y canal; detecta solape de oferta o conflicto de clientes; excluye exclusividad y compromisos no aprobados; 2) `[C A] llm_generate` `partner-candidate@v1` → `PartnerCandidate{candidateRef, organizationRef, complementarity, sharedOpportunityRefs[], conflicts[], conditions[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` candidatos documentados; sin acuerdo ni contacto no autorizado.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `query_business` (E), `files.ts` (E), `read_web` (E) solo evidencia pública.
- **GAP:** `PartnerCandidate`; complementariedad supuesta; exclusividad implícita; conflicto de clientes no detectado.
- **Handoffs/UX/bitácora:** a Ana, Carla, Juan y LAIA; Documentos con estado; LAIA registra candidato sin acuerdo.

## M-12-4 · 11:00–11:50 · Diseñar servicios nuevos
- **Objetivo:** conceptos de servicio consultando capacidades y restricciones con Pedro.
- **Cadena:** 1) `[L E]` tareas nativas, RAG, `MarketHypothesis`, `PartnerCandidate` y `CapabilityStatus` (condicionales); `[D A]` cada concepto referencia una necesidad y una capacidad observada o candidata; lo que no existe queda como `N`; sin prometer capacidad no demostrada; 2) `[C A] llm_generate` `service-concept@v1` → `ServiceConcept{conceptRef, needRef, scopeDraft, capabilityRefs[{capabilityId, state:\"E\"|\"A\"|\"N\"}], constraints[], feasibilityRef?, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro; sin activar nada.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) patrón de alcance; `preparar-propuesta-piloto` (E) no se ejecuta.
- **Capacidades:** tareas nativas (E), RAG (E), catálogo de capacidades (E solo referencia).
- **GAP:** `ServiceConcept`; capacidad supuesta; alcance que duplica oferta vigente; sin restricciones de Pedro.
- **Handoffs/UX/bitácora:** a Pedro, Ana y LAIA; Documentos con estado; LAIA registra concepto no ofertado.

## M-12-5 · 12:00–12:50 · Evaluar economía
- **Objetivo:** escenarios económicos consultando coste y riesgo con Antonio.
- **Cadena:** 1) `[L E]` PG, `ServiceConcept`, `EconomicScenario` y `MarginSnapshot` (condicionales); `[D A]` aritmética exacta en decimal con moneda explícita; separa coste observado de supuesto; etiqueta cada escenario como hipótesis; 2) `[C A] llm_generate` `economic-scenario@v1` → `EconomicScenario{scenarioRef, conceptRef, currency, lines[{lineRef, kind:\"ingreso\"|\"coste\", amount, basis, observed:boolean}], assumptions[], risks[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio y LAIA; sin previsión presentada como hecho.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `sales.quote.calculate` (A) solo con snapshot y aprobación; `files.ts` (E).
- **GAP:** `EconomicScenario`; coste sin fuente; escenario como previsión; moneda sin declarar.
- **Handoffs/UX/bitácora:** a Antonio, Ana y LAIA; Documentos con supuestos; LAIA separa hipótesis de hecho.

## M-12-6 · 13:00–13:50 · Preparar pruebas de mercado
- **Objetivo:** experimentos propuestos diseñando un piloto sin comprometer recursos no aprobados.
- **Cadena:** 1) `[L E]` `MarketHypothesis`, `ServiceConcept`, `EconomicScenario` y `TestPlan` (condicionales); `[D A]` exige hipótesis, criterio de éxito, criterio de parada y tope de gasto; sin aprobación no se compromete presupuesto, canal ni cliente; 2) `[S E/A] preparar-propuesta-piloto` (`recall_memory→llm_generate→save_artifact→prepare_email`) adaptado a experimento; `[K A] sales.quote.calculate` 1.0.0 solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; si falta ⇒ sin cifra o `blocked`; 3) `[C A] llm_generate` `market-experiment@v1` → `MarketExperiment{experimentRef, hypothesisRef, scope, budgetCap, successCriteria[], stopCriteria[], permissionRefs[], approvalRequired:true, unknowns[]}`; 4) `[P E] save_artifact` experimentos propuestos; sin ejecutar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A); `plan-implementacion-piloto` (E) pasos; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `sales.quote.calculate` (A), `vm.propuesta` (A) sandbox, `files.ts` (E).
- **GAP:** `MarketExperiment`; recurso comprometido sin aprobación; criterio de parada ausente; presupuesto sin fuente.
- **Handoffs/UX/bitácora:** a Pedro, Antonio, Ana, Carla y LAIA; Documentos con estado; `approvalRequired` visible.

## M-12-7 · 15:00–15:50 · Presentar decisiones
- **Objetivo:** dossier de decisión con alternativas y evidencia para LAIA y fundador.
- **Cadena:** 1) `[L E]` `MarketScan`, `MarketHypothesis`, `PartnerCandidate`, `ServiceConcept`, `EconomicScenario` y `MarketExperiment` (condicionales); `[D A]` reúne alternativas comparables con coste, riesgo y reversibilidad; separa hecho, hipótesis y decisión; sin opción sin evidencia o con hueco marcado; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}` y `DecisionDossier{dossierRef, windowRef, options[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` dossier + `[P A]` handoff a LAIA y fundador; ninguna decisión atribuida.
- **SOPs nativos:** `resumen-negocio` (E) formato; `preparar-propuesta-piloto` (E) no se ejecuta.
- **Capacidades:** `files.ts` (E), `save_artifact` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `DecisionDossier`; alternativa sin coste; decisión supuesta; `humanDecisionRef` sin registro.
- **Handoffs/UX/bitácora:** a LAIA, fundador y Alfonso; Documentos con versión; `decisionNeeded` explícito.

## M-12-8 · 16:00–16:50 · Continuar operación
- **Objetivo:** continuidad comercial atendiendo cartera y compromisos existentes (L, M, N, O, P, Q, R).
- **Cadena:** 1) `[L E]` `CollectionState`, `AdvanceCondition`, `AcceptanceRecord`, `DeliveryStatus` y `OpportunityRecord` (condicionales); `[D A]` verifica pago confirmado antes de iniciar: L con anticipo registrado entra en pruebas; M solo inicia cuando se confirme su anticipo; N, O, P y Q en negociación; R es oportunidad compartida no contratada; 2) `[S E/A] revisar-pipeline` (`query_business → llm_generate → save_artifact`) adaptado a estado de cartera; 3) `[C A] llm_generate` `portfolio-continuity@v1` → `PortfolioStatus{statusRef, asOf, items[{ref, engagementRef?, state, nextStep, paymentState, evidenceRefs[]}], gaps[], unknowns[]}`; 4) `[P E] save_artifact` + `[P A]` handoff a LAIA; sin abrir trabajo no pagado.
- **SOPs nativos:** `revisar-pipeline` (E/A); `recordar-pago-vencido` (E) solo verifica deuda real, no cobra.
- **Capacidades:** PG (E), `query_business` (E), tareas nativas (E).
- **GAP:** `PortfolioStatus`; anticipo solicitado como pagado; R contada como contrato; cartera duplicada.
- **Handoffs/UX/bitácora:** a LAIA, Pedro y Antonio; Documentos con estado; LAIA separa negociación de contrato.

# LAIA — descomposición técnica granular D12

Ventana D12 (08:00–16:50), ocho sprints originales. Fuente [DIA-12 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-12.md), storytelling `agntiapro-tenant@fc55e715.../08-LAIA/DIA-12.md` y dirección D12 (alianzas y expansión; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias. LAIA consulta en solo lectura y no crea dependencia obligatoria.

## L-12-1 · 08:00–08:50 · Recuperar visión humanista vigente
- **Objetivo:** criterios de expansión desde la visión humanista vigente.
- **Cadena:** 1) `[L E] recall_memory`/RAG y `query_business` (núcleo empresarial) sobre `EditorialLine` y principios registrados (condicionales); `[D A]` extrae criterios de expansión coherentes con la visión: valor real, consentimiento, no exclusividad, calidad antes que volumen; separa principio de eslogan; 2) `[C A] llm_generate` `expansion-criteria@v1` → `ExpansionCriteria{criteriaRef, version, principles[{principleRef, sourceRef, appliesTo}], exclusions[], unknowns[]}`; 3) `[P E] save_artifact` criterios de expansión; sin inventar principios.
- **SOPs nativos:** `resumen-negocio` (E) formato; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** RAG (E), `/api/company` (E), `files.ts` (E).
- **GAP:** `ExpansionCriteria`; principio sin fuente; criterio comercial como humanista; visión no vigente.
- **Handoffs/UX/bitácora:** a fundador, Alfonso y Ana; Documentos con fuente; bitácora cada 10 min con `cutRef` y `factRefs[]` (N/A).

## L-12-2 · 09:00–09:50 · Explorar demanda y alianzas
- **Objetivo:** hipótesis de demanda y alianzas con Marcos y Clientes.
- **Cadena:** 1) `[L E]` Marcos, Clientes, `MarketScan`, `MarketHypothesis`, `PartnerCandidate` y `ExploratoryContext` (condicionales); `[D A]` relaciona sector, necesidad y socio candidato; marca complementariedad y solape; sin exclusividad ni acuerdo; 2) `[C A] llm_generate` `demand-alliance@v1` → `DemandAllianceMap{mapRef, period, hypotheses[{hypothesisRef, sectorRef, partnerRefs[], evidenceRefs[], status:\"exploratoria\"|\"sin_soporte\"}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` hipótesis; sin confirmar demanda.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` (E) evidencia pública.
- **Capacidades:** RAG (E), `clientes.case.read` (E, binding), `files.ts` (E).
- **GAP:** `DemandAllianceMap`; socio como acuerdo; demanda sin evidencia; fuente no verificada.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Alfonso; Documentos con estado; LAIA separa hipótesis de hecho.

## L-12-3 · 10:00–10:50 · Contrastar soluciones nuevas
- **Objetivo:** viabilidad de soluciones nuevas contrastada con Pedro y Files.
- **Cadena:** 1) `[L E]` Pedro, Files, `ViabilityMap`, `ExperimentEvidence`, `CapabilityStatus` y `ServiceConcept` (condicionales); `[D A]` cruza cada solución con capacidad demostrada, pendiente o no viable; prueba aislada no es producto; sin capacidad medida no hay viabilidad; 2) `[C A] llm_generate` `solution-viability@v1` → `SolutionViability{viabilityRef, conceptRef, state:\"demostrada\"|\"pendiente\"|\"no_viable\", evidenceRefs[], limits[], dependencyRefs[], unknowns[]}`; 3) `[P E] save_artifact` viabilidad + `[P A]` handoff a Pedro y Marcos; sin aprobar soluciones.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) límites; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), catálogo de capacidades (E solo referencia), RAG (E).
- **GAP:** `SolutionViability`; pendiente presentado como disponible; límite omitido; prueba aislada como producto.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Alfonso; Documentos con estado; LAIA registra viabilidad con límites.

## L-12-4 · 11:00–11:50 · Contrastar canales y narrativa
- **Objetivo:** opciones contrastadas de canales y narrativa con Ana y Carla.
- **Cadena:** 1) `[L E]` Ana, Carla, `SectorHypothesis`, `CommunityContext`, `CollabDossier`, `CollabAlternatives` y `CommunicationRights` (condicionales); `[D A]` por canal: permiso, reglas de comunidad, afinidad editorial y coste; canal sin permiso no es opción; separa alcance orgánico de promoción; 2) `[C A] llm_generate` `channel-options@v1` → `ChannelOptions{optionsRef, sectorRef, channels[{channelRef, permissionRef?, ruleRefs[], affinity, costRef?, allowed:boolean}], narrativeLimits[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` opciones + `[P A]` handoff a Ana, Carla y Alfonso; sin publicar.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** RAG (E), `files.ts` (E); `marketing_segment_audience` (A) solo referencia.
- **GAP:** `ChannelOptions`; canal sin permiso; regla de comunidad ignorada; narrativa con promesa.
- **Handoffs/UX/bitácora:** a Ana, Carla y Alfonso; Documentos con estado; LAIA marca canales bloqueados.

## L-12-5 · 12:00–12:50 · Contrastar recursos y economía
- **Objetivo:** escenarios de recursos y economía con Antonio y PG.
- **Cadena:** 1) `[L E]` Antonio, PG, `CapacityConstraint`, `ScenarioComparison`, `AcquisitionCost`, `CashContinuity` y `ExpansionDossier` (condicionales); `[D A]` verifica moneda, base y fuente por cifra; separa observado, supuesto y previsión; compara escenarios con capacidad reservada para compromisos existentes; 2) `[C A] llm_generate` `resource-economy@v1` → `ResourceEconomy{contrastRef, scenarios[{scenarioRef, currency, observationRefs[], assumptions[], capacityImpact, cashImpact}], contradictions[], risks[], unknowns[]}`; 3) `[P E] save_artifact` escenarios + `[P A]` handoff a Antonio, Alfonso y fundador; sin decidir recursos.
- **SOPs nativos:** `conciliacion-mensual` (E/A) patrón de exactitud; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `files.ts` (E); lectura sin cálculo financiero propio.
- **GAP:** `ResourceEconomy`; previsión como caja; moneda ambigua; capacidad reservada no medida.
- **Handoffs/UX/bitácora:** a Antonio, Alfonso y fundador; Documentos con supuestos; LAIA separa observado de supuesto.

## L-12-6 · 13:00–13:50 · Identificar requisitos de conocimiento
- **Objetivo:** dependencias de conocimiento identificadas con Juan y RAG.
- **Cadena:** 1) `[L E]` Juan, RAG, `KnowledgeMap`, `PartnershipDossier`, `TechPermissionChecklist`, `CommunicationRights` y `PracticeCandidate` (condicionales); `[D A]` enumera conocimiento, permisos y documentación faltantes por frente; requisito sin fuente queda `pendiente`; sin diseñar software ni activar SOP; 2) `[C A] llm_generate` `knowledge-dependency@v1` → `KnowledgeDependency{dependencyRef, frontRef, items[{itemRef, kind:\"conocimiento\"|\"permiso\"|\"documento\", description, status:\"ok\"|\"pendiente\"|\"bloqueado\", ownerSuggestion}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` dependencias + `[P A]` handoff a Juan y Alfonso; sin aprobar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** RAG (E), `files.ts` (E), `ask_user` (E).
- **GAP:** `KnowledgeDependency`; requisito sin responsable; permiso supuesto; documentación tomada como aprobada.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y fundador; Documentos con estado; LAIA registra dependencia como bloqueo si procede.

## L-12-7 · 15:00–15:50 · Comparar posibilidades sin asumir acuerdos
- **Objetivo:** cartera exploratoria comparando posibilidades sin asumir acuerdos (J, R, N, O, P, Q).
- **Cadena:** 1) `[L E]` tareas nativas, PG, `OpportunityRecord`, `PartnershipDossier`, `PortfolioStatus` y `ExploratoryContext` (condicionales); `[D A]` por elemento: estado real (conversación, oportunidad compartida, negociación, contratada), pago confirmado y siguiente paso; J y R quedan como exploratorios; N, O, P, Q según registro; un pago solicitado no es contrato; 2) `[C A] llm_generate` `exploratory-portfolio@v1` → `ExploratoryPortfolio{portfolioRef, asOf, items[{ref, kind:\"alianza\"|\"cartera\"|\"oportunidad\", state, paymentState, nextStep, evidenceRefs[]}], contradictions[], unknowns[]}`; 3) `[P E] save_artifact` cartera exploratoria + `[P A]` handoff a Marcos, Juan y Alfonso; sin convertir nada en acuerdo.
- **SOPs nativos:** `revisar-pipeline` (E/A) estado; `recordar-pago-vencido` (E) no cobra.
- **Capacidades:** tareas nativas (E), PG (E), `files.ts` (E).
- **GAP:** `ExploratoryPortfolio`; acuerdo exploratorio como contrato; pago solicitado como cobrado; estado desactualizado.
- **Handoffs/UX/bitácora:** a Marcos, Juan y Alfonso; Documentos con estado; LAIA mantiene separación entre exploratorio y contratado.

## L-12-8 · 16:00–16:50 · Presentar alternativas y mantener operación
- **Objetivo:** decisiones para el fundador y continuidad de la operación (cierre de L e inicio de M con pago confirmado).
- **Cadena:** 1) `[L E] save_artifact`, runtime (E, solo lectura de estado), `ExpansionCriteria`, `SolutionViability`, `ChannelOptions`, `ResourceEconomy`, `KnowledgeDependency` y `ExploratoryPortfolio` (condicionales); `[D A]` prioriza alternativas por evidencia, coste, riesgo y reversibilidad; organiza cierre de L y inicio de M solo con pago confirmado; la exploración no desplaza compromisos ni campañas; 2) `[C A] llm_generate` `direction-options@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}` y `ContinuityPlan{planRef, items[{ref, transition, paymentConfirmed, evidenceRefs[]}], risks[], decisionNeeded}`; 3) `[P E] save_artifact` decisiones + `[P A]` handoff a fundador y Alfonso; decisión humana con registro; sin activar nada.
- **SOPs nativos:** `resumen-negocio` (E) formato; `plan-implementacion-piloto` (E) transición.
- **Capacidades:** `files.ts` (E), `save_artifact` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `DecisionOption`, `ContinuityPlan`; M iniciada sin pago; L cerrada sin prueba; decisión sin `humanDecisionRef`.
- **Handoffs/UX/bitácora:** a fundador, Alfonso y responsables; `decisionNeeded` explícito; LAIA no decide ni activa nada.

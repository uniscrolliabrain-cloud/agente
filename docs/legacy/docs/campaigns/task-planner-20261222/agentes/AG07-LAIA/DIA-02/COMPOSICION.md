# LAIA — descomposición técnica granular D02

Ventana D02 (08:00–16:50), ocho sprints originales. Fuente [DIA-02 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-02.md), storytelling `agntiapro-tenant@fc55e715.../01-LAIA/DIA-02.md` y dirección D02. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, scheduler y proveedores. LAIA no crea otro orquestador, tablero ni store.

## L-02-1 · Leer negociaciones maduras
- **Objetivo:** oportunidades con evidencia de negociaciones maduras, separando propuesta de aceptación.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de propuestas, `ConversationClass` y recibos (condicionales); `[D A]` agrupa por `opportunityRef` y revisión, comprueba estado confirmado y evita duplicados; 2) `[C A] llm_generate` `mature-negotiations@v1` → `NegotiationView{opportunityRef, revision, state, evidenceRefs[], pendingRefs[], unknowns[], nextAction}`; 3) `[P E] save_artifact` vista de oportunidades; no convierte conversación en venta ni objetivo en hecho.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones (E) como referencia; eventos/store PG (E) como hechos.
- **GAP:** `NegotiationView`; fuente obsoleta; propuesta sin respuesta; métrica sin denominador.
- **Handoffs/UX/bitácora:** a profesionales y Alfonso; vista con estado y evidencia; LAIA relaciona referencias, no copia estados.

## L-02-2 · Detectar dudas técnicas
- **Objetivo:** handoffs directos de dudas técnicas de Pedro; sin cuello de botella obligatorio.
- **Cadena:** 1) `[L E]` `FeasibilityQueue`, `ObjectionResponse` y `ConversationClass` (condicionales); `[D A]` empareja duda con responsable y comprueba duplicado; 2) `[C A] llm_generate` `handoff-proposal@v1` → `CollaborationOpportunity{needRef, fromRef, toRef, sourceRefs[], expectedHandoff, duplicateOf?, status:"proposed"|"sent"|"accepted"|"done"|"discarded"}`; 3) `[P A]` handoff a Pedro con refs, estado y criterio; `[P E] save_artifact`; no requiere pasar por LAIA.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `revisar-pipeline` no.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); sin mensajería automática.
- **GAP:** `CollaborationOpportunity`; duda sin fuente; profesional ausente; condición de respuesta explícita.
- **Handoffs/UX/bitácora:** a Pedro y al solicitante; estado del handoff visible en Equipo/Task Planner.

## L-02-3 · Relacionar objeciones con materiales
- **Objetivo:** recursos pertinentes de Ana y Carla para cada objeción; con versión y derechos.
- **Cadena:** 1) `[L E] save_artifact` de `ObjectionResponse`, `CopyVariant`, `ClipSpec` y `CommercialSignal` (condicionales); `[D A]` busca por tema/audiencia/canal y comprueba vigencia y derechos; 2) `[C A] llm_generate` `resource-match@v1` → `ResourceMatch{objectionRef, resourceRefs[], versionRefs[], rightsRefs[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` recursos pertinentes; recursos sin derecho o vencidos quedan fuera.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** `redes-package.ts` (E, manifiesto), `branding.compile-design-tokens` (E) referencia; RAG (E).
- **GAP:** `ResourceMatch`; activo caducado; material sin revisión; no publicar.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Carla; ficha de recurso con versión y fuente.

## L-02-4 · Contrastar condiciones económicas
- **Objetivo:** alternativas de precio y condiciones contrastadas con Antonio; sin calcular ni decidir.
- **Cadena:** 1) `[L E]` `PriceScenario`, `PaymentTerms`, `EconomicConstraint` y `CommercialTerms` (condicionales); `[D A]` relaciona escenarios y comprueba supuestos/moneda; la aritmética es de Antonio; 2) `[C A] llm_generate` `economic-options@v1` → `EconomicOption{optionRef, scenarioRef, termsRef, assumptions[], risks[], consequences[], unknowns[]}`; 3) `[P E] save_artifact` alternativas de precio; precios y márgenes solo desde cifras de Antonio; sin aprobación.
- **SOPs nativos:** `resumen-negocio` (E) formato; `preparar-propuesta-piloto` (E) destino.
- **Capacidades:** `sales.quote.calculate` 1.0.0 (A) solo como referencia de cálculo autorizado; no acepta ni cobra.
- **GAP:** `EconomicOption`; caja no confirmada; moneda distinta; propuesta no es decisión.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Alfonso; comparativa con fuentes y desconocidos.

## L-02-5 · Detectar documentación faltante
- **Objetivo:** requisitos concretos de documentación faltante con Juan y responsables.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `CommercialDossier` y `ScopeRequirements` (condicionales); `[D A]` detecta documentos ausentes por expediente y revisión, deduplica; 2) `[C A] llm_generate` `missing-docs@v1` → `DocumentationRequirement{requirementRef, dossierRef, documentKind, neededFor, ownerRef, blocking, unknowns[]}`; 3) `[P E] save_artifact` requisitos concretos; `[P A]` handoff a Juan y responsables; no crea documentos.
- **SOPs nativos:** `verificar-base-contacto` (E/A) referencia de permiso; `plan-implementacion-piloto` (E) acceso delegado.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E) solo con binding; `clientes.case.open` no se ejecuta.
- **GAP:** `DocumentationRequirement`; documento secreto en ficha; duplicado; acceso ≠ aceptación.
- **Handoffs/UX/bitácora:** a Juan y al profesional responsable; expediente con pendientes y bloqueo real.

## L-02-6 · Agrupar decisiones reservadas al fundador
- **Objetivo:** dossier de decisiones que requieren respuesta humana, con opciones y consecuencias.
- **Cadena:** 1) `[L E] task-board-read.ts`/aprobaciones nativas y `FounderDecisionItem` de Juan (condicionales); `[D A]` agrupa por revisión, alcance y recurso, sin mezclar autorizaciones heterogéneas; separa decisiones ya respondidas; 2) `[C A] llm_generate` `founder-dossier@v1` → `DecisionDossier{dossierRef, asOf, decisions[{decisionRef, decisionNeeded, factsRefs[], optionRefs[], risks[], revision, status, humanDecisionRef?}]}`; 3) `[P E] save_artifact` dossier de decisiones; `[A none]` ninguna aprobación simulada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E) para registrar decisión real; sin aprobaciones paralelas.
- **GAP:** `DecisionDossier`; opción sin coste; decisión ya revocada; decisión sin evidencia.
- **Handoffs/UX/bitácora:** a Alfonso y fundador; dossier con estado y fuente; LAIA no sustituye al fundador.

## L-02-7 · Desbloquear iniciativas independientes
- **Objetivo:** trabajo elegible mientras se espera una decisión o un compañero; sin cancelar ni reasignar.
- **Cadena:** 1) `[L E] task-board-read.ts`/eventos y `DependencyMap` (condicional); `[D A]` analiza dependencias deterministas (ciclos, resueltas, huérfanas), distingue bloqueo real de espera artificial; 2) `[C A] llm_generate` `independent-work@v1` → `DependencyMap{workRef, dependsOnRefs[], blockers[], independentWorkRefs[], ownerRefs[], asOf}` y alternativas con responsable; 3) `[P E] save_artifact` trabajo elegible; si un bloqueo no tiene requisito y responsable ⇒ `unknown`.
- **SOPs nativos:** ninguno reemplaza contratos de tareas; Procedure v2 secuencial se respeta.
- **Capacidades:** tareas/runtime nativos (E); no se crea scheduler ni se alteran prioridades por decreto.
- **GAP:** `DependencyMap`; tarea huérfana; dependencia circular; espera artificial.
- **Handoffs/UX/bitácora:** a responsables y Alfonso solo si requiere decisión; alternativas de avance sin porcentajes inventados.

## L-02-8 · Revisar velocidad y nuevas oportunidades
- **Objetivo:** prioridades abiertas: revisar velocidad real y nuevas oportunidades sin inventar métricas.
- **Cadena:** 1) `[L E]` eventos, recibos, tareas y `save_artifact` del día (`query_business`, condicionales); `[D A]` calcula indicadores deterministas con cobertura, periodo y denominador; si falta denominador ⇒ `unknown`; 2) `[C A] llm_generate` `speed-review@v1` → `OpenPriority{briefRef, factsRefs[], opportunitiesRefs[], blockers[], proposals[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` `LogCut{cutRef, windowStart, windowEnd, cursorBefore, cursorAfter, factRefs[], changes[], blockers[], nextActions[], empty, version}` (N/A) con cursor y dedupe.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E); bitácora 10 min con scheduler/runtime existente, no automatizada.
- **GAP:** `OpenPriority`, `LogCut`; velocidad sin medición; corte vacío no notifica; evaluación D02 y revisión humana antes de D03.
- **Handoffs/UX/bitácora:** a Alfonso y profesionales; prioridades abiertas; bitácora reproducible con hechos y sin spam.

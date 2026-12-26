# LAIA — descomposición técnica granular D01

Ventana D01 (08:00–16:50), ocho sprints originales. Fuente [DIA-01 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-01.md) y storytelling `agntiapro-tenant@fc55e715.../01-LAIA/DIA-01.md`. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, scheduler y proveedores. LAIA no crea otro orquestador, tablero ni store.

## L-01-1 · Recuperar visión y decisiones vigentes
- **Objetivo:** visión, objetivos, decisiones aprobadas y restricciones con fuente, revisión y fecha; separa objetivo, decisión y resultado.
- **Cadena:** 1) `[L E]` lectura tipada de decisiones/empresa (`/api/company`, `save_artifact`, RAG autorizado); `[D A]` valida revisión y vigencia; revocada o caducada se marca; 2) `[C A] llm_generate` `shared-horizon@v1` → `SharedHorizon{asOf, sourceRefs[], objectives[], activeDecisions[], factsRefs[], coverage, gaps[]}`; 3) `[P E] save_artifact` horizonte común; no usa storytelling como hecho ni propuesta como aprobación.
- **SOPs nativos:** `resumen-negocio` (E) solo como formato; no aplica para autoridad.
- **Capacidades:** Kernel y aprobaciones nativas (E); `/api/agent-personas` (E lectura); bitácora (N/A).
- **GAP:** `SharedHorizon`; dos versiones; objetivo sin fuente; corte parcial.
- **Handoffs/UX/bitácora:** a profesionales (contexto) y Alfonso (prioridades); cabecera de dirección con fuentes y cobertura.

## L-01-2 · Contrastar agendas de seis profesionales
- **Objetivo:** relacionar agendas de Marcos, Pedro, Ana, Carla, Antonio y Juan sin copiar tareas ni crear segundo tablero.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `/api/agenda` solo lectura; `[D A]` relaciona por referencia (`workRef`, `ownerRef`, dependencias) y detecta solapamientos, bloqueos y esperas; 2) `[C A] llm_generate` `initiative-map@v1` → `InitiativeMap{initiativeKey, ownerRef, sourceRefs[], state, dependencies[], blockers[], nextAction, reviewedAt}`; 3) `[P E] save_artifact` mapa; no obliga a pasar por LAIA ni convierte espera artificial en bloqueo.
- **SOPs nativos:** `revisar-pipeline` no; ninguna sustituye la lectura del tablero.
- **Capacidades:** tareas/runtime nativos (E), `/api/company` (E); Procedure v2 no admite DAG interno.
- **GAP:** `InitiativeMap`; tarea duplicada; dependencia circular; profesional ausente o estado desconocido.
- **Handoffs/UX/bitácora:** a responsables solo si aporta valor; mapa de iniciativas y agenda; sin alterar autoridad.

## L-01-3 · Relacionar investigación comercial y campañas
- **Objetivo:** relacionar oportunidades, segmentos e investigación de Marcos con campañas, briefs y activos de Ana.
- **Cadena:** 1) `[L E]` `save_artifact` de ambos (condicionales), refs por revisión; `[D A]` cruza referencias vigentes, detecta duplicados y huecos; 2) `[C A] llm_generate` `collaboration-opportunity@v1` → `CollaborationOpportunity{needRef, fromRef, toRef, sourceRefs[], expectedHandoff, duplicateOf?, status:"proposed"|"sent"|"accepted"|"done"|"discarded"}`; 3) `[P E] save_artifact` vista de colaboración; si falta una parte, registra dependencia y trabajo independiente.
- **SOPs nativos:** `revisar-pipeline` (E/A) como patrón de agregado; `resumen-negocio` no.
- **Capacidades:** ninguna de efecto; eventos/store PG (E) como hechos, no narrativa.
- **GAP:** `CollaborationOpportunity`; activo sin brief; oportunidad duplicada; métrica sin denominador.
- **Handoffs/UX/bitácora:** a Marcos/Ana; sin afirmar resultados comerciales por coincidencia temporal.

## L-01-4 · Relacionar demos y conversaciones
- **Objetivo:** relacionar demos de Pedro, activos y conversaciones o señales de Carla verificando versión, derechos y permiso.
- **Cadena:** 1) `[L E]` `demoRef`, artefactos y señales/recibos (condicionales); `[D A]` comprueba versión, derecho vigente y permiso; demo sin recibo o permiso vencido queda pendiente; 2) `[C A] llm_generate` `distribution-resource@v1` → `DistributionResource{resourceRef, demoRef?, conversationRef?, rightsRefs[], allowedChannels[], approvalState, unknowns[]}`; el LLM solo explica; 3) `[P E] save_artifact`.
- **SOPs nativos:** `primer-contacto` (E) no se ejecuta; `verificar-base-contacto` (E/A) referencia de permiso.
- **Capacidades:** `redes-package.ts` (E, manifiesto), `video_preview` (A, recibo de artefacto); `files.ts` (E).
- **GAP:** `DistributionResource`; publicación incierta; dos versiones; derecho caducado.
- **Handoffs/UX/bitácora:** a Pedro, Carla y Ana; a Alfonso si hay decisión de canal; sin publicación ni conversación simulada.

## L-01-5 · Identificar conocimiento reutilizable
- **Objetivo:** preguntas, problemas y fuentes reutilizables con Juan; conocimiento verificado separado de hipótesis y huecos.
- **Cadena:** 1) `[L E] recall_memory`/RAG autorizado y artefactos del día; `[D A]` deduplica preguntas y comprueba fuente/revocación; 2) `[C A] llm_generate` `knowledge-need@v1` → `KnowledgeNeed{needRef, question, requesterRef, sourceRefs[], gaps[], priorityReason, decisionRef?}`; 3) `[P E] save_artifact` cola de necesidades; prioridad es propuesta, no activa RAG.
- **SOPs nativos:** ninguno activa conocimiento; COG/RAG (N) solo referencia.
- **Capacidades:** RAG (E, descriptivo); `files.ts` (E).
- **GAP:** `KnowledgeNeed`; pregunta duplicada; fuente revocada; hueco sin responsable; cita fuera de fuente.
- **Handoffs/UX/bitácora:** a Juan y profesionales que la necesiten; referencias por necesidad con vigencia y cobertura.

## L-01-6 · Contrastar recursos y prioridades
- **Objetivo:** contrastar prioridades con restricciones de Antonio (caja, compromisos, esfuerzo, capacidad); sin comprometer recursos.
- **Cadena:** 1) `[L E]` `EconomicConstraint`/`EconomicSnapshot`/`EffortEstimate` de Antonio (condicionales); `[D A]` relaciona importes y compromisos sin recalcular ni crear deuda; 2) `[C A] llm_generate` `economic-constraint@v1` → `EconomicConstraint{constraintRef, sourceRef, currency, amount?, assumptions[], impact, alternatives[], unknowns[]}`; si falta dato, alternativas condicionales o trabajo independiente; 3) `[P E] save_artifact`.
- **SOPs nativos:** `resumen-negocio` (E) formato narrativo; aritmética es de Antonio.
- **Capacidades:** Kernel y aprobaciones (E) como referencia; ninguna de gasto.
- **GAP:** `EconomicConstraint`; caja no confirmada; compromiso duplicado; moneda distinta; prioridad sin coste.
- **Handoffs/UX/bitácora:** a Antonio y Alfonso; restricciones con fuente, estado y decisión requerida.

## L-01-7 · Detectar dependencias y trabajo independiente
- **Objetivo:** distinguir bloqueo real de espera artificial y proponer trabajo independiente útil con responsables.
- **Cadena:** 1) `[L E] task-board-read.ts`/eventos y `save_artifact`; `[D A]` grafo de dependencias determinista (ciclos, resueltas, huérfanas), sin reasignar ni cancelar; 2) `[C A] llm_generate` `dependency-map@v1` → `DependencyMap{workRef, dependsOnRefs[], blockers[], independentWorkRefs[], ownerRefs[], asOf}`; 3) `[P E] save_artifact` mapa; un bloqueo sin requisito y responsable queda `unknown`.
- **SOPs nativos:** ninguno reemplaza contratos de tareas; Procedure v2 secuencial se respeta.
- **Capacidades:** tareas/runtime nativos (E); no se crea scheduler.
- **GAP:** `DependencyMap`; ciclo de dependencias; dependencia ya resuelta; tarea huérfana; espera artificial.
- **Handoffs/UX/bitácora:** a responsables y Alfonso solo si requiere decisión; alternativas de avance sin porcentajes inventados.

## L-01-8 · Presentar decisiones de alto impacto
- **Objetivo:** brief para Alfonso con hechos, alternativas, costes, riesgos, consecuencias, evidencia y decisión requerida.
- **Cadena:** 1) `[L E]` artefactos y recibos del día (`save_artifact`, eventos, `revisar-pipeline` si hay cifras calculadas); 2) `[D A]` agregador determinista por referencia y revisión, sin cálculo financiero; 3) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; recomendación no es autorización; 4) `[P E] save_artifact` + `[P A]` `LogCut{cutRef, windowStart, windowEnd, cursorBefore, cursorAfter, factRefs[], changes[], blockers[], nextActions[], empty, version}` (N/A) con cursor y dedupe.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo para narrar cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E); bitácora 10 min con scheduler/runtime existente, no automatizada.
- **GAP:** `HighImpactBrief`, `LogCut`; opción sin coste; hecho sin fuente; corte vacío no notifica; evaluación D01 y revisión humana antes de D02.
- **Handoffs/UX/bitácora:** a Alfonso y cierre a LAIA; decisiones humanas pendientes explícitas; bitácora reproducible.

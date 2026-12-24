# Pedro — descomposición técnica granular D07

Ventana D07 (08:00–16:50), ocho sprints originales. Fuente [DIA-07 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-07.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-07.md` y dirección D07. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, sistemas de cliente, pruebas intrusivas y proveedores.

## P-07-1 · Reconstruir producción
- **Objetivo:** cronología verificable cruzando entregas, pruebas y aceptación de la semana.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `DeliveryPack`, `TestReceipt`, `ChangeReceipt`, `BaselineSnapshot` y `AcceptanceRecord` (condicionales); `[D A]` ordena por fecha y `engagementRef`/revisión, comprueba hash y deduplica; ausencia = hueco; 2) `[C A] llm_generate` `production-timeline@v1` → `ProductionTimeline{periodRef, engagements[{engagementRef, events[{at, kind, ref, receiptRef?, confirmed}], gaps[], unknowns[]}], coverage}`; 3) `[P E] save_artifact` cronología verificable; sin recibo no es hecho confirmado.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `webstudio.artifact.inspect` (E/A); tareas/runtime nativos (E).
- **GAP:** `ProductionTimeline`; recibo ausente; entrega sin prueba; revisión duplicada.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Documentos con evidencia; LAIA usa hechos con recibo.

## P-07-2 · Medir tiempos
- **Objetivo:** latencias reales separando ejecución, espera y retrabajo.
- **Cadena:** 1) `[L E]` `ProductionTimeline`, `ReworkMeasure`, recibos y horas registradas (condicionales); `[D A]` calcula por encargo y etapa: ejecución, espera (bloqueo/acceso/cliente) y retrabajo, con aritmética exacta; sin medición ⇒ `unknown`; 2) `[C A] llm_generate` `latency-measure@v1` → `LatencyMeasure{periodRef, engagements[{engagementRef, executionMinutes?, waitMinutes?, reworkMinutes?, totalMinutes?, evidenceRefs[], unknowns[]}], bottlenecks[], coverage}`; 3) `[P E] save_artifact` latencias reales; espera no es coste de ejecución.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), tareas/runtime nativos (E); sin analítica nueva.
- **GAP:** `LatencyMeasure`; hora no registrada; espera por terceros; causa no observable.
- **Handoffs/UX/bitácora:** a Antonio (economía) y LAIA (capacidad); Documentos con método y fuente.

## P-07-3 · Analizar fallos
- **Objetivo:** causas y regresiones clasificando causas con evidencia y reproduciendo las prioritarias.
- **Cadena:** 1) `[L E]` `ProductionTimeline`, `FixEvidence`, `IncidentMap` y recibos fallidos/inciertos (condicionales); `[D A]` clasifica fallo por causa observada (acceso, dato, código, concurrencia, dependencia) y marca reproducible; reconciliar efecto incierto antes de repetir; 2) `[D E/A] code_run`/`code_await` en sandbox con claim para reproducir casos prioritarios y obtener regresión sintética (`NOT_RUN` fuera de sandbox); 3) `[C A] llm_generate` `failure-analysis@v1` → `FailureAnalysis{items[{failureRef, engagementRef, cause:"observada"|"hipotesis", evidenceRefs[], reproducible:boolean, regressionRef?, nextAction}], unknowns[]}`; 4) `[P E] save_artifact` causas y regresiones; sin reintento ciego.
- **SOPs nativos:** `plan-implementacion-piloto` (E) reversión; `auditar-web-lead` no.
- **Capacidades:** `code_run`/`code_await` (E), worker (E), `files.ts` (E); sin pruebas intrusivas.
- **GAP:** `FailureAnalysis`; fallo no reproducible; causa correlacional; regresión sintética no es prueba productiva.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Documentos con evidencia; LAIA registra incidencias.

## P-07-4 · Mantener entregas
- **Objetivo:** resultados actuales atendiendo encargos autorizados sin detener la operación (F activo; E y otros).
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `ImplementationPlan` aprobado, `AccessBlockers` y estado de encargos (condicionales); `[D A]` identifica encargos autorizados y tareas independientes de bloqueados; no toca bloqueados sin acceso; 2) `[S E/A] plan-implementacion-piloto` como referencia de plan aprobado; `[D E/A] code_run`/`code_await` con claim, checkpoint, recibo por elemento y reconciliación de inciertos; 3) `[C A] llm_generate` `production-status@v1` → `ProductionStatus{asOf, engagements[{engagementRef, state, receipts[], partial, blockedRefs[], unknowns[]}]}`; 4) `[P E] save_artifact` resultados actuales; fallo individual no detiene encargos independientes.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A).
- **Capacidades:** tareas/runtime nativos (E), `code_run`/`code_await` (E), `files.ts` (E).
- **GAP:** `ProductionStatus`; recibo incierto no se reintenta ciego; entrega en curso ≠ aceptada.
- **Handoffs/UX/bitácora:** a Marcos y LAIA; Task Planner estado por encargo; LAIA registra recibos confirmados.

## P-07-5 · Mejorar demos
- **Objetivo:** demos revisadas corrigiendo objeciones técnicas observadas por Marcos (demo adaptable).
- **Cadena:** 1) `[L E]` `TechnicalDossier`, `ObjectionMatrix`, `TechnicalResponse`, `AfterHoursDemo`, `PerformanceDiagnosis` y objeciones de Marcos (condicionales); `[D A]` enlaza objeción con evidencia y causa; sin inventar corrección; 2) `[C A] llm_generate` `demo-revision@v1` → `DemoRevision{demoRef, version, objectionsAddressed[{objectionRef, correction, evidenceRefs[], verified:boolean}], changes[], limits[], testCasesRefs[], reviewState, unknowns[]}`; 3) `[K A] webstudio.artifact.inspect` sobre artefacto aprobado; `[D E/A] code_run` para casos de prueba sandbox; `[P E] save_artifact` demos revisadas; sin publicar ni prometer producto.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia pública si aplica; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `webstudio.artifact.inspect` (E/A), `vm.audit-web` (E), `code_run` (E), IAMotion (N/A) no asumido.
- **GAP:** `DemoRevision`; IAMotion sin contrato observado; objeción sin prueba; demo ≠ entrega.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Juan; Documentos con versión; LAIA registra demo revisada.

## P-07-6 · Evaluar economía
- **Objetivo:** mediciones y límites comparando coste y contribución con Antonio.
- **Cadena:** 1) `[L E]` `LatencyMeasure`, `ReworkMeasure`, `ServiceEconomics`, `UnitCost` y recibos reales (condicionales); `[D A]` separa estimado, medido y asignado con aritmética exacta; la contribución final es de Antonio; 2) `[C A] llm_generate` `production-economics@v1` → `ProductionEconomics{serviceRef, measuredMinutes?, directCosts?, contribution?, maintenanceRefs[], allocationRefs[], assumptions[], limits[], unknowns[], ownerRef}`; 3) `[P E] save_artifact` mediciones y límites; coste no equivale a precio.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `ProductionEconomics`; medición ausente ⇒ `unknown`; coste de soporte separado; moneda explícita.
- **Handoffs/UX/bitácora:** a Antonio y LAIA; Documentos con método y fuente.

## P-07-7 · Consolidar conocimiento
- **Objetivo:** fichas candidatas de procedimientos comprobados propuestas a Juan.
- **Cadena:** 1) `[L E]` `ComponentPattern`, `FormTemplate`, `BookingTemplate`, `GoogleProfileChecklist`, `DemoRevision` y `FailureAnalysis` (condicionales); `[D A]` agrupa patrones con evidencia repetida, retira datos privados y secretos; 2) `[C A] llm_generate` `knowledge-card@v1` → `KnowledgeCard{docRef?, kind:"procedimiento"|"patron"|"regresion"|"limite", title, body, sourceSegments[], evidenceRefs[], limits[], reviewRef?, status:"candidate"|"reviewed"}` y `BusinessSopCandidate{sopRef, stepsNarrative[], limits[], authorityNotes[], ownerRef, status}`; 3) `[P E] save_artifact` + handoff a Juan; nunca se activa RAG ni SOP.
- **SOPs nativos:** catálogo `clientes/agntia/sops.ts` (E) referencia; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin registro de capacidad.
- **GAP:** `KnowledgeCard`, `BusinessSopCandidate`; patrón con una sola evidencia; dato privado; decisión humana.
- **Handoffs/UX/bitácora:** a Juan y Alfonso; Documentos con estado; LAIA separa candidato de activo.

## P-07-8 · Priorizar segunda ola
- **Objetivo:** decisiones pendientes presentando mejoras de capacidad al fundador según impacto.
- **Cadena:** 1) `[L E]` `LatencyMeasure`, `FailureAnalysis`, `ProductionEconomics`, `CapacityObserved`, `ProductionStatus` y `ContinuityRisk` del día; `[D A]` ordena mejoras por impacto medido, esfuerzo y riesgo; separa medido de hipótesis; 2) `[C A] llm_generate` `capacity-options@v1` → `CapacityOptions{options[{optionRef, improvement, impactRefs[], effortRefs[], costRefs[], risks[], evidenceRefs[], reversible, decisionNeeded}], recommendedOrder[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Alfonso y LAIA; sin comprometer producción ni activar mejoras.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E); sin registro de capacidad nueva.
- **GAP:** `CapacityOptions`; impacto no medido; dependencia de acceso; evaluación D07 y corte LAIA; propuesta D08 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y LAIA; Documentos con fuentes; decisión humana explícita.

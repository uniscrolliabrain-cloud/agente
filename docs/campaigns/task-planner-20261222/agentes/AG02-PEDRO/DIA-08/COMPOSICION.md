# Pedro — descomposición técnica granular D08

Ventana D08 (08:00–16:50), ocho sprints originales. Fuente [DIA-08 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-08.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-08.md` y dirección D08. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, sistemas de cliente, pruebas intrusivas y proveedores. G y H son hipótesis narrativas, no clientes reales.

## P-08-1 · Leer demanda y compromisos
- **Objetivo:** prioridades reales cruzando anticipos, cartera y capacidad con LAIA.
- **Cadena:** 1) `[L E] query_business`/tareas sobre `AdvanceCondition`, `CollectionFollowup`, `MatureOpportunity`, `ProductionStatus` y `CapacityObserved` (condicionales); `[D A]` cruza encargos elegibles (G activo, F en aceptación, H propuesto) con capacidad y anticipos; inadmisible si falta anticipo o autorización; 2) `[C A] llm_generate` `demand-priorities@v1` → `DemandPriorities{asOf, items[{engagementRef, state, advanceState, authorizationState, capacityFit, priority, blockers[], unknowns[]}], capacityNotesRefs[]}`; 3) `[P E] save_artifact` prioridades reales; sin recursos medidos ⇒ `unknown`.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `revisar-pipeline` (E) formato.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); Calendar (E condicional).
- **GAP:** `DemandPriorities`; capacidad no medida; anticipo no acreditado; prioridad sin fecha.
- **Handoffs/UX/bitácora:** a LAIA, Antonio y Marcos; Task Planner estado real; LAIA no reasigna.

## P-08-2 · Seleccionar reutilización
- **Objetivo:** plan de adaptación eligiendo componentes comprobados y verificando diferencias por cliente.
- **Cadena:** 1) `[L E]` `ComponentPattern`, `FormTemplate`, `BookingTemplate`, `GoogleProfileChecklist`, `UsageRights` y requisitos del cliente (condicionales); `[D A]` comprueba reutilización permitida, retira datos privados y lista diferencias por cliente (horario, canales, textos, integraciones); 2) `[C A] llm_generate` `adaptation-plan@v1` → `AdaptationPlan{engagementRef, reuseRefs[], differences[{diffRef, componentRef, clientNeed, change, risk}], excluded[], privateDataCheck[], prerequisites[], unknowns[]}`; 3) `[P E] save_artifact` plan de adaptación; sin copiar configuración privada de otros clientes.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `auditar-web-lead` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; `code_run`/`code_await` (E) solo ensayo.
- **GAP:** `AdaptationPlan`; derecho de reutilización dudoso; diferencia no observada; dependencia de acceso.
- **Handoffs/UX/bitácora:** a Juan (guías) y Marcos; Documentos con versión; LAIA registra plan, no ejecución.

## P-08-3 · Adaptar demos sectoriales
- **Objetivo:** demos nuevas cambiando datos sintéticos y recorridos sin copiar datos privados.
- **Cadena:** 1) `[L E]` `AdaptationPlan`, `DemoRevision`, `AfterHoursDemo`, `DemoSpec` y activos autorizados (condicionales); `[D A]` verifica datos sintéticos, etiqueta de demo y ausencia de datos reales; 2) `[D E/A] code_run`/`code_await` en sandbox con claim para recorrer casos y capturar salida; `[C A] llm_generate` `sector-demo@v1` → `SectorDemo{demoRef, version, segmentRef, scenarioRefs[], syntheticData:true, cases[{caseRef, input, expectedBehavior, outputRef, pass:boolean}], claimRefs[], mediaRefs[], limits[], reviewState}`; 3) `[K A] video_preview` 1.1.0, `webstudio.artifact.inspect` sobre artefacto aprobado, `vm.audit-web`; `[P E] save_artifact` demos nuevas; sin publicar ni prometer producto (IAMotion no asumido).
- **SOPs nativos:** `auditar-web-lead` (E/A) si aplica; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `code_run`/`code_await` (E), `webstudio.artifact.inspect` (E/A), `video_preview` 1.1.0 (A), `files.ts` (E).
- **GAP:** `SectorDemo`; IAMotion sin contrato observado; dato sintético filtrado; demo ≠ entrega.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Carla; Documentos con versión; LAIA registra demo.

## P-08-4 · Admitir nuevos encargos
- **Objetivo:** cola elegible validando alcance, autorización y anticipo individualmente (H y siguientes).
- **Cadena:** 1) `[L E]` `OfferDraft` versión aceptada, `AcceptanceRecord`, `CommercialTerms`, `AdvanceCondition`, `InterventionPermission` y `AccessBlockers` (condicionales); `[D A]` por encargo comprueba alcance firmado, autorización de sistemas, anticipo acreditado y consentimiento; elegible solo si todo concurre; 2) `[C A] llm_generate` `engagement-eligibility@v1` → `EngagementEligibility{items[{engagementRef, scopeRef, acceptanceRef?, authorizationRefs[], advanceRef?, blockers[], eligible:boolean, reasons[], unknowns[]}]}`; 3) `[P E] save_artifact` cola elegible; un encargo elegible no salta a otro.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios; `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); Kernel/aprobaciones (E) referencia.
- **GAP:** `EngagementEligibility`; anticipo solicitado no acreditado; permiso pendiente; alcance ambiguo.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Task Planner cola; LAIA no confunde solicitud con anticipo.

## P-08-5 · Ejecutar intervenciones
- **Objetivo:** recibos por trabajo paralelizando trabajos independientes con límites de recursos (G activo, F en aceptación, otros).
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `EngagementEligibility` y `ImplementationPlan` aprobado (condicionales); `[D A]` identifica trabajos independientes y los separa de bloqueados; no toca no elegibles; 2) `[S E/A] plan-implementacion-piloto` como referencia de plan aprobado; `[D E/A] code_run`/`code_await` con claim, checkpoint, recibo por elemento y reconciliación de inciertos; límites de recursos y concurrencia acotada; 3) `[C A] llm_generate` `production-status@v1` → `ProductionStatus{asOf, engagements[{engagementRef, state, receipts[], partial, blockedRefs[], unknowns[]}]}`; 4) `[P E] save_artifact` recibos por trabajo; fallo individual no detiene trabajos independientes.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A).
- **Capacidades:** tareas/runtime nativos (E), `code_run`/`code_await` (E), worker (E), `files.ts` (E).
- **GAP:** `ProductionStatus`; recibo incierto no se reintenta ciego; entrega en curso ≠ aceptada.
- **Handoffs/UX/bitácora:** a Marcos y LAIA; Task Planner estado por encargo; LAIA registra recibos confirmados.

## P-08-6 · Probar adaptaciones
- **Objetivo:** matriz de resultados verificando configuración y regresiones por cliente.
- **Cadena:** 1) `[L E]` `AdaptationPlan`, `TestReceipt`, `BaselineSnapshot`, `FixEvidence` y `SectorDemo` (condicionales); `[D A]` define matriz cliente × caso con criterio observable; 2) `[D E/A] code_run`/`code_await` en sandbox con claim para casos prioritarios; regresiones sintéticas (`NOT_RUN` fuera de sandbox); 3) `[C A] llm_generate` `adaptation-tests@v1` → `AdaptationTests{results[{engagementRef, caseRef, kind:"configuracion"|"recepcion"|"error"|"regresion", expected, observed, pass:boolean, receiptRef?, evidenceRefs[], limitations[]}], summary{pass, fail, blocked}, unknowns[]}`; 4) `[P E] save_artifact` matriz de resultados; prueba sintética no demuestra proveedor real.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios y reversión; `agendar-discovery-call` no.
- **Capacidades:** `code_run`/`code_await` (E), worker (E), `files.ts` (E); sin pruebas intrusivas.
- **GAP:** `AdaptationTests`; caso no ejecutable; regresión sin recibo; dependencia de sistema de cliente.
- **Handoffs/UX/bitácora:** a Juan (evidencia) y Marcos; Documentos con matriz; LAIA registra recibos.

## P-08-7 · Entregar y comunicar
- **Objetivo:** paquetes de entrega con instrucciones y estado comprobable para Marcos (G al revisar; F).
- **Cadena:** 1) `[L E]` `ProductionStatus`, `AdaptationTests`, `UsageGuide`, `DeliveryEvidence` y `AcceptanceRecord` (condicionales); `[D A]` agrupa por entrega las evidencias, guía, pendientes y limitaciones; entrega sin prueba completa queda parcial; 2) `[C A] llm_generate` `delivery-package@v1` → `DeliveryPackage{engagementRef, revision, deliveryRef, evidenceRefs[], guideRef?, testsRefs[], limitations[], pendingItems[], status:"preparable"|"parcial"|"blocked"}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos y Juan; preparar entrega no es aceptación ni cobro.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) criterios; `preparar-propuesta-piloto` no.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), tareas/runtime nativos (E).
- **GAP:** `DeliveryPackage`; guía ausente; prueba parcial; entrega ≠ aceptación ≠ cobro.
- **Handoffs/UX/bitácora:** a Marcos, Juan y Antonio; Documentos con estado; LAIA separa entrega de aceptación.

## P-08-8 · Medir capacidad
- **Objetivo:** capacidad demostrada contrastando throughput real y costes con Antonio.
- **Cadena:** 1) `[L E]` `ProductionStatus`, `LatencyMeasure`, `ReworkMeasure`, `CapacityObserved`, `UnitCost` y recibos reales (condicionales); `[D A]` calcula throughput por periodo (entregas/horas medidas) y coste unitario con aritmética exacta y moneda; sin medición ⇒ `unknown`; 2) `[C A] llm_generate` `demonstrated-capacity@v1` → `DemonstratedCapacity{periodRef, services[{serviceRef, deliveries?, measuredMinutes?, throughputPerDay?, unitCost?, currency?, coverage, evidenceRefs[], unknowns[]}], constraints[{kind, evidenceRefs[]}], assumptions[]}`; 3) `[P E] save_artifact` capacidad demostrada; coste es de Antonio; capacidad no medida no se afirma.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `files.ts` (E), worker (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `DemonstratedCapacity`; horas no medidas; entregas parciales contadas como completas; moneda explícita.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y Alfonso; Documentos con método; capacidad medida solo con recibos.

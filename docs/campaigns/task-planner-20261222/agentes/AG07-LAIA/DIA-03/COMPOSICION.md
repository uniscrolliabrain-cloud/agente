# LAIA — descomposición técnica granular D03

Ventana D03 (08:00–16:50), ocho sprints originales. Fuente [DIA-03 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-03.md), storytelling `agntiapro-tenant@fc55e715.../01-LAIA/DIA-03.md` y dirección D03. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, scheduler y proveedores. LAIA no crea otro orquestador, tablero ni store.

## L-03-1 · Consultar anticipos acreditados
- **Objetivo:** condición económica real: consultar anticipos acreditados sin confundirlos con facturados.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de `BankMovement`, `LedgerReconciliation` y `AdvanceStatus` de Antonio (condicionales); `[D A]` comprueba que el estado sea acreditado y conciliado; facturado sin movimiento no es cobro; 2) `[C A] llm_generate` `advance-conditions@v1` → `AdvanceCondition{engagementRef, state, movementRefs[], amountConfirmed?, currency, evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` condición económica real.
- **SOPs nativos:** `conciliacion-mensual` (E) aritmética exacta de Antonio; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones (E) referencia; `files.ts` (E); eventos/store PG (E) como hechos.
- **GAP:** `AdvanceCondition`; pago parcial; discrepancia; sin fuente bancaria ⇒ `pendiente`/`incierto`.
- **Handoffs/UX/bitácora:** a Pedro y Marcos; estado con fuente; LAIA no calcula caja ni registra aprobación.

## L-03-2 · Contrastar alcance y autorización
- **Objetivo:** encargos elegibles: contrastar alcance, autorización y aceptación con Juan/Marcos.
- **Cadena:** 1) `[L E] task-board-read.ts`/aprobaciones nativas y `AcceptanceRecord`/`ScopeRevision`/`DossierReadiness` (condicionales); `[D A]` exige aceptación explícita, alcance vigente y autorización específica; separa aprobaciones heterogéneas; 2) `[C A] llm_generate` `engagement-eligibility@v1` → `EngagementEligibility{engagementRef, revision, ready, missingRefs[], blockers[], unknowns[]}`; 3) `[P E] save_artifact` encargos elegibles; `[P A]` handoff a responsables con refs y criterio.
- **SOPs nativos:** `plan-implementacion-piloto` (E) requisitos; `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** Kernel/aprobaciones nativas (E); `files.ts` (E), `clientes.case.read` (E).
- **GAP:** `EngagementEligibility`; aprobación sin revisión; acceso ≠ aceptación; espera artificial vs bloqueo real.
- **Handoffs/UX/bitácora:** a Pedro, Marcos, Juan y Alfonso; mapa con bloqueos y responsables.

## L-03-3 · Relacionar capacidad y trabajos autorizados
- **Objetivo:** mapa de producción que relaciona capacidad con trabajos autorizados.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `EngagementEligibility` (condicionales); `[D A]` relaciona esfuerzo, encargos activos y capacidad por profesional sin reasignar; 2) `[C A] llm_generate` `production-map@v1` → `ProductionMap{asOf, workRefs[{engagementRef?, ownerRef, state, effortRef?, dependencies[], blockers[]}], capacityNotes[], unknowns[]}`; 3) `[P E] save_artifact` mapa de producción; capacidad no medida ⇒ `unknown`.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** tareas/runtime nativos (E), `/api/company` (E); sin scheduler nuevo.
- **GAP:** `ProductionMap`; tarea duplicada; profesional ausente; condición económica no confirmada.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y Alfonso; Task Planner estado real; no inventar porcentajes.

## L-03-4 · Detectar conflictos de recursos
- **Objetivo:** alternativas sin romper compromisos ante conflictos de recursos.
- **Cadena:** 1) `[L E]` tareas, dependencias y compromisos (calendario condicional); `[D A]` analiza solapamientos y recursos de forma determinista, detecta ciclo o espera; no cancela ni reasigna; 2) `[C A] llm_generate` `resource-conflict@v1` → `ResourceConflict{conflictRef, workRefs[], resourceRef, overlapRefs[], options[{optionRef, consequence, reversible}], unknowns[]}`; 3) `[P E] save_artifact` alternativas; prioridad propuesta no es cancelación.
- **SOPs nativos:** ninguno altera autoridad; Procedure v2 secuencial se respeta.
- **Capacidades:** tareas/runtime/worker nativos (E), Calendar (E condicional).
- **GAP:** `ResourceConflict`; compromiso sin fecha; alternativa irreversible marcada; sin reasignación automática.
- **Handoffs/UX/bitácora:** a responsables y Alfonso solo si requiere decisión; alternativas con consecuencia.

## L-03-5 · Mantener captación paralela
- **Objetivo:** cartera activa: mantener captación paralela mientras hay producción, sin frenar ventas.
- **Cadena:** 1) `[L E]` `save_artifact` de Marcos, Ana y Carla (condicionales); `[D A]` identifica lotes elegibles y trabajo independiente según disponibilidad; 2) `[C A] llm_generate` `parallel-pipeline@v1` → `ParallelPipeline{briefRef, activeOpportunitiesRefs[], proposedBatches[], blockers[], independentWorkRefs[], unknowns[]}`; 3) `[P E] save_artifact` cartera activa; no abre lotes por sí misma.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `primer-contacto` no.
- **Capacidades:** tareas/runtime nativos (E); RAG (E) descriptivo.
- **GAP:** `ParallelPipeline`; oportunidad duplicada; capacidad real no medida; sin contacto automático.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Carla; cartera con estado; LAIA relaciona, no ejecuta.

## L-03-6 · Identificar obstáculos de cobro
- **Objetivo:** bloqueos concretos que impiden el cobro o lo retrasan.
- **Cadena:** 1) `[L E]` `AdvanceStatus`, `LedgerReconciliation`, `PaymentReminderDraft` y `DocumentChecklist` (condicionales); `[D A]` clasifica obstáculo: documental, de permiso, de datos de pago, de aceptación, de conciliación; 2) `[C A] llm_generate` `collection-blocker@v1` → `CollectionBlocker{engagementRef, blockerRef, kind, ownerRef, prerequisiteRefs[], evidenceRefs[], status:"open"|"resolved", unknowns[]}`; 3) `[P E] save_artifact` bloqueos concretos; no sustituye a Antonio ni a Juan.
- **SOPs nativos:** `recordar-pago-vencido` (E/A) referencia; `verificar-base-contacto` (E/A) no aplica a cobro.
- **Capacidades:** `files.ts` (E); sin efecto de pago; Kernel/aprobaciones (E) como referencia.
- **GAP:** `CollectionBlocker`; bloqueo sin responsable; pago no acreditado; no confundir factura con cobro.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Juan; expediente con bloqueo y responsable.

## L-03-7 · Anticipar entrega y conocimiento
- **Objetivo:** dependencias futuras de entrega y conocimiento con Pedro y Juan.
- **Cadena:** 1) `[L E]` `ImplementationPlan`, `DeliveryPack` en curso, `BaselineSnapshot` y `CommercialDossier` (condicionales); `[D A]` detecta requisitos futuros, huecos documentales y conocimiento reutilizable; 2) `[C A] llm_generate` `future-dependencies@v1` → `FutureDependency{depRef, engagementRef?, targetRef, kind:"entrega"|"conocimiento"|"permiso"|"prueba", dueHint?, blocking, ownerRef, evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` dependencias futuras; `[P A]` handoffs a Pedro y Juan; no adelanta trabajo no autorizado.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) criterios y reversión.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), RAG (E) descriptivo.
- **GAP:** `FutureDependency`; fecha sin fuente; dependencia circular; conocimiento candidato no revisado.
- **Handoffs/UX/bitácora:** a Pedro, Juan y Marcos; Task Planner dependencias; bitácora sin spam.

## L-03-8 · Presentar escenarios de aceleración
- **Objetivo:** decisiones condicionadas: escenarios de aceleración con evidencia, costes y consecuencias.
- **Cadena:** 1) `[L E]` `ProductionMap`, `CashForecast`, `DecisionDossier` y `save_artifact` del día (condicionales); `[D A]` agrega por referencia y revisión, sin cálculo financiero ni doble conteo; 2) `[C A] llm_generate` `acceleration-options@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` escenarios; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` recomendación no es autorización; evaluación D03 y revisión humana antes de D04.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E); bitácora 10 min con scheduler/runtime existente (N/A), no automatizada.
- **GAP:** `HighImpactBrief`, `LogCut`; opción sin coste; hecho sin fuente; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a Alfonso y profesionales; decisiones humanas pendientes explícitas; bitácora reproducible.

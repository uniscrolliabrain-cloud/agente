# Juan — descomposición técnica granular D07

Ventana D07 (08:00–16:50), ocho sprints originales. Fuente [DIA-07 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-07.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-07.md` y dirección D07. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, RAG, captura y proveedores.

## J-07-1 · Reconstruir acontecimientos reales
- **Objetivo:** cronología acreditada de los acontecimientos reales de la semana.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre eventos, recibos, `DeliveryPack`, `AcceptanceRecord`, `PublishReceipt` y movimientos (condicionales); `[D A]` ordena por fecha y `ref`, deduplica, exige recibo y marca huecos; narrativa prevista se excluye; 2) `[C A] llm_generate` `accredited-timeline@v1` → `AccreditedTimeline{periodRef, events[{at, kind, ref, evidenceRefs[], confirmed:boolean}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` cronología acreditada; sin recibo queda fuera o como `gap`.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin store nuevo.
- **GAP:** `AccreditedTimeline`; recibo ausente; reloj/hora dispersa; doble conteo.
- **Handoffs/UX/bitácora:** a LAIA, Marcos y Antonio; Documentos con evidencia; LAIA usa hechos acreditados.

## J-07-2 · Contrastar estados comerciales
- **Objetivo:** referencias comerciales contrastadas con Marcos (cartera, aceptación, pérdidas).
- **Cadena:** 1) `[L E]` `WeekTimeline`, `FunnelMeasure`, `LossAnalysis`, `CommercialReconciliation` y `MatureOpportunity` (condicionales); `[D A]` cruza por `opportunityRef` y versión, verifica estado (abierta, propuesta, aceptada, perdida) y su fuente; 2) `[C A] llm_generate` `commercial-reference@v1` → `CommercialReference{periodRef, opportunities[{opportunityRef, state, evidenceRefs[], discrepancies[], unknowns[]}], totals, limits[]}`; 3) `[P E] save_artifact` referencias; estado sin fuente ⇒ discrepancia.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding).
- **GAP:** `CommercialReference`; estado verbal; versión de propuesta distinta; pérdida sin motivo.
- **Handoffs/UX/bitácora:** a Marcos, LAIA y Antonio; Documentos con referencias; LAIA no confunde hipótesis con estado.

## J-07-3 · Contrastar entregas e incidencias
- **Objetivo:** evidencias de entregas e incidencias contrastadas con Pedro.
- **Cadena:** 1) `[L E]` `ProductionTimeline`, `FailureAnalysis`, `IncidentMap`, `DeliveryEvidence` y recibos (condicionales); `[D A]` cruza entregas con pruebas, incidencias y estado de resolución; entrega incierta no es confirmada; 2) `[C A] llm_generate` `delivery-reference@v1` → `DeliveryReference{periodRef, engagements[{engagementRef, deliveryRef?, state, evidenceRefs[], incidents[{incidentRef, status, evidenceRefs[]}], discrepancies[], unknowns[]}]}`; 3) `[P E] save_artifact` evidencias; sin recibo se marca.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios; `auditar-web-lead` (E/A) si aplica.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), `webstudio.artifact.inspect` (E/A).
- **GAP:** `DeliveryReference`; incidencia sin resolver; recibo incierto; prueba parcial.
- **Handoffs/UX/bitácora:** a Pedro, LAIA y Marcos; Documentos con evidencia; LAIA separa entrega de aceptación.

## J-07-4 · Contrastar cobros y documentos
- **Objetivo:** diferencias entre cobros y documentos contrastadas con Antonio.
- **Cadena:** 1) `[L E]` `CashTimeline`, `ReconciliationDiff`, `EconomicDiscrepancy` y documentos de la semana (condicionales); `[D A]` comprueba importe, fecha, titular y versión con aritmética exacta; la conciliación es de Antonio; discrepancia documentada; 2) `[C A] llm_generate` `payment-reference@v1` → `PaymentReference{periodRef, items[{engagementRef, expectedRef, observedRef?, amount?, currency?, difference?, state:"conciliado"|"pendiente"|"discrepancia"|"incierto", evidenceRefs[]}], unknowns[]}`; 3) `[P E] save_artifact` diferencias con fuente; no declara cobros.
- **SOPs nativos:** `conciliacion-mensual` (E/A) de Antonio; `recordar-pago-vencido` no.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `PaymentReference`; justificante duplicado; importe distinto; falta de documento.
- **Handoffs/UX/bitácora:** a Antonio y LAIA; Documentos con estado; LAIA registra recibo confirmado.

## J-07-5 · Recuperar activos y aprendizajes de comunicación
- **Objetivo:** inventario de activos y aprendizajes de comunicación de Ana y Carla.
- **Cadena:** 1) `[L E]` `AssetInventory`, `CreativePatrimony`, `CreativeBatch`, `NeedsMap` y fichas candidatas (condicionales); `[D A]` agrupa por activo y versión, comprueba derechos y retira datos privados; 2) `[C A] llm_generate` `comms-inventory@v1` → `CommsInventory{assets[{assetRef, version, state, rightsRefs[], sourceRefs[], reusable:boolean|"unknown"}], learnings[{learningRef, theme, evidenceRefs[], limits[], reviewRef?}], gaps[]}`; 3) `[P E] save_artifact` inventario; borrador no es publicado; aprendizaje candidato no es validado.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `auditar-web-lead` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin registro de capacidad.
- **GAP:** `CommsInventory`; derecho caducado; dato de cliente; versión sin aprobar.
- **Handoffs/UX/bitácora:** a Ana, Carla y LAIA; Documentos con derechos y versión; LAIA separa activo de publicación.

## J-07-6 · Separar historias previstas y hechos
- **Objetivo:** fichas etiquetadas que separan historias previstas de hechos acreditados.
- **Cadena:** 1) `[L E] recall_memory`/RAG y `AccreditedTimeline`, `HistoryPlan`/objetivos narrativos y recibos (condicionales); `[D A]` compara cada afirmación de la historia con evidencia; solo con recibo pasa a hecho; lo demás queda `previsto`/`hipotesis`/`objetivo`; 2) `[C A] llm_generate` `fact-label@v1` → `FactLabel{cards[{cardRef, statement, label:"hecho"|"previsto"|"hipotesis"|"objetivo", evidenceRefs[], sourceRefs[], confidence?, limits[]}], mismatches[], unknowns[]}`; 3) `[P E] save_artifact` fichas etiquetadas; sin recibo no se promueve a hecho.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `verificar-base-contacto` (E/A).
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin cambio de esquema RAG en runtime.
- **GAP:** `FactLabel`; historia sin material; afirmación ambigua; cambios RAG001/RAG011 solo candidatos.
- **Handoffs/UX/bitácora:** a LAIA, Alfonso y profesionales; Documentos con etiqueta; LAIA solo usa `hecho` verificado.

## J-07-7 · Identificar lagunas con LAIA
- **Objetivo:** dependencias por lagunas de información identificadas con LAIA.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `GroundedAnswer`, `KnowledgeQueue`, `FactLabel` mismatches y bloqueos del día (condicionales); `[D A]` agrupa lagunas por fuente, responsable y efecto; distingue falta de dato, de permiso y de recibo; 2) `[C A] llm_generate` `gap-deps@v1` → `GapDependencies{gaps[{gapRef, kind:"dato"|"permiso"|"recibo"|"fuente", affectsRefs[], ownerRef, requestedAction, blocking, unknowns[]}], empty:boolean}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA y responsables; sin inventar el dato faltante.
- **SOPs nativos:** `resumen-negocio` (E) formato; `primer-contacto` no.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), RAG (E).
- **GAP:** `GapDependencies`; laguna sin responsable; dato sensible; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a LAIA, Pedro y Antonio; Documentos con dependencia; LAIA mantiene estado real.

## J-07-8 · Consolidar aprendizajes sin parar expedientes
- **Objetivo:** memoria candidata consolidando aprendizajes sin detener expedientes (F activo, G, H–M).
- **Cadena:** 1) `[L E]` `FactLabel`, `KnowledgeCard`, `BusinessSopCandidate`, `GapDependencies` y expedientes activos (condicionales); `[D A]` agrupa aprendizajes con evidencia repetida, separa práctica narrativa de contrato ejecutable y retira datos privados; expedientes activos siguen su curso; 2) `[C A] llm_generate` `candidate-memory@v1` → `CandidateMemory{entries[{entryRef, kind, title, body, sourceSegments[], evidenceRefs[], limits[], label, status:"candidate"|"reviewed", reviewRef?}], openQuestions[], unknowns[]}`; 3) `[P E] save_artifact` memoria candidata; nunca activa RAG ni SOP ni edita expedientes.
- **SOPs nativos:** catálogo `clientes/agntia/sops.ts` (E) referencia; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin registro de capacidad.
- **GAP:** `CandidateMemory`; aprendizaje sin evidencia; dato privado; evaluación D07 y corte LAIA; propuesta D08 sin iniciar.
- **Handoffs/UX/bitácora:** a LAIA, Alfonso y profesionales; Documentos con etiqueta y estado; LAIA separa candidato de activo.

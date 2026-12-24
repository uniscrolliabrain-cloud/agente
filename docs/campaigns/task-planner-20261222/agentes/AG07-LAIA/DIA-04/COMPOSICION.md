# LAIA — descomposición técnica granular D04

Ventana D04 (08:00–16:50), ocho sprints originales. Fuente [DIA-04 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-04.md), storytelling `agntiapro-tenant@fc55e715.../01-LAIA/DIA-04.md` y dirección D04. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, scheduler y proveedores. LAIA no crea otro orquestador, tablero ni store.

## L-04-1 · Leer pruebas de entrega
- **Objetivo:** resultados comprobables de entrega desde pruebas de Pedro, separados de intención.
- **Cadena:** 1) `[L E] files.ts`/`save_artifact` de `TestReceipt`, `ChangeReceipt`, `DeliveryEvidence` y `BaselineSnapshot` (condicionales); `[D A]` agrupa por `engagementRef` y revisión, comprueba recibo y dedupe; 2) `[C A] llm_generate` `delivery-proofs@v1` → `DeliveryProofs{engagementRef, revision, cases[{caseRef, result, evidenceRef, confirmed, uncertain}], limitations[], unknowns[]}`; 3) `[P E] save_artifact` resultados comprobables; prueba no es aceptación.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios; `auditar-web-lead` (E/A) evidencia si aplica.
- **Capacidades:** `files.ts` (E), eventos/store PG (E) como hechos, `webstudio.artifact.inspect` (E/A).
- **GAP:** `DeliveryProofs`; recibo incierto; prueba parcial; baseline ausente.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Pedro; vista con estado y evidencia; LAIA no convierte plan en hecho.

## L-04-2 · Contrastar aceptación explícita
- **Objetivo:** estado comercial: contrastar aceptación explícita con la entrega y sus límites.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de `AcceptanceRecord` y `DeliveryMap` de Marcos (condicionales); `[D A]` comprueba conformidad explícita, fecha, revisión y criterios; parcial se registra con límites; 2) `[C A] llm_generate` `acceptance-status@v1` → `AcceptanceStatus{engagementRef, state:"pending"|"accepted"|"partial"|"disputed", evidenceRefs[], limitations[], unknowns[]}`; 3) `[P E] save_artifact` estado comercial; sin evidencia ⇒ `pending`.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios; `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** Kernel/aprobaciones (E) referencia; `clientes.case.read` (E), `files.ts` (E).
- **GAP:** `AcceptanceStatus`; correo ambiguo no es aceptación; discrepancia abierta; aceptación ≠ cobro.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Pedro; estado con evidencia; LAIA no declara cierre sin fuente.

## L-04-3 · Relacionar saldo con aceptación
- **Objetivo:** seguimiento económico que relaciona saldo con aceptación y cobro acreditado.
- **Cadena:** 1) `[L E]` `EligibleBalance`, `BalanceDocument`, `BankMovement` y `AcceptanceStatus` (condicionales); `[D A]` relaciona aceptación, documento y movimiento; facturado sin movimiento no es cobro; la aritmética es de Antonio; 2) `[C A] llm_generate` `balance-followup@v1` → `BalanceFollowup{engagementRef, termsRef, acceptanceRef?, documentRefs[], movementRefs[], state:"pendiente"|"facturado"|"acreditado"|"discrepancia", amountConfirmed?, currency, unknowns[]}`; 3) `[P E] save_artifact` seguimiento económico; sin recibo bancario ⇒ pendiente.
- **SOPs nativos:** `conciliacion-mensual` (E) de Antonio; `recordar-pago-vencido` (E/A) referencia.
- **Capacidades:** `files.ts` (E); Kernel/aprobaciones (E) referencia; sin efecto de pago.
- **GAP:** `BalanceFollowup`; pago parcial; discrepancia; saldo sin aceptación.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Pedro; estado con fuente y moneda; LAIA no calcula caja.

## L-04-4 · Relacionar documentación y aprendizaje
- **Objetivo:** patrimonio candidato: relacionar documentación de entrega y aprendizaje reutilizable.
- **Cadena:** 1) `[L E]` `UsageGuide`, `GeneralPattern`, `BusinessSopCandidate` y fuentes de Juan (condicionales); `[D A]` verifica que derivados no contengan datos privados y que tengan revisión; 2) `[C A] llm_generate` `patrimony-candidate@v1` → `PatrimonyCandidate{knowledgeRef, kind:"guia"|"patron"|"sop_candidato"|"learning", sourceRefs[], privacyChecks[], reviewRef?, gaps[], unknowns[]}`; 3) `[P E] save_artifact` patrimonio candidato; no activa RAG ni SOP; decisión de Alfonso.
- **SOPs nativos:** ninguno activa conocimiento; `resumen-negocio` (E) formato; COG/RAG (N) referencia.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin registro de capacidad.
- **GAP:** `PatrimonyCandidate`; dato privado; fuente sin revisión; patrón sin evidencia suficiente.
- **Handoffs/UX/bitácora:** a Juan y Alfonso; Documentos con estado; LAIA separa aprendizaje de aprobación.

## L-04-5 · Verificar permiso de comunicación
- **Objetivo:** activos autorizados para comunicación sobre entregas (Ana y Carla).
- **Cadena:** 1) `[L E]` `PublicationRights`, `CasePermission`, `UsageRights` y `CommsEvidence` (condicionales); `[D A]` comprueba permiso vigente por activo, canal y versión; revocado o pendiente ⇒ excluido; 2) `[C A] llm_generate` `comms-permission@v1` → `CommsPermission{assetRef, channels[], consentRefs[], state:"authorized"|"pending"|"denied", restrictions[], expiry?, unknowns[]}`; 3) `[P E] save_artifact` activos autorizados; Juan verifica base y Alfonso aprueba; LAIA no publica.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte candidato; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; `redes-package.ts` (E) manifiesto; sin publicación.
- **GAP:** `CommsPermission`; permiso verbal; revocación; dato identificable en demo.
- **Handoffs/UX/bitácora:** a Ana, Carla y Juan; estado por activo; LAIA no confunde permiso con envío.

## L-04-6 · Detectar capacidad liberada
- **Objetivo:** nuevos trabajos posibles al liberarse capacidad de un encargo cerrado.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `AcceptanceStatus` y `ProductionMap` (condicionales); `[D A]` comprueba qué tareas/entregas terminan y qué compromisos quedan; no reasigna; 2) `[C A] llm_generate` `released-capacity@v1` → `ReleasedCapacity{asOf, releasedRefs[], ownerRefs[], eligibleWorkRefs[], blockers[], unknowns[]}`; 3) `[P E] save_artifact` nuevos trabajos posibles; `[P A]` handoffs a responsables; trabajo elegible requiere autorización y no es asignación automática.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `revisar-pipeline` no.
- **Capacidades:** tareas/runtime nativos (E); sin scheduler nuevo; Calendar (E condicional).
- **GAP:** `ReleasedCapacity`; capacidad no medida; entrega no cerrada; prioridad propuesta no es reasignación.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Alfonso; Task Planner estado real; alternativas con responsable.

## L-04-7 · Aislar incidencias y mantener operación
- **Objetivo:** bloqueos por encargo aislados para que un fallo no detenga iniciativas independientes.
- **Cadena:** 1) `[L E]` eventos, tareas y recibos inciertos/fallidos (condicionales); `[D A]` relaciona incidencia con encargo, requisito y responsable; separa bloqueo real de espera; 2) `[C A] llm_generate` `incident-map@v1` → `IncidentMap{incidentRef, engagementRef?, scope, kind, evidenceRefs[], affectedRefs[], independentWorkRefs[], ownerRef, status:"open"|"contained"|"resolved", unknowns[]}`; 3) `[P E] save_artifact` bloqueos por encargo; no cancela ni reintenta efectos inciertos; reconcilia.
- **SOPs nativos:** ninguno reintenta; `plan-implementacion-piloto` (E) reversión.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); `code_run`/`code_await` (E) estado incierto se reconcilia.
- **GAP:** `IncidentMap`; incidencia sin evidencia; reintento ciego; tarea huérfana.
- **Handoffs/UX/bitácora:** a responsables y Pedro; Task Planner bloqueos; LAIA no oculta incidencias.

## L-04-8 · Presentar resultados y alternativas
- **Objetivo:** vista ejecutiva con resultados verificables y alternativas, sin inventar impacto.
- **Cadena:** 1) `[L E]` `DeliveryProofs`, `AcceptanceStatus`, `BalanceFollowup`, `CommsPermission` y `ReleasedCapacity` del día; `[D A]` agrega por referencia y revisión, sin doble conteo; separa resultado, objetivo y propuesta; 2) `[C A] llm_generate` `executive-view@v1` → `ExecutiveView{asOf, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` vista ejecutiva; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` evaluación D04 y revisión humana antes de D05.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** Kernel/aprobaciones nativas (E); bitácora 10 min con scheduler/runtime existente (N/A), no automatizada.
- **GAP:** `ExecutiveView`, `LogCut`; hecho sin fuente; decisión ya tomada; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a Alfonso, fundador y profesionales; vista con fuentes y cobertura; bitácora reproducible y sin spam.

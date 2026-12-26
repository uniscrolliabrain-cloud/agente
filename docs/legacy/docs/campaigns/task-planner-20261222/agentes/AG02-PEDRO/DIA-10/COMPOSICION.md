# Pedro — descomposición técnica granular D10

Ventana D10 (08:00–16:50), ocho sprints originales. Fuente [DIA-10 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-10.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-10.md` y dirección D10. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, sistemas de cliente, pruebas intrusivas y proveedores. H, I, K, L, M, N son hipótesis narrativas.

## P-10-1 · Revisar soluciones entregadas
- **Objetivo:** seguimiento real leyendo observaciones autorizadas y separando aceptación de impacto comercial.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `DeliveryPackage`, `AcceptanceRecord`, `TestReceipt`, `UsageGuide` y observaciones autorizadas del cliente (condicionales); `[D A]` relaciona entrega, aceptación y observación; separa impacto comercial (es de Marcos/Antonio) de evidencia técnica; no atribuye mejora de negocio a la solución sin medición; 2) `[C A] llm_generate` `delivered-review@v1` → `DeliveredReview{engagements[{engagementRef, deliveryRef?, acceptanceRef?, technicalEvidenceRefs[], observations[{obsRef, sourceRef, observed, commercialImpact:"no_atribuible"|"con_medicion", evidenceRefs[]}], limitations[], unknowns[]}], coverage}`; 3) `[P E] save_artifact` seguimiento real.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios; `auditar-web-lead` (E/A) si aplica.
- **Capacidades:** `files.ts` (E), `webstudio.artifact.inspect` (E/A), RAG (E).
- **GAP:** `DeliveredReview`; observación no autorizada; impacto comercial sin medición; aceptación no explícita.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con evidencia; LAIA no confunde aceptación con impacto.

## P-10-2 · Detectar mejoras adicionales
- **Objetivo:** candidatos de ampliación identificando necesidad concreta y trasladándola a Marcos sin cambiar alcance.
- **Cadena:** 1) `[L E]` `DeliveredReview`, `CustomerJourney`, `IncidentMap`, `SupportCostBreakdown` y `ContinuityStatus` (condicionales); `[D A]` identifica fricción o pendiente concreto con evidencia; si ya está en el contrato vigente ⇒ no es ampliación; 2) `[C A] llm_generate` `expansion-candidate@v1` → `ExpansionCandidate{engagementRef, candidates[{candidateRef, need, evidenceRefs[], alreadyInContract:boolean, technicalNote, effortEstimate?, dependencies[], scopeChangeRequired:true, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos por tareas nativas; sin cambiar alcance por cuenta propia.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), tareas/runtime nativos (E), RAG (E).
- **GAP:** `ExpansionCandidate`; mejora innecesaria; necesidad ya cubierta; alcance cambiado sin propuesta.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Documentos con evidencia; LAIA separa mejora de obligación.

## P-10-3 · Preparar pruebas reutilizables
- **Objetivo:** suite candidata extrayendo casos genéricos sin datos privados.
- **Cadena:** 1) `[L E]` `AdaptationTests`, `TestReceipt`, `FixEvidence`, `FailureAnalysis` y `IntegralDemo` (condicionales); `[D A]` selecciona casos con evidencia repetida, parametriza entradas y retira datos/secretos/URLs privadas; comprueba derecho de reutilización; 2) `[C A] llm_generate` `test-suite@v1` → `TestSuiteCandidate{suiteRef, version, cases[{caseRef, kind:"recepcion"|"error"|"regresion"|"concurrencia", inputTemplate, expectedBehavior, sourceRefs[], syntheticData:true, evidenceRefs[], limits[]}], privacyChecks[], reviewRef?, status:"candidate"|"reviewed"}`; 3) `[D E/A] code_run`/`code_await` en sandbox con claim para ejecutar la suite (claim, at-most-once); `[P E] save_artifact` suite candidata; sin activar ni publicar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios y reversión.
- **Capacidades:** `code_run`/`code_await` (E), `files.ts` (E), worker (E).
- **GAP:** `TestSuiteCandidate`; caso con dato privado; prueba con un solo uso; dependencia de sistema de cliente.
- **Handoffs/UX/bitácora:** a Juan y Marcos; Documentos con versión; LAIA registra suite, no capacidad nueva.

## P-10-4 · Consolidar instrucciones
- **Objetivo:** documentación reutilizable versionando guías y alternativas con Juan (H, I, K).
- **Cadena:** 1) `[L E]` `UsageGuide`, `TechnicalBrief`, `MinimalIntervention`, `ExpandedJourney`, `AdaptationPlan` y `DocumentQueue` (condicionales); `[D A]` consolida guías por patrón con versiones y diferencias por cliente; separa instrucción general de configuración privada; 2) `[C A] llm_generate` `guide-consolidation@v1` → `GuideConsolidation{items[{guideRef, version, patternRefs[], sections[], differencesByClientRefs[], sourceRefs[], privacyChecks[], reviewRef?, status:"candidate"|"reviewed"}], supersededRefs[], gaps[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan; sin sobrescribir originales ni activar RAG.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) manual breve y rollback.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin registro de capacidad.
- **GAP:** `GuideConsolidation`; configuración privada filtrada; versión duplicada; sin revisión de Juan.
- **Handoffs/UX/bitácora:** a Juan, Marcos y LAIA; Documentos con versión; LAIA separa guía candidata de publicada.

## P-10-5 · Medir contribución
- **Objetivo:** economía observada comparando tiempos y costes con Antonio.
- **Cadena:** 1) `[L E]` `DeliveredReview`, `LatencyMeasure`, `ReworkMeasure`, `ServiceContribution`, `UnitCost` y recibos reales (condicionales); `[D A]` calcula por servicio y encargo: minutos medidos, coste directo, reutilización y contribución con aritmética exacta y moneda; lo no medido ⇒ `unknown`; la contribución final es de Antonio; 2) `[C A] llm_generate` `production-economy@v1` → `ProductionEconomy{periodRef, services[{serviceRef, measuredMinutes?, directCost?, reuseMinutes?, contribution?, currency?, coverage, evidenceRefs[], limits[], unknowns[]}], assumptions[]}`; 3) `[P E] save_artifact` economía observada; coste no es precio.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `ProductionEconomy`; medición ausente; ahorro por reutilización no medido; moneda explícita.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y Alfonso; Documentos con método; decisión de precio es de Marcos/Antonio con aprobación.

## P-10-6 · Preparar material autorizado
- **Objetivo:** activos con alcance de permiso verificando permiso antes de entregar a Ana y Carla.
- **Cadena:** 1) `[L E]` `DeliveredReview`, `ReferencePermissionRequest`, `ConsentRecord`, `UsageRights`, `SectorDemo` y `TestSuiteCandidate` (condicionales); `[D A]` por activo comprueba permiso vigente, alcance (nombre, logo, testimonio, caso), canal y versión; retira datos privados no autorizados; sin permiso ⇒ `blocked`; 2) `[C A] llm_generate` `authorized-material@v1` → `AuthorizedMaterial{items[{itemRef, sourceRef, version, kind, consentRefs[], permittedScope[], exclusions[], anonymized:boolean, mediaRefs[], status:"autorizado"|"pendiente"|"denegado", limits[]}], unknowns[]}`; 3) `[K A] video_preview` 1.1.0, `webstudio.artifact.inspect` (E/A) solo sobre artefacto aprobado; 4) `[P E] save_artifact` + `[P A]` handoff a Ana y Carla; sin entregar datos fuera de permiso.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `files.ts` (E), `video_preview` 1.1.0 (A), `webstudio.artifact.inspect` (E/A).
- **GAP:** `AuthorizedMaterial`; permiso genérico; revocación; logo de cliente; vídeo sin derecho.
- **Handoffs/UX/bitácora:** a Ana, Carla, Juan y LAIA; Documentos con permiso; LAIA registra permiso solo con fuente.

## P-10-7 · Mantener entregas nuevas
- **Objetivo:** resultados actuales atendiendo trabajos elegibles y registrando pruebas (I segmento autorizado, K reservas, H cierre y A2 propuesta).
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `EngagementEligibility`, `AdvanceCondition`, `ImplementationPlan` aprobado y `AccessBlockers` (condicionales); `[D A]` selecciona trabajos elegibles (alcance, autorización, anticipo y capacidad) y separa no elegibles; I solo segmento autorizado; K pruebas de horarios dentro de lo aprobado; H termina según plan; 2) `[S E/A] plan-implementacion-piloto` como referencia; `[D E/A] code_run`/`code_await` con claim, checkpoint, recibo por elemento y reconciliación de inciertos; 3) `[C A] llm_generate` `production-status@v1` → `ProductionStatus{asOf, engagements[{engagementRef, state, receipts[], partial, blockedRefs[], nearAcceptance:boolean?, followedUp:boolean?, unknowns[]}]}`; 4) `[P E] save_artifact` resultados actuales.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A).
- **Capacidades:** tareas/runtime nativos (E), `code_run`/`code_await` (E), worker (E), `files.ts` (E).
- **GAP:** `ProductionStatus`; anticipo no acreditado; acceso no concedido; recibo incierto no se reintenta ciego.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Task Planner estado por encargo; LAIA registra recibos confirmados.

## P-10-8 · Proponer capacidad permanente
- **Objetivo:** decisión de inversión presentando patrón y coste de implementación al fundador.
- **Cadena:** 1) `[L E]` `TestSuiteCandidate`, `GuideConsolidation`, `ComponentPattern`, `ProductionEconomy`, `CapacityConstraints` y `CapacityObserved` (condicionales); `[D A]` evalúa patrón con evidencia repetida y coste de hacerlo permanente (implementación, mantenimiento, riesgo); separa comprobado de estimado; 2) `[C A] llm_generate` `permanent-capability@v1` → `PermanentCapability{proposalRef, patternRef, evidenceRefs[], implementationCostEstimate?, maintenanceCost?, currency?, effortEstimate?, risks[], alternatives[], reversible, decisionNeeded, reviewRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a Alfonso y fundador; sin registrar capacidad ni programar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E); sin registro de capacidad nueva; coste de implementación sin commit.
- **GAP:** `PermanentCapability`; patrón con un solo uso; coste de mantenimiento ausente; evaluación D10 y corte LAIA; propuesta D11 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, fundador y LAIA; Documentos con fuentes; decisión humana explícita.

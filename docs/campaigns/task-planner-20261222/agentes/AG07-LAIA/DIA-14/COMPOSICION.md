# LAIA — descomposición técnica granular D14

Ventana D14 (08:00–16:50), ocho sprints originales. Fuente [DIA-14 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-14.md), storytelling `agntiapro-tenant@fc55e715.../08-LAIA/DIA-14.md` y dirección D14 (una empresa en marcha; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias. LAIA consulta en solo lectura y no crea dependencia obligatoria.

## L-14-1 · 08:00–08:50 · Mantener actividad y compromisos
- **Objetivo:** operación actual con responsables, fuentes, estado, dependencias y decisiones requeridas.
- **Cadena:** 1) `[L E]` runtime (E, solo lectura de estado), PG, tareas nativas, `/api/agenda` y `CommitmentStatus` (condicionales); `[D A]` N inicia con anticipo cobrado; M con saldo pagado; Pedro atiende compromisos anteriores; O–R en negociación o exploración; las agendas siguen activas; distingue hipótesis, decisión y resultado; 2) `[C A] llm_generate` `operation-pulse@v1` → `OperationPulse{pulseRef, asOf, items[{ref, owner, sourceRefs[], state, dependencies[], nextStep, decisionNeeded?}], blocked[], unknowns[]}`; 3) `[P E] save_artifact` pulso; sin duplicar tareas ni comprometer recursos.
- **SOPs nativos:** `plan-implementacion-piloto` (E) seguimiento; `revisar-pipeline` (E) patrón.
- **Capacidades:** runtime (E, lectura), PG (E), tareas nativas (E), `/api/agenda` (E).
- **GAP:** `OperationPulse`; tarea duplicada; compromiso sin fuente; dependencia omitida.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos, Pedro y Antonio; Agenda con estado; bitácora cada 10 min con `cutRef` y `factRefs[]` (N/A).

## L-14-2 · 09:00–09:50 · Reconstruir resultados de quincena
- **Objetivo:** cronología real de resultados de la quincena desde registros y recibos.
- **Cadena:** 1) `[L E]` PG, recibos, `OperationPulse`, `WindowBalance`, `EngineeringBalance`, `MarketingBalance`, `CommunityBalance`, `FinanceBalance` y `DocumentaryBalance` (condicionales); `[D A]` por frente y elemento: hecho registrado, estado y evidencia; lo no registrado no se cuenta; separa resultado verificado de previsión y pendiente; 2) `[C A] llm_generate` `quarter-rebuild@v1` → `QuarterRebuild{rebuildRef, windowRef, items[{ref, area, at, state, sourceRefs[], evidenceRefs[]}], verified[], pending[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, Alfonso y responsables; sin inventar resultados.
- **SOPs nativos:** `resumen-negocio` (E) formato; `revisar-pipeline` (E) patrón.
- **Capacidades:** PG (E), recibos runtime (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `QuarterRebuild`; previsión como resultado; hecho sin recibo; frente omitido.
- **Handoffs/UX/bitácora:** a fundador, Alfonso y responsables; Documentos con cronología; bitácora con `factRefs[]`.

## L-14-3 · 10:00–10:50 · Contrastar resultados comerciales y económicos
- **Objetivo:** balance acreditado contrastando resultados comerciales y económicos con Marcos y Antonio.
- **Cadena:** 1) `[L E]` Marcos, Antonio, PG, `WindowBalance`, `FinanceBalance`, `CoherenceCheck` y `PaymentRecord` (condicionales); `[D A]` cruza por encargo en decimal con moneda; N anticipo cobrado; M saldo cobrado; O–R en cartera sin ingreso verificado; oportunidad, aceptación y cobro separados; discrepancia abierta visible; 2) `[C A] llm_generate` `commercial-economic-balance@v1` → `CommercialEconomicBalance{balanceRef, asOf, currency, facts[], verified[], forecasts[], discrepancies[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos, Antonio, Alfonso y fundador; sin decidir recursos.
- **SOPs nativos:** `conciliacion-mensual` (E/A) exactitud; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `files.ts` (E), `query_business` (E).
- **GAP:** `CommercialEconomicBalance`; cartera como ingreso; cobro como contribución; discrepancia oculta.
- **Handoffs/UX/bitácora:** a Marcos, Antonio, Alfonso y fundador; Documentos con fecha de corte; LAIA no calcula cifras financieras propias.

## L-14-4 · 11:00–11:50 · Contrastar producción y demanda
- **Objetivo:** balance con cobertura contrastando producción y demanda con Pedro, Ana y Carla.
- **Cadena:** 1) `[L E]` Pedro, Ana, Carla, tareas nativas, `DeliveryStatus`, `CapacityMeasure`, `DemandActivity` y `CommunityStatus` (condicionales); `[D A]` por frente: N en producción, M y L con seguimiento, demandas activas y conversaciones vigentes; O–R en cartera; capacidad medida separada de compromiso previsto; sin inventar interacción; 2) `[C A] llm_generate` `production-demand-balance@v1` → `ProductionDemandBalance{balanceRef, asOf, production[{ref, state, evidenceRefs[]}], demand[{ref, state, evidenceRefs[]}], capacity[{metricRef, value, unit, basis}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro, Ana, Carla, Alfonso y fundador; sin reservar capacidad.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** tareas nativas (E), PG (E), `files.ts` (E).
- **GAP:** `ProductionDemandBalance`; demanda como entrega; capacidad sin denominador; estado desactualizado.
- **Handoffs/UX/bitácora:** a Pedro, Ana, Carla, Alfonso y fundador; Documentos con estado; LAIA separa producción de demanda.

## L-14-5 · 12:00–12:50 · Consolidar aprendizaje y errores
- **Objetivo:** memoria revisable de aprendizajes y errores con fuente y responsable.
- **Cadena:** 1) `[L E]` Juan, RAG, `PatrimonyInventory`, `PracticeValidation`, `QuarterRebuild` y `CollaborationReview` (condicionales); `[D A]` cada aprendizaje requiere fuente o recibo; errores se registran con causa y corrección propuesta; separa práctica validada de propuesta; excluye culpa sin evidencia; 2) `[C A] llm_generate` `learning-errors@v1` → `LearningErrors{memoryRef, asOf, learnings[{learningRef, statement, sourceRefs[], state}], errors[{errorRef, cause, impact, correction, evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan, Alfonso y responsables; sin consolidar como memoria canónica.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) no aplica.
- **Capacidades:** RAG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `LearningErrors`; aprendizaje sin fuente; error omitido; culpa sin evidencia.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y responsables; Documentos con fuentes; LAIA registra memoria revisable.

## L-14-6 · 13:00–13:50 · Evaluar colaboración y dependencias
- **Objetivo:** contribuciones comprobables y dependencias abiertas entre profesionales.
- **Cadena:** 1) `[L E]` tareas nativas, PG, handoffs, `CollaborationReview`, `TeamContributions` y `CoherenceCheck` (condicionales); `[D A]` por handoff: emisor, receptor, referencia, estado y criterio; un handoff planificado no es realizado; dependencias abiertas con responsable sugerido; LAIA no es cuello de botella obligatorio; 2) `[C A] llm_generate` `collaboration-dependencies@v1` → `CollaborationDependencies{reviewRef, asOf, contributions[{from, to, ref, artifactRef?, status, evidenceRefs[]}], openDependencies[{depRef, description, ownerSuggestion, blocking, reversible}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Alfonso, fundador y responsables; sin resolver dependencias por cuenta propia.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `plan-implementacion-piloto` (E) pasos.
- **Capacidades:** tareas nativas (E), PG (E), `files.ts` (E).
- **GAP:** `CollaborationDependencies`; handoff planificado como hecho; dependencia sin responsable; contribución sin fuente.
- **Handoffs/UX/bitácora:** a Alfonso, fundador y responsables; Documentos con estado; `decisionNeeded` explícito.

## L-14-7 · 15:00–15:50 · Presentar balance y alternativas al fundador
- **Objetivo:** informe verificable y alternativas para decidir sin sustituir al fundador.
- **Cadena:** 1) `[L E]` `QuarterRebuild`, `CommercialEconomicBalance`, `ProductionDemandBalance`, `LearningErrors` y `CollaborationDependencies` (condicionales); `[D A]` ordena alternativas por evidencia, liquidez, capacidad y reversibilidad; separa hecho verificado, previsión y pendiente; N en producción, M y L con seguimiento, O–R en cartera; ninguna alternativa se aprueba; 2) `[C A] llm_generate` `balance-alternatives@v1` → `BalanceAlternatives{alternativesRef, windowRef, facts[], verified[], alternatives[{alternativeRef, summary, consequences[], costRefs[], risks[], evidenceRefs[], reversible}], pendingDecisions[], decisionNeeded, humanDecisionRef?, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, Alfonso y responsables; decisión humana con registro real.
- **SOPs nativos:** `resumen-negocio` (E/A) formato; `plan-implementacion-piloto` (E) transición.
- **Capacidades:** `save_artifact` (E), PG (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `BalanceAlternatives`; alternativa sin coste; decisión atribuida sin registro; previsión como hecho.
- **Handoffs/UX/bitácora:** a fundador, Alfonso y responsables; Documentos con versión; `decisionNeeded` explícito.

## L-14-8 · 16:00–16:50 · Abrir siguiente etapa sin detener empresa
- **Objetivo:** horizonte compartido para la siguiente etapa sin cerrar cartera ni detener la operación.
- **Cadena:** 1) `[L E]` tareas nativas, runtime (E, solo lectura de estado), `BalanceAlternatives`, `NextStagePlan`, `NextStageOperations`, `NextWavePlan`, `NextCommunityWave`, `NextWindowScenarios` y `DocumentaryContinuity` (condicionales); `[D A]` integra prioridades, riesgos y bloqueos; N permanece en producción; O, P, Q y R en cartera; J exploratoria; clientes entregados conservan seguimiento; distingue compromiso firme de ambición; 2) `[C A] llm_generate` `shared-horizon@v1` → `SharedHorizon{horizonRef, windowRef, firmCommitments[], openConversations[{ref, state, nextStep}], priorities[{priorityRef, summary, basis, capacityNote}], risks[], pendingDecisions[], decisionNeeded, humanDecisionRef?, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, Alfonso y responsables; sin activar nada.
- **SOPs nativos:** `resumen-negocio` (E) formato; `plan-implementacion-piloto` (E) transición.
- **Capacidades:** tareas nativas (E), runtime (E, lectura), `save_artifact` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `SharedHorizon`; cartera cerrada por calendario; ambición como compromiso; decisión sin `humanDecisionRef`.
- **Handoffs/UX/bitácora:** a fundador, Alfonso y responsables; `decisionNeeded` explícito; LAIA no decide ni activa nada.

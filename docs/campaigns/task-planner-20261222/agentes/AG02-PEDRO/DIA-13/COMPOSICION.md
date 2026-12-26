# Pedro — descomposición técnica granular D13

Ventana D13 (08:00–16:50), ocho sprints originales. Fuente [DIA-13 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-13.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-13.md` y dirección D13 (caja y cartera futura; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias.

## P-13-1 · 08:00–08:50 · Revisar entregas próximas
- **Objetivo:** agenda real de compromisos, pruebas y accesos pendientes.
- **Cadena:** 1) `[L E]` PG, tareas nativas, `AgendaCheck`, `CommitmentStatus` y `DeliveryStatus` (condicionales); `[D A]` por compromiso: estado, pruebas pendientes, accesos y dependencias; lo no verificado queda `pendiente`; sin asumir accesos concedidos; 2) `[C A] llm_generate` `upcoming-delivery@v1` → `UpcomingDelivery{agendaRef, asOf, items[{ref, state, testsPending[], accessRefs[], dependsOn[], nextStep, evidenceRefs[]}], blocked[], unknowns[]}`; 3) `[P E] save_artifact` agenda real; sin iniciar trabajo no autorizado.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) seguimiento; `revisar-pipeline` (E) no aplica.
- **Capacidades:** PG (E), tareas nativas (E), `files.ts` (E).
- **GAP:** `UpcomingDelivery`; acceso supuesto; prueba pendiente omitida; compromiso sin responsable.
- **Handoffs/UX/bitácora:** a Marcos, LAIA y Antonio; Agenda/Tareas con estado; LAIA registra bloqueo de acceso.

## P-13-2 · 09:00–09:50 · Revisar mantenimiento
- **Objetivo:** pendientes por cliente con necesidades acordadas y riesgos de continuidad.
- **Cadena:** 1) `[L E]` Files, RAG, `CommitmentStatus`, `DeliveryStatus`, `MaintenanceNote` y `ReworkMeasure` (condicionales); `[D A]` por cliente y encargo: necesidad acordada, mantenimiento prometido, coste recurrente y riesgo de continuidad; separa lo acordado de lo sugerido; 2) `[C A] llm_generate` `maintenance-item@v1` → `MaintenanceItem{itemRef, engagementRef, agreedNeed, maintenanceScope, recurringCostRef?, risks[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio y LAIA; sin ampliar alcance ni comprometer horas.
- **SOPs nativos:** `plan-implementacion-piloto` (E) límites; `resumen-negocio` (E) no aplica.
- **Capacidades:** `files.ts` (E), RAG (E), PG (E).
- **GAP:** `MaintenanceItem`; mantenimiento no acordado; riesgo de continuidad sin evidencia; coste recurrente inventado.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y LAIA; Documentos con estado; LAIA separa mantenimiento de nuevo encargo.

## P-13-3 · 10:00–10:50 · Contrastar cartera futura
- **Objetivo:** demanda condicionada leyendo oportunidades maduras de Marcos sin asumir contratación.
- **Cadena:** 1) `[L E]` PG, `PriorityPortfolio`, `RenewalOption`, `ViabilityMap` y `CapabilityStatus` (condicionales); `[D A]` cruza cada oportunidad madura (M iniciado, L en pruebas, N en negociación, O y P en propuesta, Q y R exploratorias) con capacidad demostrada; sin pago ni aceptación no hay trabajo comprometido; 2) `[C A] llm_generate` `demand-forecast@v1` → `DemandForecast{forecastRef, asOf, items[{ref, stage, capabilityState, capacityNeeded, prerequisite, conditional:true}], constraints[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos y LAIA; sin reservar capacidad por oportunidad no contratada.
- **SOPs nativos:** `revisar-pipeline` (E/A) estado; `plan-implementacion-piloto` (E) pasos.
- **Capacidades:** PG (E), `files.ts` (E), catálogo de capacidades (E solo referencia).
- **GAP:** `DemandForecast`; oportunidad contada como carga real; capacidad reservada sin contrato; etapa sin registro.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Documentos con estado; LAIA registra demanda condicionada.

## P-13-4 · 11:00–11:50 · Preparar componentes
- **Objetivo:** recursos preparados actualizando plantillas probadas y preservando versiones.
- **Cadena:** 1) `[L E]` Files, `ComponentVersion`, `ExperimentEvidence`, `PracticeCandidate` y `CapabilityStatus` (condicionales); `[D A]` solo actualiza componentes con prueba aislada reproducible; cada versión conserva hash y versión anterior; sin romper compatibilidad ni usar datos reales de clientes; 2) `[K E]` `webstudio.artifact.inspect` (E) y `branding.compile-design-tokens` (E, solo marca aprobada) si aplica; `[E] computer_command` y `code_run`/`code_await` con claim en sandbox; si falta prueba o aprobación ⇒ `blocked`; 3) `[C A] llm_generate` `component-version@v1` → `ComponentVersion{versionRef, componentId, version, hash, previousVersionRef, testEvidenceRefs[], breakingChanges[], reviewRequired:true, unknowns[]}`; 4) `[P E] save_artifact` recursos preparados; sin desplegar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `webstudio.artifact.inspect` (E), `branding.compile-design-tokens` (E), `code_run`/`code_await` (E), `vm.propuesta` (A) sandbox.
- **GAP:** `ComponentVersion`; versión anterior perdida; plantilla sin prueba; cambio incompatible oculto.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con hash y versión; LAIA registra recurso preparado, no activado.

## P-13-5 · 12:00–12:50 · Resolver limitaciones
- **Objetivo:** diagnóstico focal reproduciendo bloqueos de mayor impacto y proponiendo reparación.
- **Cadena:** 1) `[L E]` worker/`runtime` (E, solo lectura de estado), `UpcomingDelivery`, `DemandForecast` y `ComponentVersion` (condicionales); `[D A]` selecciona bloqueos por impacto comercial y capacidad; reproduce en entorno aislado con datos sintéticos; sin tocar producción ni sistemas de clientes; clave idempotente por operación; 2) `[E] computer_command` y `code_run`/`code_await` con claim y efecto gobernado en sandbox; si el recibo es incierto ⇒ reconciliar antes de repetir; 3) `[C A] llm_generate` `focal-diagnosis@v1` → `FocalDiagnosis{diagnosisRef, blockerRef, reproductionRef, synthetic:true, isolated:true, causeHypothesis, evidenceRefs[], proposedFix, risks[], approvalRequired:true, unknowns[]}`; 4) `[P E] save_artifact` diagnóstico; sin reparar producción.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; ninguno ejecuta en producción.
- **Capacidades:** `code_run`/`code_await` (E), `webstudio.artifact.inspect` (E), `vm.audit-web` (A) sandbox.
- **GAP:** `FocalDiagnosis`; bloqueo sin reproducción; reparación aplicada sin aprobación; entorno contaminado con datos reales.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Documentos con evidencia; LAIA registra bloqueo priorizado.

## P-13-6 · 13:00–13:50 · Contrastar recursos
- **Objetivo:** previsión condicionada compartiendo coste y capacidad con Antonio y LAIA.
- **Cadena:** 1) `[L E]` PG, `MaintenanceItem`, `DemandForecast`, `FocalDiagnosis`, `CapacityConstraint` y `CashPosition` (condicionales); `[D A]` calcula coste de mantenimiento y capacidad necesaria por escenario en decimal exacto con moneda; separa coste observado de supuesto; M iniciado y L en pruebas consumen capacidad real; oportunidades no contratadas no reservan; 2) `[C A] llm_generate` `resource-forecast@v1` → `ResourceForecast{forecastRef, currency, scenarios[{scenarioRef, maintenanceCost, capacityNeeded, capacityFree?, assumptions[], evidenceRefs[]}], constraints[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio, LAIA y Marcos; sin reservar recursos.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `files.ts` (E), `sales.quote.calculate` (A) solo con snapshot y aprobación.
- **GAP:** `ResourceForecast`; capacidad libre supuesta; coste de mantenimiento sin fuente; oportunidad exploratoria consumiendo capacidad.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y Marcos; Documentos con supuestos; LAIA separa capacidad medida de supuesta.

## P-13-7 · 15:00–15:50 · Continuar entregas
- **Objetivo:** resultados actuales ejecutando y comprobando encargos autorizados (M iniciado; L en pruebas; I, K y anteriores).
- **Cadena:** 1) `[L E]` runtime/worker (E, estado de tareas), `EngagementEligibility`, `AdvanceCondition`, `CommitmentStatus` y `DeliveryStatus` (condicionales); `[D A]` verifica pago y autorización antes de cada efecto: M solo tras anticipo confirmado; L solo tras saldo pagado; I y K según plan; reserva capacidad para compromisos antes que exploración; clave idempotente por operación, revisión y recurso; 2) `[E] runtime` y `code_run`/`code_await` con claim y efecto gobernado; recibo incierto ⇒ reconciliar, no reintentar a ciegas; 3) `[C A] llm_generate` `delivery-result@v1` → `DeliveryResult{resultRef, asOf, items[{engagementRef, checkedItem, state, receiptRef?, evidenceRefs[], partial:boolean}], blocked[], unknowns[]}`; 4) `[P E] save_artifact` resultados actuales; sin declarar éxito sin comprobación.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) seguimiento; `revisar-pipeline` (E) no aplica.
- **Capacidades:** runtime/worker (E), `code_run`/`code_await` (E), `transition_entity` (E) solo con aprobación.
- **GAP:** `DeliveryResult`; entrega parcial como completa; M o L sin pago confirmado; recibo incierto sin reconciliar.
- **Handoffs/UX/bitácora:** a LAIA, Marcos y Antonio; Documentos con recibos; LAIA registra cierre de L e inicio real de M.

## P-13-8 · 16:00–16:50 · Priorizar mejoras
- **Objetivo:** plan de capacidad entregando al fundador opciones por impacto comercial.
- **Cadena:** 1) `[L E]` `UpcomingDelivery`, `MaintenanceItem`, `DemandForecast`, `ComponentVersion`, `FocalDiagnosis`, `ResourceForecast` y `DeliveryResult` (condicionales); `[D A]` ordena mejoras por impacto comercial, coste, riesgo y reversibilidad; separa capacidad demostrada, pendiente y no viable; una mejora sin prueba queda condicionada; 2) `[C A] llm_generate` `capacity-plan@v1` → `CapacityPlan{planRef, windowRef, options[{optionRef, summary, impactBasis, costRefs[], riskRefs[], evidenceRefs[], reversible}], constraints[], decisionNeeded, humanDecisionRef?, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA y Marcos; ninguna decisión atribuida.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `save_artifact` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `CapacityPlan`; mejora sin prueba; decisión supuesta; impacto comercial sin base.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Marcos; Documentos con versión; `decisionNeeded` explícito.

# Pedro — descomposición técnica granular D12

Ventana D12 (08:00–16:50), ocho sprints originales. Fuente [DIA-12 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-12.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-12.md` y dirección D12 (alianzas y expansión; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; A2, I, K, L, M, N, O, P, Q y R son referencias ficticias.

## P-12-1 · 08:00–08:50 · Leer oportunidades nuevas
- **Objetivo:** mapa de viabilidad distinguiendo experiencia previa y exploración.
- **Cadena:** 1) `[L E]` Clientes, `recall_memory`/RAG, `MarketScan`, `PartnerCandidate` y `TechnicalBrief` (condicionales); `[D A]` cruza oportunidad nueva con experiencia previa del equipo; marca lo demostrado, lo adaptado y lo inexistente (`E`/`A`/`N`); sin suponer instalación; 2) `[C A] llm_generate` `viability-map@v1` → `ViabilityMap{mapRef, period, items[{ref, kind:\"sector\"|\"alianza\", need, priorExperienceRefs[], capabilityRefs[{capabilityId, state}], viability:\"demostrada\"|\"pendiente\"|\"no_viable\"|\"exploratoria\", unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` mapa de viabilidad; sin promesa técnica.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `investigar-leads` (E) no aplica.
- **Capacidades:** RAG (E), `clientes.case.read` (E, binding), `files.ts` (E).
- **GAP:** `ViabilityMap`; capacidad supuesta; experiencia reciente como demostrada; ámbito de clientes no autorizado.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con estado; LAIA separa exploración de capacidad demostrada.

## P-12-2 · 09:00–09:50 · Seleccionar hipótesis técnica
- **Objetivo:** experimento candidato delimitando problema y resultado observable.
- **Cadena:** 1) `[L E]` Files, tareas nativas, `ViabilityMap` y `MarketHypothesis` (condicionales); `[D A]` exige problema acotado, resultado observable y criterio de falsación; si no hay resultado medible no es hipótesis; sin datos reales de clientes; 2) `[C A] llm_generate` `technical-hypothesis@v1` → `TechnicalHypothesis{hypothesisRef, problem, observableOutcome, metric, assumptions[], falsificationCriteria[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` experimento candidato; sin compromiso de entrega.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) patrón; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), tareas nativas (E), `save_artifact` (E).
- **GAP:** `TechnicalHypothesis`; resultado no observable; métrica sin método; dato real filtrado.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con versión; LAIA registra hipótesis no resultado.

## P-12-3 · 10:00–10:50 · Probar en privado
- **Objetivo:** evidencia experimental construyendo prueba aislada sin datos ni sistemas ajenos.
- **Cadena:** 1) `[L E]` `TechnicalHypothesis`, `EducationalDemo` y `files.ts` (condicionales); `[D A]` exige entorno aislado, datos sintéticos y ausencia de sistemas de clientes o producción; clave idempotente por operación, revisión y recurso; concurrencia acotada; 2) `[K E/A]` `webstudio.audit.html` sobre `web_artifact` aprobado (límite 32768) y `webstudio.artifact.inspect`; `[E] computer_command` y `code_run`/`code_await` con claim y efecto gobernado en sandbox; si falta aprobación o aislamiento ⇒ `blocked`; 3) `[C A] llm_generate` `experiment-evidence@v1` → `ExperimentEvidence{evidenceRef, hypothesisRef, runRef, synthetic:true, isolated:true, outputs[{outputRef, hash, check, pass}], limits[], unknowns[]}`; 4) `[P E] save_artifact` evidencia experimental; sin tocar producción.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; ninguno ejecuta en producción.
- **Capacidades:** `webstudio.audit.html` (E), `webstudio.artifact.inspect` (E), `code_run`/`code_await` (E), `vm.audit-web` (A) sandbox.
- **GAP:** `ExperimentEvidence`; prueba con dato real; sistema ajeno tocado; recibo incierto sin reconciliar.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Documentos con hash y estado; LAIA separa prueba aislada de entrega.

## P-12-4 · 11:00–11:50 · Evaluar integraciones
- **Objetivo:** matriz de compatibilidad contrastando contratos y dependencias sin activar proveedores.
- **Cadena:** 1) `[L E]` conectores/Composio (E condicionales) y registro de capacidades (E) solo lectura de contratos y scopes; `[D A]` por integración: contrato, scope, identidad, recibo y límite; verifica disponibilidad sin invocar proveedor; proveedor no verificado queda `desconocido`; 2) `[C A] llm_generate` `compatibility-matrix@v1` → `CompatibilityMatrix{matrixRef, hypothesisRef, integrations[{providerRef, contractRef, scopeRefs[], identityVerified:boolean, receiptSupport:boolean, state:\"compatible\"|\"pendiente\"|\"no_compatible\"|\"desconocido\", unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` matriz de compatibilidad; sin conectar ni activar nada.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica a integraciones; `auditar-web-lead` (E) no aplica.
- **Capacidades:** conectores Gmail/WhatsApp/Calendar/Drive/Resend/Composio (E condicionales, scope e identidad no asumidos), registro de capacidades (E).
- **GAP:** `CompatibilityMatrix`; scope supuesto; proveedor tomado como activo; contrato desactualizado.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Documentos con estado; LAIA registra dependencia no activada.

## P-12-5 · 12:00–12:50 · Estimar sostenibilidad
- **Objetivo:** escenarios de sostenibilidad consultando costes y mantenimiento con Antonio.
- **Cadena:** 1) `[L E]` PG, `ExperimentEvidence`, `ServiceConcept` y `EconomicScenario` (condicionales); `[D A]` coste de mantenimiento por escenario con decimal exacto y moneda; separa coste único de recurrente; supuestos explícitos; 2) `[C A] llm_generate` `sustainability-scenario@v1` → `SustainabilityScenario{scenarioRef, conceptRef, currency, oneOffCost, recurringCost, maintenanceNeeds[], capacityNotes[], assumptions[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio y LAIA; sin coste inventado.
- **SOPs nativos:** `resumen-negocio` (E) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `files.ts` (E), `sales.quote.calculate` (A) solo con snapshot y aprobación.
- **GAP:** `SustainabilityScenario`; mantenimiento no estimado; coste supuesto como observado; capacidad sin medir.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y LAIA; Documentos con supuestos; LAIA separa escenario de compromiso.

## P-12-6 · 13:00–13:50 · Presentar opciones
- **Objetivo:** dossier de decisión con límites y decisión requerida para fundador y LAIA.
- **Cadena:** 1) `[L E]` `ViabilityMap`, `TechnicalHypothesis`, `ExperimentEvidence`, `CompatibilityMatrix` y `SustainabilityScenario` (condicionales); `[D A]` por opción: capacidad demostrada, límite, dependencia y coste; opción no viable se conserva como descartada con motivo; sin opción sin evidencia; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}` y `DecisionDossier{dossierRef, windowRef, options[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador y LAIA; sin decisión atribuida.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) patrón de alcance; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `save_artifact` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `DecisionDossier`; capacidad pendiente presentada como demostrada; decisión supuesta; límite omitido.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Marcos; Documentos con versión; `decisionNeeded` explícito.

## P-12-7 · 15:00–15:50 · Mantener compromisos
- **Objetivo:** continuidad reservando recursos para encargos existentes y ejecutando elegibles (L listo para pruebas, A2, I, K).
- **Cadena:** 1) `[L E]` runtime/worker (E) estado de tareas, `EngagementEligibility`, `AdvanceCondition` y `DeliveryStatus` (condicionales); `[D A]` verifica pago y autorización: L con anticipo registrado queda listo para pruebas; A2 e I con saldo pagado siguen su plan; K en curso; reserva capacidad para compromisos antes de exploración; clave idempotente; 2) `[C A] llm_generate` `commitment-status@v1` → `CommitmentStatus{statusRef, engagements[{engagementRef, state, testsReady:boolean, reservedCapacity, evidenceRefs[], blockedBy?}], partial:boolean, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA y Marcos; sin tocar producción.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) seguimiento; `revisar-pipeline` (E) no aplica.
- **Capacidades:** runtime/worker (E), `code_run`/`code_await` (E, efecto gobernado con claim), tareas nativas (E).
- **GAP:** `CommitmentStatus`; recursos de exploración sobre compromisos; L sin pago confirmado; estado parcial como entrega.
- **Handoffs/UX/bitácora:** a LAIA, Marcos y Antonio; Documentos con estado; LAIA registra cierre de L y compromisos activos.

## P-12-8 · 16:00–16:50 · Informar a Marcos
- **Objetivo:** oferta condicionada distinguiendo capacidad demostrada, pendiente y no viable.
- **Cadena:** 1) `[L E]` Files, RAG, `ExperimentEvidence`, `CompatibilityMatrix`, `ViabilityMap` y `CommitmentStatus` (condicionales); `[D A]` clasifica cada capacidad en `demostrada` (prueba aislada reproducible), `pendiente` (requiere integración o aprobación) o `no_viable` (descartada con motivo); sin prueba no es demostrada; 2) `[C A] llm_generate` `capability-status@v1` → `CapabilityStatus{statusRef, conceptRef, items[{capabilityId, state:\"demostrada\"|\"pendiente\"|\"no_viable\", evidenceRefs[], limits[], dependencyRefs[]}], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos y LAIA; oferta condicionada, sin compromiso de plazo.
- **SOPs nativos:** `auditar-web-lead` (E) no aplica; `plan-implementacion-piloto` (E/A) límites.
- **Capacidades:** `files.ts` (E), RAG (E), catálogo de capacidades (E solo referencia).
- **GAP:** `CapabilityStatus`; prueba aislada como producto; pendiente ofertado como disponible; no viable sin motivo.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con estado; LAIA marca qué se puede ofertar condicionado.

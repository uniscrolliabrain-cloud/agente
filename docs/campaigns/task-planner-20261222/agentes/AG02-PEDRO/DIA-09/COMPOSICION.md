# Pedro — descomposición técnica granular D09

Ventana D09 (08:00–16:50), ocho sprints originales. Fuente [DIA-09 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-09.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-09.md` y dirección D09. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, sistemas de cliente, pruebas intrusivas y proveedores. G, H, I, K son hipótesis narrativas.

## P-09-1 · Mapear recorrido cliente
- **Objetivo:** mapa de proceso relacionando consulta, reserva, confirmación y repetición con datos autorizados.
- **Cadena:** 1) `[L E] query_business`/`recall_memory` sobre `ProblemMap`, `BookingPaymentFlow`, `BookingTemplate`, `AfterHoursDemo` y datos autorizados del cliente (condicionales); `[D A]` modela el recorrido: consulta → reserva → confirmación → recordatorio → repetición/cancelación; separa observado de supuesto; datos no autorizados se excluyen; 2) `[C A] llm_generate` `customer-journey@v1` → `CustomerJourney{clientRef?, steps[{stepRef, channel, evidenceRefs[], observed:boolean, frictionRefs[], dependencyRefs[], unknowns[]}], gaps[], assumptions[]}`; 3) `[P E] save_artifact` mapa de proceso; sin dato autorizado no se modela el paso.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `auditar-web-lead` no.
- **Capacidades:** RAG (E), `files.ts` (E), `clientes.case.read` (E, binding).
- **GAP:** `CustomerJourney`; datos de cliente no disponibles; paso sin evidencia; privacidad.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con fuentes; LAIA separa recorrido de oferta.

## P-09-2 · Detectar fricción landing
- **Objetivo:** diagnóstico de fricción inspeccionando recorrido móvil y contacto público.
- **Cadena:** 1) `[L E] read_web`/artefacto público y `LandingTest`, `LandingAudit`, `PerformanceDiagnosis` y `webstudio.artifact.inspect` sobre artefacto aprobado (condicionales); `[D A]` comprobaciones deterministas de HTML público (tamaño, CTA visible, formulario, enlace de contacto, errores visibles); sin carga, sin sondeo de auth ni pruebas intrusivas; 2) `[C A] llm_generate` `landing-friction@v1` → `LandingFriction{landingRef, version, checksRefs[], frictionFindings[{findingRef, observation, evidenceRef, severity, hypothesis:boolean}], limits[], unknowns[]}`; 3) `[P E] save_artifact` diagnóstico; móvil real no medido ⇒ `unknown`.
- **SOPs nativos:** `auditar-web-lead` (E/A) solo lectura pública.
- **Capacidades:** `read_web` (E), `vm.audit-web` (E), `webstudio.artifact.inspect` (E/A), `files.ts` (E).
- **GAP:** `LandingFriction`; rendimiento móvil real no disponible; web sin artefacto aprobado; hallazgo sin prueba.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Juan; Documentos con evidencia y límites; LAIA registra diagnóstico.

## P-09-3 · Diseñar intervención mínima
- **Objetivo:** opción mínima seleccionando cambio suficiente y criterio de aceptación.
- **Cadena:** 1) `[L E]` `CustomerJourney`, `LandingFriction`, `ProcessDiagnosis`, `ScopeLimit` y `AcceptancePlan` (condicionales); `[D A]` elige el cambio más pequeño que resuelve la fricción documentada, con criterio de aceptación observable y reversión; 2) `[C A] llm_generate` `minimal-intervention@v1` → `MinimalIntervention{clientRef?, interventionRef, frictionRefs[], changeSpec, acceptanceCriteria[], exclusions[], effortEstimate?, rollbackPlan, dependencies[], limitations[], unknowns[]}`; 3) `[P E] save_artifact` opción mínima; sin ampliar contrato vigente.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) plan mínimo y rollback.
- **Capacidades:** `files.ts` (E), `webstudio.artifact.inspect` (E/A); sin editar sistemas reales.
- **GAP:** `MinimalIntervention`; criterio no observable; fricción sin evidencia; dependencia de acceso.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Juan; Documentos con versión; LAIA registra opción.

## P-09-4 · Diseñar recorrido ampliado
- **Objetivo:** opción ampliada componiendo módulos y dependencias sin ampliar contrato vigente.
- **Cadena:** 1) `[L E]` `MinimalIntervention`, `BookingTemplate`, `Calendar`, `ventas`/`sales.quote.calculate` (solo referencia) y `EngagementEligibility`/`ScopeLimit` (condicionales); `[D A]` compone módulos (reservas, recordatorios, seguimiento, alertas) con dependencias y permisos necesarios; no modifica contrato vigente; 2) `[C A] llm_generate` `expanded-journey@v1` → `ExpandedJourney{clientRef?, optionRef, modules[{moduleRef, purpose, dependsOn[], permissionNeeded, effortEstimate?, acceptanceCriteria[], status:"comprobado"|"propuesta"|"bloqueado"}], contractImpact:"ninguno"|"requiere_aprobacion", risks[], limitations[], unknowns[]}`; 3) `[P E] save_artifact` opción ampliada; `runtime`/Calendar (E condicional) no se tocan.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `agendar-discovery-call` (E/A) propuesta si aplica.
- **Capacidades:** tareas/runtime nativos (E), `prepare_event` (E), Calendar (E condicional), `files.ts` (E).
- **GAP:** `ExpandedJourney`; módulo no comprobado; contrato vigente afectado; permiso pendiente.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Alfonso; Documentos con dependencias; decisión humana si hay cambio de contrato.

## P-09-5 · Preparar demostración integral
- **Objetivo:** demo privada simulando flujo completo con datos ficticios identificados (K y opciones ampliadas).
- **Cadena:** 1) `[L E]` `ExpandedJourney`, `SectorDemo`, `BookingTemplate`, `AfterHoursDemo` y `UsageRights` (condicionales); `[D A]` verifica datos ficticios etiquetados, ausencia de datos reales y cobertura del flujo completo (consulta, reserva, confirmación, error, cancelación); 2) `[D E/A] code_run`/`code_await` en sandbox con claim para recorrer el flujo y capturar salida; `[C A] llm_generate` `integral-demo@v1` → `IntegralDemo{demoRef, version, clientRef?, syntheticData:true, steps[{stepRef, input, expectedBehavior, outputRef, pass:boolean, limitations[]}], mediaRefs[], rightsRefs[], private:true, reviewState, unknowns[]}`; 3) `[K A] video_preview` 1.1.0, `webstudio.artifact.inspect` (E/A), `vm.audit-web` (E); IAMotion (N/A) no asumido; 4) `[P E] save_artifact` demo privada; sin publicar ni prometer producto.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `agendar-discovery-call` (E/A) patrón de flujo.
- **Capacidades:** `code_run`/`code_await` (E), `webstudio.artifact.inspect` (E/A), `video_preview` 1.1.0 (A), `files.ts` (E).
- **GAP:** `IntegralDemo`; IAMotion sin contrato observado; dato ficticio filtrado; demo privada sin validar con cliente.
- **Handoffs/UX/bitácora:** a Marcos y Alfonso; Documentos privado con versión; LAIA registra demo, no producto.

## P-09-6 · Contrastar economía
- **Objetivo:** alternativas económicas comparando alcance, coste y riesgo con Antonio.
- **Cadena:** 1) `[L E]` `MinimalIntervention`, `ExpandedJourney`, `IntegralDemo`, `UnitCost`, `ServiceContribution` y recibos reales (condicionales); `[D A]` estima esfuerzo y coste por opción con aritmética exacta y moneda; lo no medido ⇒ `unknown`; la contribución final es de Antonio; 2) `[C A] llm_generate` `option-economics@v1` → `OptionEconomics{clientRef?, options[{optionRef, effortEstimate?, costEstimate?, currency?, evidenceRefs[], risks[], maintenanceRefs[], assumptions[], unknowns[]}], comparisonBasis, limits[]}`; 3) `[P E] save_artifact` alternativas económicas; coste no es precio.
- **SOPs nativos:** `plan-implementacion-piloto` (E) esfuerzo; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar; `sales.quote.calculate` (A) solo referencia.
- **GAP:** `OptionEconomics`; esfuerzo no medido; coste de mantenimiento ausente; moneda explícita.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y LAIA; Documentos con método; decisión humana explícita.

## P-09-7 · Entregar opciones a Marcos
- **Objetivo:** brief técnico documentando exclusiones y requisitos para la propuesta modular.
- **Cadena:** 1) `[L E]` `MinimalIntervention`, `ExpandedJourney`, `IntegralDemo`, `OptionEconomics`, `TechnicalDossier` y `ScopeLimit` (condicionales); `[D A]` consolida opciones, exclusiones, requisitos, dependencias y evidencias; separa comprobado de propuesto; 2) `[C A] llm_generate` `technical-brief@v1` → `TechnicalBrief{briefRef, options[{optionRef, scope, exclusions[], prerequisites[], evidenceRefs[], limits[], effortEstimate?, status}], dependencyRefs[], openQuestions[], unknowns[], reviewRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos y LAIA; sin prometer disponibilidad.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E), tareas/runtime nativos (E); sin registro de capacidad nueva.
- **GAP:** `TechnicalBrief`; opción sin evidencia; requisito no confirmado; dependencia de acceso.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Juan; Documentos con versión; LAIA registra brief.

## P-09-8 · Sostener reparaciones
- **Objetivo:** entregas reales continuando trabajos sencillos autorizados en paralelo (G, H, I).
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `ProductionStatus`, `EngagementEligibility`, `ImplementationPlan` aprobado y `AccessBlockers` (condicionales); `[D A]` selecciona trabajos sencillos elegibles (alcance, autorización, anticipo y capacidad) y separa complejos; no toca bloqueados; 2) `[S E/A] plan-implementacion-piloto` como referencia; `[D E/A] code_run`/`code_await` con claim, checkpoint, recibo por elemento y reconciliación de inciertos; 3) `[C A] llm_generate` `production-status@v1` → `ProductionStatus{asOf, engagements[{engagementRef, state, receipts[], partial, blockedRefs[], unknowns[]}]}`; 4) `[P E] save_artifact` entregas reales; no detener producción por ventas complejas.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A).
- **Capacidades:** tareas/runtime nativos (E), `code_run`/`code_await` (E), worker (E), `files.ts` (E).
- **GAP:** `ProductionStatus`; recibo incierto no se reintenta ciego; entrega en curso ≠ aceptada.
- **Handoffs/UX/bitácora:** a Marcos, Juan y LAIA; Task Planner estado por encargo; LAIA registra recibos confirmados.

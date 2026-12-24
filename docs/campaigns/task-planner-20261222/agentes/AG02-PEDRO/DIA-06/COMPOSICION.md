# Pedro — descomposición técnica granular D06

Ventana D06 (08:00–16:50), ocho sprints originales. Fuente [DIA-06 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-06.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-06.md` y dirección D06. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, sistemas de cliente, pruebas intrusivas y proveedores.

## P-06-1 · Leer nuevas necesidades
- **Objetivo:** mapa de problemas agrupando consultas dispersas, atención y pagos sin asumir alcance.
- **Cadena:** 1) `[L E] query_business`/RAG y `QuestionMap`, `SupportCostBreakdown`, `InboundItem` (condicionales); `[D A]` agrupa por problema, frecuencia y fuente; retira datos personales; no asume necesidad comercial; 2) `[C A] llm_generate` `problem-map@v1` → `ProblemMap{periodRef, problems[{problemRef, description, sourceRefs[], occurrences, evidenceRefs[], unknowns[], scopeAssumed:false}], gaps[]}`; 3) `[P E] save_artifact` mapa de problemas; sin diagnóstico de sistema real.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` no.
- **Capacidades:** RAG (E), `files.ts` (E), `clientes.case.read` (E, binding).
- **GAP:** `ProblemMap`; consultas dispersas sin fuente; problema sin frecuencia real; privacidad.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Carla; Documentos con fuentes; LAIA separa problema de oferta.

## P-06-2 · Explorar atención fuera de horario
- **Objetivo:** demo privada simulando respuesta, escalado y ausencia de información.
- **Cadena:** 1) `[L E]` `ProblemMap`, `FAQ` autorizada y reglas de horario del canal (condicionales); `[D A]` define escenarios: dentro de horario, fuera de horario, festivo, sin información, escalado; `[D E/A] code_run`/`code_await` en sandbox con casos sintéticos (claim, at-most-once); 2) `[C A] llm_generate` `afterhours-demo@v1` → `AfterHoursDemo{demoRef, cases[{caseRef, input, expectedBehavior, outputRef, pass:boolean, limitations[]}], rulesRefs[], unknowns[], private:true}`; 3) `[P E] save_artifact` demo privada; si falta información ⇒ respuesta "no disponible" y escalado, nunca invención; WhatsApp candidato (E condicional, no conectado); fuera de horario se prepara comunicación para el momento permitido, no se envía.
- **SOPs nativos:** `primer-contacto` (E/A) plantilla de mensaje; `follow-up-3-dias` no.
- **Capacidades:** `code_run`/`code_await` (E), runtime nativo (E), `vm.whatsapp-reply-prepare` (E) variante; WhatsApp (E condicional).
- **GAP:** `AfterHoursDemo`; canal no conectado; horario del cliente sin confirmar; festivos locales; sin envío real.
- **Handoffs/UX/bitácora:** a Marcos (demo G) y Alfonso; Documentos privado; LAIA registra demo, no atención real.

## P-06-3 · Explorar rendimiento web
- **Objetivo:** diagnóstico de rendimiento midiendo páginas públicas sin pruebas intrusivas.
- **Cadena:** 1) `[L E] read_web`/artefacto público y `vm.audit-web`/`webstudio.artifact.inspect` sobre artefacto aprobado (límite 8000/32768 caracteres); `[D A]` comprobaciones deterministas de HTML público (tamaño, recursos referenciados, redirecciones, errores visibles); sin carga, sin sondeo de auth, sin escaneo; 2) `[C A] llm_generate` `performance-diagnosis@v1` → `PerformanceDiagnosis{urlRef, checkedAt, checks[{checkRef, result, evidenceRef}], findings[], limits[], unknowns[]}`; 3) `[P E] save_artifact` diagnóstico de rendimiento; métricas de campo (Core Web Vitals) solo con fuente real.
- **SOPs nativos:** `auditar-web-lead` (E/A) solo lectura pública.
- **Capacidades:** `vm.audit-web` (E), `webstudio.artifact.inspect` (E/A), `files.ts` (E), worker (E) cola de lectura.
- **GAP:** `PerformanceDiagnosis`; métricas reales no disponibles; web sin artefacto aprobado; sin pruebas intrusivas.
- **Handoffs/UX/bitácora:** a Marcos y Juan; Documentos con evidencia y límites; LAIA registra comprobaciones.

## P-06-4 · Explorar integración de reservas y pagos
- **Objetivo:** alternativas de flujo para integración de reservas y pagos, sin cobrar ni reservar.
- **Cadena:** 1) `[L E]` `BookingTemplate`, `PaymentTerms`, `LedgerReconciliation` y límites de Calendar/pasarela (condicionales); `[D A]` modela estados reserva–pago–confirmación–cancelación–reembolso y reconciliación por id estable; no simula pago; 2) `[C A] llm_generate` `booking-payment-flow@v1` → `BookingPaymentFlow{flowRef, steps[{stepRef, system, input, output, failureHandling, idempotencyKeyRef?}], reconciliationPoints[], permissionsNeeded[], limitations[], unknowns[]}`; 3) `[P E] save_artifact` alternativas de flujo; ningún cargo ni reserva real.
- **SOPs nativos:** `agendar-discovery-call` (E/A) patrón; `conciliacion-mensual` (E) conciliación de Antonio.
- **Capacidades:** `prepare_event` (E), Calendar (E condicional), `code_run` (E) solo ensayo; pasarela no asumida.
- **GAP:** `BookingPaymentFlow`; pasarela no contratada; webhook/no-show; estados de fallo y devolución.
- **Handoffs/UX/bitácora:** a Antonio, Juan y Marcos; Documentos con permisos; LAIA no confunde diseño con cobro.

## P-06-5 · Desbloquear accesos
- **Objetivo:** bloqueos accionables separando tareas seguras de dependencias y pidiendo delegación mínima.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `AccessRequirements` y `GoogleProfileChecklist` (condicionales); `[D A]` clasifica por requisito: acceso delegado, permiso del titular, credencial, confirmación; identifica lo que puede avanzar sin acceso; 2) `[C A] llm_generate` `access-blockers@v1` → `AccessBlockers{engagementRef, blockers[{blockerRef, requirement, ownerRef, minimalScope, risk, canProceedWithout:boolean, safeWorkRefs[]}], requests[{requestRef, scope, expiry?, approvalNeeded}], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y Alfonso; nunca pide credenciales por canal inseguro.
- **SOPs nativos:** `plan-implementacion-piloto` (E) accesos delegados; `verificar-base-contacto` no.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); secretos solo en store autorizado.
- **GAP:** `AccessBlockers`; acceso permanente innecesario; sin caducidad; credencial fuera de store.
- **Handoffs/UX/bitácora:** a Juan, Marcos y Alfonso; Task Planner bloqueos; LAIA registra solicitud, no concesión.

## P-06-6 · Evaluar colaboración
- **Objetivo:** viabilidad sin compromiso de interfaces y responsabilidades con posible socio (interlocutor J ficticio).
- **Cadena:** 1) `[L E]` `AllyMap`, `ComplementarityHypothesis`, `IssueSpec` y documentación técnica del socio (condicionales); `[D A]` compara interfaces, datos, responsabilidades, seguridad y soporte; no asume integración; 2) `[C A] llm_generate` `partner-feasibility@v1` → `PartnerFeasibility{partnerRef, interfaces[], responsibilitiesProposed[], dataFlows[], securityQuestions[], effortRefs[], conditions[], viability:"alta"|"media"|"baja"|"insuficiente", unknowns[]}`; 3) `[P E] save_artifact` viabilidad sin compromiso; sin contrato ni acceso.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `auditar-web-lead` no.
- **Capacidades:** `files.ts` (E), RAG (E); sin intercambio de datos reales.
- **GAP:** `PartnerFeasibility`; documentación del socio ausente; responsabilidad de incidentes; sin acuerdo firmado.
- **Handoffs/UX/bitácora:** a Marcos, Alfonso y Juan; Documentos con condiciones; LAIA separa viabilidad de compromiso.

## P-06-7 · Mantener producción
- **Objetivo:** recibos por encargo resolviendo trabajos independientes mientras otros esperan.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `ImplementationPlan` aprobado, `AccessBlockers` y estado de encargos (condicionales); `[D A]` identifica trabajos independientes de bloqueados; no toca bloqueados sin acceso; 2) `[S E/A] plan-implementacion-piloto` como referencia de plan aprobado; `[D E/A] code_run`/`code_await` con claim, checkpoint, recibo por elemento y reconciliación de inciertos; 3) `[C A] llm_generate` `production-status@v1` → `ProductionStatus{asOf, engagements[{engagementRef, state, receipts[], partial, blockedRefs[], unknowns[]}]}`; 4) `[P E] save_artifact` recibos por encargo; fallo individual no detiene encargos independientes.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A).
- **Capacidades:** tareas/runtime nativos (E), `code_run`/`code_await` (E), `files.ts` (E).
- **GAP:** `ProductionStatus`; recibo incierto no se reintenta ciego; entrega en curso ≠ aceptada.
- **Handoffs/UX/bitácora:** a Marcos y LAIA; Task Planner estado por encargo; LAIA registra recibos confirmados.

## P-06-8 · Ampliar oferta
- **Objetivo:** dossier técnico con opciones y límites para Marcos y LAIA.
- **Cadena:** 1) `[L E]` `ProblemMap`, `AfterHoursDemo`, `PerformanceDiagnosis`, `BookingPaymentFlow`, `PartnerFeasibility` y `CapacityObserved` del día; `[D A]` agrupa por capacidad técnica, esfuerzo y límite; demo no es producto terminado; 2) `[C A] llm_generate` `technical-dossier@v1` → `TechnicalDossier{dossierRef, options[{optionRef, capability, evidenceRefs[], limits[], effortRefs[], risks[], prerequisites[], status:"demo"|"diagnostico"|"propuesta"|"bloqueado"}], unknowns[], reviewRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos y LAIA; sin prometer integración ni publicación.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E); sin registro de capacidad nueva.
- **GAP:** `TechnicalDossier`; demo tomada como entrega; dependencia de acceso; evaluación D06 y corte LAIA; propuesta D07 sin iniciar.
- **Handoffs/UX/bitácora:** a Marcos, LAIA y Alfonso; Documentos con límites; decisión humana explícita.

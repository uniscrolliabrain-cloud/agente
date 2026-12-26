# Pedro — descomposición técnica granular D05

Ventana D05 (08:00–16:50), ocho sprints originales. Fuente [DIA-05 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-05.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-05.md` y dirección D05. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, sistemas de cliente y proveedores.

## P-05-1 · Medir retrabajo
- **Objetivo:** leer tiempos y fallos reales por intervención; cuellos de botella.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `FixEvidence`, `ChangeReceipt`, recibos y horas registradas (condicionales); `[D A]` calcula retrabajo por `engagementRef` y caso con aritmética exacta; si no hay medición ⇒ `unknown`, no estimación ficticia; 2) `[C A] llm_generate` `rework-measure@v1` → `ReworkMeasure{engagementRef, cases[{caseRef, reworkMinutes?, failureRefs[], causeHypothesis?}], bottlenecks[{stage, evidenceRefs[]}], coverage, unknowns[]}`; 3) `[P E] save_artifact` cuellos de botella.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), tareas/runtime nativos (E); sin analítica nueva.
- **GAP:** `ReworkMeasure`; horas no medidas; fallo sin evidencia; causa correlacional no probada.
- **Handoffs/UX/bitácora:** a Antonio (economía) y LAIA (capacidad); Documentos con fuente y cobertura.

## P-05-2 · Extraer patrones
- **Objetivo:** comparar soluciones sin mezclar datos privados; componentes candidatos.
- **Cadena:** 1) `[L E]` `GeneralPattern`, `LearningCandidate`, `DeliveryPack` y pruebas de Pedro (condicionales); `[D A]` identifica componentes reutilizables, retira datos/secretos del cliente y comprueba derechos; 2) `[C A] llm_generate` `component-pattern@v1` → `ComponentPattern{patternRef, components[{componentRef, purpose, sourceRefs[], reusable:boolean, exclusions[]}], privacyChecks[], evidenceRefs[], reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` componentes candidatos; no sobrescribe original ni publica.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `auditar-web-lead` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin capacidad de publicación.
- **GAP:** `ComponentPattern`; fuga de dato privado; patrón sin evidencia; derecho de caso.
- **Handoffs/UX/bitácora:** a Juan (revisión) y Ana/Carla (límites); Documentos con origen y límites.

## P-05-3 · Preparar plantilla formulario
- **Objetivo:** separar configuración específica de prueba reutilizable; plantilla privada.
- **Cadena:** 1) `[L E]` `FixEvidence`, `WebEvidence` y `DemoSpec` (condicionales); `[D A]` extrae campos, validaciones, destino de prueba y manejo de error sin datos del cliente; 2) `[C A] llm_generate` `form-template@v1` → `FormTemplate{templateRef, version, fields[], validations[], destinationRef, errorCases[], evidenceCasesRefs[], preconditions[], limitations[], status:"draft"|"blocked"}`; 3) `[D E/A] code_run`/`code_await` en sandbox para prueba de recepción controlada (claim, at-most-once); 4) `[P E] save_artifact` plantilla privada; no toca sitios ajenos ni envía a terceros.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia si aplica; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `code_run`/`code_await` (E), `vm.audit-web` (E), `webstudio.artifact.inspect` (E/A), `files.ts` (E).
- **GAP:** `FormTemplate`; destino de prueba propio; sin credencial; doble envío; caso error visible.
- **Handoffs/UX/bitácora:** a Juan (patrimonio) y Marcos (venta); Documentos con versión; aprobación por Alfonso si se reutiliza.

## P-05-4 · Preparar plantilla reservas
- **Objetivo:** parametrizar horario, cancelación y destino de prueba; plantilla candidata.
- **Cadena:** 1) `[L E]` `DemoEvidence` de reservas, `MeetingProposal` y configuración autorizada (condicionales); `[D A]` parametriza horario, duración, zona `Atlantic/Canary`, cancelación, reprogramación y destino; 2) `[C A] llm_generate` `booking-template@v1` → `BookingTemplate{templateRef, version, parameters[], timezone, conflictRules[], cancellationRules[], testCases[], limitations[], status:"candidate"|"blocked"}`; 3) `[S E/A] agendar-discovery-call` (`prepare_event→save_artifact`) como pieza de propuesta; `[D E/A]` pruebas independientes con `code_run`/`code_await` y claim; 4) `[P E] save_artifact` plantilla candidata sin reservar de verdad.
- **SOPs nativos:** `agendar-discovery-call` (E/A), `plan-implementacion-piloto` (E) reversión.
- **Capacidades:** Calendar (E condicional), `prepare_event` (E), `code_run` (E).
- **GAP:** `BookingTemplate`; colisión concurrente; sin Calendar real queda `blocked`; sin datos de cliente.
- **Handoffs/UX/bitácora:** a Juan y Marcos; Documentos con casos; aprobación antes de uso.

## P-05-5 · Preparar ficha Google
- **Objetivo:** definir comprobaciones y cambios sujetos a permiso; checklist reutilizable.
- **Cadena:** 1) `[L E] read_web`/artefacto público y `vm.audit-web` (hasta 8000 chars) o `webstudio.artifact.inspect` sobre artefacto aprobado; 2) `[D A]` comprobaciones deterministas de ficha: nombre, categoría, horario, teléfono, enlaces, coherencia; 3) `[C A] llm_generate` `google-profile-checklist@v1` → `GoogleProfileChecklist{checklistRef, version, checks[{checkRef, observedRef, expected, status:"ok"|"improve"|"unknown"}], proposedChanges[], permissionRequirement, limitations[]}`; 4) `[P E] save_artifact` checklist reutilizable; cambio solo tras autorización del titular; Composio/conector (E condicional no asumido).
- **SOPs nativos:** `auditar-web-lead` (E/A) solo lectura pública; `primer-contacto` no.
- **Capacidades:** `vm.audit-web` (E), `webstudio.artifact.inspect` (E/A), Composio (E condicional); sin escritura en ficha.
- **GAP:** `GoogleProfileChecklist`; conector no asumido; datos faltantes; propuesta de cambio no aplicada.
- **Handoffs/UX/bitácora:** a Marcos (propuesta) y Juan (permiso); Documentos con versión; LAIA registra propuesta, no cambio.

## P-05-6 · Mantener entregas
- **Objetivo:** ejecutar encargos elegibles con procedimientos ya autorizados; entregas en curso.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `EngagementEligibility`, `AcceptanceRecord`/`AdvanceCondition` y `ImplementationPlan` aprobados (condicionales); 2) `[S E/A] plan-implementacion-piloto` como referencia de plan aprobado; `[D E/A]` ejecución gobernada con `code_run`/`code_await`, claim, checkpoint y reconciliación; 3) `[P E] save_artifact` `DeliveryPack` actualizado y `ChangeReceipt`/`TestReceipt` por elemento; 4) un fallo individual no detiene encargos independientes; incertidumbre no se repite a ciegas.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A); `agendar-discovery-call` (E/A) pieza si aplica.
- **Capacidades:** tareas/runtime nativos (E), `code_run`/`code_await` (E), `files.ts` (E), Calendar (E condicional).
- **GAP:** `DeliveryPack`; alcance no autorizado; registro de cambios; entrega en curso ≠ aceptada.
- **Handoffs/UX/bitácora:** a Marcos y LAIA; Task Planner estado por encargo; LAIA registra recibos.

## P-05-7 · Contrastar contribución
- **Objetivo:** compartir tiempos, coste y mantenimiento con Antonio; economía por servicio.
- **Cadena:** 1) `[L E]` `ReworkMeasure`, `EffortEstimate`, `CostBases` y recibos reales (condicionales); `[D A]` separa estimado, medido y asignado con aritmética exacta; 2) `[C A] llm_generate` `service-economics@v1` → `ServiceEconomics{serviceRef, measuredMinutes?, directCosts?, maintenanceRefs[], allocationRefs[], assumptions[], unknowns[], ownerRef}`; 3) `[P E] save_artifact` economía por servicio; coste no equivale a precio.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `sales.quote.calculate` (A) solo referencia; `vm.facturacion` (E) auxiliar.
- **GAP:** `ServiceEconomics`; medición ausente ⇒ `unknown`; coste de soporte separado; moneda explícita.
- **Handoffs/UX/bitácora:** a Antonio y LAIA; Documentos con método y fuente.

## P-05-8 · Proponer procedimiento
- **Objetivo:** documentar patrón validado y límites para Juan y fundador; SOP empresarial candidato.
- **Cadena:** 1) `[L E]` `ComponentPattern`, `FormTemplate`, `BookingTemplate`, `GoogleProfileChecklist` y pruebas validadas (condicionales); `[D A]` agrupa evidencia suficiente y separa práctica narrativa de contrato ejecutable; 2) `[C A] llm_generate` `practice-sop@v1` → `BusinessSopCandidate{sopRef, title, purpose, inputs[], outputs[], stepsNarrative[], limits[], evidenceRefs[], authorityNotes[], ownerRef, reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` + handoff a Juan y Alfonso; nunca se activa SOP ni se registra capacidad.
- **SOPs nativos:** catálogo `clientes/agntia/sops.ts` (E) referencia; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin activación ni publicación.
- **GAP:** `BusinessSopCandidate`; patrón sin validación repetible; dato privado; evaluación D05 y corte LAIA; propuesta D06 sin iniciar.
- **Handoffs/UX/bitácora:** a Juan, Alfonso y LAIA; Documentos con estado; decisión humana explícita.

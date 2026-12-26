# Pedro — descomposición técnica granular D03

Ventana D03 (08:00–16:50), ocho sprints originales. Fuente [DIA-03 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-03.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-03.md` y dirección D03. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, sistemas de cliente y proveedores.

## P-03-1 · Admitir encargos
- **Objetivo:** comprobar aceptación, anticipo confirmado por Antonio y autorización específica; encargos elegibles o bloqueados.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `AcceptanceRecord`, `AdvanceStatus` y `CommercialTerms` (condicionales); `[D A]` exige las tres condiciones: aceptación explícita, anticipo acreditado y aprobación/autorización vigente ligada a `engagementRef` y revisión; 2) `[C A] llm_generate` `engagement-admission@v1` → `EngagementEligibility{engagementRef, revision, accepted:boolean, advanceConfirmed:boolean, authorized:boolean, blockerRefs[], unknowns[]}`; 3) `[P E] save_artifact` encargos elegibles o `blocked`; ninguna condición se sustituye por promesa verbal.
- **SOPs nativos:** `plan-implementacion-piloto` (E) plan pendiente; `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** Kernel/aprobaciones (E), `clientes.case.read` (E) binding, `files.ts` (E).
- **GAP:** `EngagementEligibility`; anticipo parcial; autorización sin revisión; inicio sin aprobación prohibido.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Task Planner estado y bloqueo; LAIA registra elegibilidad con refs.

## P-03-2 · Preparar intervención
- **Objetivo:** recuperar alcance y accesos delegados; elaborar plan y reversión; plan revisable.
- **Cadena:** 1) `[L E] recall_memory`/RAG del encargo y `ScopeRevision`/`DossierReadiness`; `[D A]` verifica accesos delegados mínimos (nunca contraseñas por mensajería) y baseline requerido; 2) `[S E/A] plan-implementacion-piloto` (`recall_memory→llm_generate→save_artifact`) adaptado a `ImplementationPlan{engagementRef, revision, steps[], accessRefs[], testPlan[], rollbackRef, reviewGate, unknowns[]}`; 3) `[A A]` revisión/aprobación antes de tocar nada; `[P E] save_artifact` plan revisable.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A).
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E); sin acceso directo a sistemas de cliente.
- **GAP:** `ImplementationPlan`; acceso sin delegación formal; plan sin reversión; migraciones en días de venta deben evitarse.
- **Handoffs/UX/bitácora:** a Juan (accesos) y Marcos (alcance); Documentos con versión; aprobación nativa.

## P-03-3 · Preservar situación inicial
- **Objetivo:** capturar configuración autorizada y baseline antes de cambios; snapshot o evidencia inicial.
- **Cadena:** 1) `[L E]` lectura autorizada del estado del cliente dentro del alcance (artefactos `web_artifact`, configuración o HTML aprobado); `[L E] vm.audit-web`/`webstudio.artifact.inspect` para inspección offline si aplica; 2) `[D A]` calcula hash y versión del baseline, con fecha y fuente; 3) `[P E] save_artifact` + `files.ts` (hash, `fsync`, rename) → `BaselineSnapshot{engagementRef, scopeRef, sourceRefs[], capturedAt, digest, contentRef, limitations[], unknowns[]}`; sin cambios.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia pública; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `files.ts` (E), `vm.audit-web` (E), `webstudio.artifact.inspect` (E/A), `code_run` (E) si captura gobernada.
- **GAP:** `BaselineSnapshot`; ausencia de acceso autorizado ⇒ `blocked`; baseline sin digest no sirve de comparación.
- **Handoffs/UX/bitácora:** a Pedro mismo para reversión y a Juan (evidencia); snapshot en Documentos; LAIA registra artefacto.

## P-03-4 · Implementar citas
- **Objetivo:** componer disponibilidad, confirmación y recordatorio dentro del alcance; cambio autorizado con recibos.
- **Cadena:** 1) `[L E]` disponibilidad y configuración autorizadas; `[D A]` reglas deterministas de zona `Atlantic/Canary`, solapamiento, cancelación y recordatorio; 2) `[S E/A] agendar-discovery-call` (`prepare_event→save_artifact`) como pieza de propuesta de evento; `[K A]` Calendar solo como fuente condicional; 3) `[D E/A]` ejecución gobernada con `code_run`/`code_await` (claim, at-most-once) solo tras aprobación del plan; `[P E] save_artifact` `ChangeReceipt{caseRef, operationRef, confirmed, receiptRef?, uncertain, rollbackRef?}` por cambio; 4) incertidumbre no se reintenta a ciegas.
- **SOPs nativos:** `agendar-discovery-call` (E/A); `recordar-pago-vencido` no aplica.
- **Capacidades:** Calendar (E condicional), `prepare_event` (E), `video_preview` no.
- **GAP:** `ChangeReceipt`; reserva atómica idempotente; recordatorio duplicado; sin Calendar real queda `blocked`; no tocar sistemas de clientes sin autorización.
- **Handoffs/UX/bitácora:** a Marcos (estado) y Juan (evidencia); Documentos/Task Planner; LAIA registra recibos confirmados.

## P-03-5 · Implementar presupuestos
- **Objetivo:** aplicar seguimiento con exclusión de respuestas y deduplicación; flujo autorizado.
- **Cadena:** 1) `[L E]` configuración de hilos/estado del cliente (autorizada) y reglas de elegibilidad; `[D A]` exclusión previa de respuestas/oposición y dedupe por presupuesto/cliente; 2) `[S E/A] follow-up-3-dias` y worker `seguimiento-leads` (`followUpDraftInputSchema`, `prepareFollowUpDraft`, `followUpIdempotencyKey`, hasta tres pasos por hilo) como piezas de borrador; 3) `[D E/A]` flujo gobernado con claim y checkpoint por elemento; `[P E] save_artifact` `ChangeReceipt` y borradores bloqueados si hay respuesta; 4) `[K A] sales.quote.calculate` solo como referencia, nunca para simular aceptación.
- **SOPs nativos:** `follow-up-3-dias` (E/A), worker `seguimiento-leads` (E), `primer-contacto` (E/A) si aplica.
- **Capacidades:** `sales.quote.calculate` (A condicional), conectores (E condicionales); sin envío no autorizado.
- **GAP:** `ChangeReceipt`; respuesta que detiene recordatorio; timeout post-despacho; dedupe de exclusiones.
- **Handoffs/UX/bitácora:** a Marcos/Juan; evidencia por caso; LAIA solo registra recibo confirmado o incierto.

## P-03-6 · Probar en paralelo
- **Objetivo:** ejecutar casos de horario, repetición, error y cancelación sin terceros no autorizados; resultados por caso.
- **Cadena:** 1) `[D A]` datos sintéticos y matriz de casos; `[D E/A]` tareas nativas independientes por caso con clave idempotente, checkpoint y timeout (`code_run`/`code_await` si va al Computer); 2) `[P E] save_artifact` `DemoEvidence`/`TestReceipt` por caso (`confirmed`, `uncertain`, `evidenceRef`, `limitations[]`); 3) `[C A] llm_generate` solo resume resultados calculados; un fallo individual no detiene el lote, un efecto incierto se reconcilia.
- **SOPs nativos:** `agendar-discovery-call` (E) referencia; `auditar-web-lead` no.
- **Capacidades:** `code_run`/`code_await` (E), worker/runtime (E), `files.ts` (E).
- **GAP:** resultados por caso; doble envío; destino no autorizado; sin recibo no se afirma éxito.
- **Handoffs/UX/bitácora:** a Marcos y a LAIA; Task Planner resultado parcial; bitácora sin spam.

## P-03-7 · Preparar entrega
- **Objetivo:** generar instrucciones y evidencias; informar a Marcos de lo demostrable; paquete de entrega.
- **Cadena:** 1) `[L E]` baseline, cambios, pruebas y recibos del día (`save_artifact`, `files.ts`); 2) `[D A]` agrega `DeliveryPack{engagementRef, scopeRevision, baselineRef, changeRefs[], testRefs[], accessRefs[], acceptanceCriteria[], handoffRefs[], limitations[], pendingRefs[]}` sin duplicados; 3) `[C A] llm_generate` redacta manual breve e instrucciones solo desde evidencia; 4) `[P E] save_artifact` paquete en Documentos; entrega no es aceptación; aceptación la confirma Marcos/cliente.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) criterios; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `vm.propuesta` (A) solo borrador si aplica; sin acceso a sistemas de cliente.
- **GAP:** `DeliveryPack`; evidencias parciales; afirmar "listo" sin pruebas; límites explícitos.
- **Handoffs/UX/bitácora:** a Marcos y Juan; Documentos con versión; LAIA registra paquete y recibos.

## P-03-8 · Continuar producción
- **Objetivo:** si no hay anticipos, preparar demos privadas; si hay, atender siguiente encargo elegible; estado real y siguiente trabajo.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `EngagementEligibility` y cola de encargos; `[D A]` determina trabajo elegible y alternativas; 2) `[C A] llm_generate` `production-next@v1` → `ProductionNext{asOf, activeEngagements[], eligibleNext?, reasonRefs[], independentWorkRefs[], blockers[], unknowns[]}`; 3) `[P E] save_artifact` estado real; `[P A]` handoff/cola a Marcos y LAIA; sin inventar encargos ni anticipos.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `revisar-pipeline` no.
- **Capacidades:** tareas/runtime nativos (E); `files.ts` (E); `video_preview` (A) solo si hay demo privada.
- **GAP:** `ProductionNext`; sin anticipo no iniciar; espera artificial frente a bloqueo real; evaluación D03.
- **Handoffs/UX/bitácora:** Task Planner estado por encargo; a Alfonso/Marcos decisión pendiente; corte LAIA con cursor y sin spam.

# Pedro — descomposición técnica granular D04

Ventana D04 (08:00–16:50), ocho sprints originales. Fuente [DIA-04 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-04.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-04.md` y dirección D04. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, sistemas de cliente y proveedores.

## P-04-1 · Revisar entregables listos
- **Objetivo:** contrastar pruebas y criterios pactados antes de comunicar; lista de entregas elegibles.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `DeliveryPack`, `BaselineSnapshot`, `ChangeReceipt` y `AcceptancePlan` (condicionales); `[D A]` exige cada criterio con evidencia y recibo; entrega parcial se marca; 2) `[C A] llm_generate` `deliverables-ready@v1` → `DeliverableReadiness{engagementRef, revision, criteria[{criterionRef, evidenceRef?, confirmed:boolean|"unknown"}], gaps[], ready:boolean, unknowns[]}`; 3) `[P E] save_artifact` lista de entregas elegibles; sin evidencia no se afirma listo.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) criterios; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `webstudio.artifact.inspect` (E/A) si aplica; sin acceso a sistemas de cliente.
- **GAP:** `DeliverableReadiness`; prueba parcial; baseline ausente; alcance cambiado.
- **Handoffs/UX/bitácora:** a Marcos (comunicación) y Juan (evidencia); Documentos con estado; LAIA registra paquete, no aceptación.

## P-04-2 · Corregir fallos
- **Objetivo:** reproducir incidencias en entorno permitido y verificar regresión; correcciones con evidencia.
- **Cadena:** 1) `[L E]` evidencia de incidencia (prueba fallida, `WebEvidence`, ticket) y baseline; `[D A]` reproduce en entorno permitido con datos autorizados/sintéticos; 2) `[D E/A] code_run`/`code_await` en sandbox con claim, at-most-once y checkpoint; `[P E] save_artifact` `FixEvidence{caseRef, beforeRef, afterRef, regressionCases[], result:"confirmed"|"uncertain"|"failed", limitations[]}`; 3) `[C A] llm_generate` solo resume resultados; 4) un efecto incierto se reconcilia antes de repetir.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia si aplica; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `code_run`/`code_await` (E), worker/runtime (E), `files.ts` (E).
- **GAP:** `FixEvidence`; entorno permitido; caso no reproducible; sin tocar sistemas de clientes fuera de autorización.
- **Handoffs/UX/bitácora:** a Marcos/Juan; Documentos con evidencia; LAIA registra resultado confirmado o incierto.

## P-04-3 · Resolver formularios
- **Objetivo:** aplicar reparación autorizada y prueba de recepción controlada; resultado comprobable.
- **Cadena:** 1) `[L E]` `WebEvidence` y `ImplementationPlan` aprobados; `[L E] vm.audit-web`/`webstudio.artifact.inspect` sobre artefacto aprobado; 2) `[D A]` valida autorización de cambio y destino de prueba propio; `[D E/A] code_run`/`code_await` (claim) aplica solo el cambio autorizado; 3) `[P E] save_artifact` `TestReceipt{caseRef, destinationRef, sentAt, receivedAt?, evidenceRef, confirmed, uncertain, limitations[]}` y `ChangeReceipt`; 4) `[C A] llm_generate` solo resume; sin recibo ⇒ `incierto`, no repetir a ciegas.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia base; `webstudio.audit.html` (E/A) artefacto aprobado.
- **Capacidades:** `webstudio.*` (E/A), `vm.audit-web` (E), `code_run` (E), `files.ts` (E).
- **GAP:** `TestReceipt`/`ChangeReceipt`; formulario real de terceros prohibido; doble envío; error visible probado.
- **Handoffs/UX/bitácora:** a Marcos (prueba) y Juan (evidencia); estado comprobable; LAIA registra recibo.

## P-04-4 · Resolver contacto móvil
- **Objetivo:** verificar enlaces, accesibilidad y recorrido móvil autorizado; pruebas de recorrido.
- **Cadena:** 1) `[L E] read_web`/artefacto acreditado + `[L E] vm.audit-web` (hasta 8000 chars) o `[K E/A] webstudio.artifact.inspect`; 2) `[C A] llm_generate` `mobile-contact-findings@v1` → `MobileFindings{artifactRef, viewportCases[], findings[{kind, evidenceRef, hypothesis, proposedFix}], accessibilityNotes[], limitations[], unknowns[]}`; 3) `[D A]` pruebas deterministas en viewport/artefacto aprobado; no afirmar conversión sin métricas; 4) `[P E] save_artifact` pruebas de recorrido.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia pública.
- **Capacidades:** `vm.audit-web` (E), `webstudio.artifact.inspect` (E/A), `code_run` (E) si captura gobernada; `branding.compile-design-tokens` (A) no necesario.
- **GAP:** `MobileFindings`; artefacto no aprobado; viewport real no disponible; formulario sin envío.
- **Handoffs/UX/bitácora:** a Marcos/Ana; hallazgos con evidencia y límites; Documentos con versión.

## P-04-5 · Resolver reservas
- **Objetivo:** comprobar disponibilidad, zona y ausencia de duplicados; pruebas de reserva.
- **Cadena:** 1) `[L E]` configuración de disponibilidad y zona `Atlantic/Canary` (autorizada); `[D A]` reglas deterministas de solapamiento, offset y dedupe por caso; 2) `[S E/A] agendar-discovery-call` (`prepare_event→save_artifact`) como pieza de propuesta; `[D E/A]` ejecución gobernada con `code_run`/`code_await` y claim; 3) `[P E] save_artifact` `TestReceipt`/`DemoEvidence` por caso (éxito, colisión, cancelación, duplicado); 4) sin recibo ⇒ `incierto`; no se repite a ciegas.
- **SOPs nativos:** `agendar-discovery-call` (E/A).
- **Capacidades:** Calendar (E condicional), `prepare_event` (E), `code_run` (E).
- **GAP:** `TestReceipt`; reserva atómica idempotente; sin Calendar real queda `blocked`; zona distinta.
- **Handoffs/UX/bitácora:** a Marcos y a LAIA; estado por caso; Documentos con pruebas; solo recibo confirma cita.

## P-04-6 · Facilitar aceptación
- **Objetivo:** preparar demostración e instrucciones para revisión cliente; paquete de aceptación.
- **Cadena:** 1) `[L E]` `DeliveryPack`, `DeliverableReadiness` y pruebas (condicionales); 2) `[D A]` agrega `AcceptancePack{engagementRef, revision, criteriaRefs[], evidenceRefs[], instructionsRef, demoRef?, limitations[], pendingRefs[]}` sin duplicados; 3) `[C A] llm_generate` redacta manual breve desde evidencia; `[K A] video_preview` 1.1.0/`motion.behavior.compile` solo si hay demo privada autorizada (at-most-once, `reviewRequired`); 4) `[P E] save_artifact` paquete en Documentos; paquete ≠ aceptación; aceptación la confirma Marcos/cliente.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) criterios; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `video_preview` 1.1.0 (A), `vm.propuesta` (A) borrador si aplica.
- **GAP:** `AcceptancePack`; evidencia parcial; prometer resultado; demo sin recibo.
- **Handoffs/UX/bitácora:** a Marcos y cliente; Documentos con versión; LAIA registra paquete.

## P-04-7 · Coordinar saldo
- **Objetivo:** informar a Marcos y Antonio de aceptación acreditada o pendiente; estado compartido.
- **Cadena:** 1) `[L E] query_business`/`task-board-read.ts` y `AcceptanceRecord` (condicionales); `[D A]` comprueba aceptación explícita, criterios y fecha; estado `acreditada`/`pendiente`/`discrepancia`; 2) `[C A] llm_generate` `balance-status@v1` → `BalanceStatus{engagementRef, acceptanceRef?, state, evidenceRefs[], limitations[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos y Antonio; Antonio concilia; Pedro no confirma cobro.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios; `recordar-pago-vencido` (E/A) referencia.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); sin efecto de cobro.
- **GAP:** `BalanceStatus`; aceptación parcial; pendiente documental; sin recibo no se declara saldo.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Task Planner estado; LAIA registra hecho confirmado.

## P-04-8 · Conservar calidad
- **Objetivo:** entregar a Juan cambios y pruebas; a Ana solo material autorizado; evidencia y aprendizaje.
- **Cadena:** 1) `[L E]` `DeliveryPack`, `ChangeReceipt`, `TestReceipt` y `FixEvidence`; `[D A]` separa configuración privada del cliente de patrón general y retira datos privados; 2) `[C A] llm_generate` `learning-candidate@v1` → `LearningCandidate{learningRef, pattern, evidenceRefs[], sourceRefs[], privacyChecks[], reusabilityNotes, reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` + handoff a Juan (patrimonio) y a Ana solo material con derechos autorizados; 4) `[A A]` publicación o activación de patrón requiere revisión de Juan y decisión de Alfonso.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin activar SOP ni capacidad.
- **GAP:** `LearningCandidate`; dato privado en derivado; permiso de uso dudoso; sin publicar.
- **Handoffs/UX/bitácora:** a Juan y Ana; evaluación D04 y corte LAIA con cursor; propuesta D05 sin iniciar.

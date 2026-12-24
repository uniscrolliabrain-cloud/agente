# Pedro — descomposición técnica granular D02

Ventana D02 (08:00–16:50), ocho sprints originales. Fuente [DIA-02 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-02.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-02.md` y dirección D02. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, demos y proveedores.

## P-02-1 · Priorizar consultas técnicas
- **Objetivo:** leer preguntas de Marcos y separar reparación de proyecto; cola de viabilidad.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `save_artifact` de Marcos (condicionales); `[D A]` clasifica por `requestRef` y urgencia, deduplica; 2) `[C A] llm_generate` `feasibility-queue@v1` → `FeasibilityQueue{requestRef, leadRef, need, kind:"reparacion"|"proyecto", prerequisiteRefs[], unknowns[], priority}`; 3) `[P E] save_artifact` cola de viabilidad; handoff a Antonio si hay coste.
- **SOPs nativos:** `plan-implementacion-piloto` (E) referencia; `revisar-pipeline` no.
- **Capacidades:** RAG catálogo (E); `Clientes` (E) lectura; sin ejecución de repair.
- **GAP:** `FeasibilityQueue`; consulta sin contexto ⇒ `ask_user`; no confundir reparación con proyecto.
- **Handoffs/UX/bitácora:** Task Planner con cola y bloqueos; a Marcos con estado; LAIA registra artefacto.

## P-02-2 · Demostrar ciclo de cita
- **Objetivo:** probar confirmación, cancelación, reprogramación y zona horaria; matriz de casos.
- **Cadena:** 1) `[D A]` datos sintéticos y reglas deterministas de disponibilidad, solapamiento, offset y cancelación; 2) `[S E/A] agendar-discovery-call` (`prepare_event→save_artifact`) como contrato de referencia; `[K A]` Calendar solo como fuente condicional, no prueba de reserva atómica; 3) `[D E/A] code_run`/`code_await` en sandbox con claim at-most-once para cada caso independiente; 4) `[P E] save_artifact` `DemoSpec`/`DemoEvidence{testRuns[], evidenceRefs[], limitations[], unknowns[]}` con matriz de casos.
- **SOPs nativos:** `agendar-discovery-call` (E/A); `plan-implementacion-piloto` (E) como referencia de plan.
- **Capacidades:** Calendar (E condicional), `code_run` (E), `prepare_event` (E); sin reserva real.
- **GAP:** reserva atómica/idempotente y revalidación; zona `Atlantic/Canary`; sin Calendar ⇒ caso `blocked`.
- **Handoffs/UX/bitácora:** a Marcos y a LAIA; estado `propuesta`≠`confirmada`; sin efectos en calendarios reales.

## P-02-3 · Demostrar ciclo de presupuesto
- **Objetivo:** probar respuesta tardía, duplicados y exclusiones con datos sintéticos; evidencia de exclusión.
- **Cadena:** 1) `[D A]` modelo de elegibilidad determinista (respuesta previa, oposición, duplicado, plazo); `[C A]` LLM solo redacta; 2) `[S E/A] follow-up-3-dias` y worker `seguimiento-leads` (`followUpDraftInputSchema`, `followUpIdempotencyKey`) como referencias; 3) `[K A] sales.quote.calculate` solo como referencia condicional de precio, no para simular aceptación; 4) `[D E/A]` tareas nativas independientes por caso; `[P E] save_artifact` `DemoEvidence` con casos de exclusión y recibo.
- **SOPs nativos:** `follow-up-3-dias` (E/A), worker `seguimiento-leads` (E), `preparar-propuesta-piloto` (E) como borrador.
- **Capacidades:** `sales.quote.calculate` (A condicional); sin envío.
- **GAP:** `DemoEvidence`; timeout post-despacho no se reintenta; exclusión por oposición prevalece.
- **Handoffs/UX/bitácora:** a Marcos; Timeline `borrador/bloqueado/confirmado/incierto`; LAIA registra casos confirmados.

## P-02-4 · Diagnosticar formularios y móvil
- **Objetivo:** inspeccionar páginas públicas sin modificar ni enviar formularios reales; hallazgos reproducibles.
- **Cadena:** 1) `[L E] read_web` sobre URL autorizada y `[L E] vm.audit-web` inspección offline (límite 8000 chars, https, h1, imágenes sin alt) o `[K E/A] webstudio.artifact.inspect` sobre artefacto aprobado; 2) `[C A] llm_generate` `web-diagnosis@v1` → `WebEvidence{leadRef, url, observedAt, pageArtifactRef, observations[{kind, evidenceRef, limitation}], reproNotes, proposedFix, unknowns[]}`; 3) `[D A]` valida refs, prohíbe probar envíos o vulnerabilidades, separa ausencia de fallo; 4) `[P E] save_artifact` hallazgos; `[S E/A] auditar-web-lead` como ruta base.
- **SOPs nativos:** `auditar-web-lead` (E/A).
- **Capacidades:** `vm.audit-web` (E), `webstudio.audit.html`/`artifact.inspect` (E/A), `files.ts` (E) para artefactos.
- **GAP:** captura HTML con hash/allowlist; afirmar fricción sin métricas; URL insegura.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Carla; diagnóstico enlazado a evidencia y limitaciones.

## P-02-5 · Definir alternativas
- **Objetivo:** comparar intervención mínima y alcance ampliado con dependencias; opciones para Marcos.
- **Cadena:** 1) `[L E] recall_memory`/RAG de catálogo, `WebEvidence` y `DemoEvidence`; `[D A]` cruza requisitos y dependencias; 2) `[C A] llm_generate` `scope-options@v1` → `ScopeOption{optionRef, scope, includes[], excludes[], dependencies[], prerequisitesRefs[], risks[], unknowns[]}` (dos o más opciones); 3) `[P E] save_artifact` propuesta de `ScopeLimit` para revisión de Marcos/Alfonso.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) como límites de implementación; `preparar-propuesta-piloto` (E) destino.
- **Capacidades:** RAG (E), `files.ts` (E); sin precio si no hay snapshot.
- **GAP:** `ScopeOption`; dependencia sin fuente; sin promesa de plazo; requiere `feasibilityRef`.
- **Handoffs/UX/bitácora:** a Marcos, Antonio (coste) y Ana/Carla (límites); opciones comparables con fuentes.

## P-02-6 · Preparar aceptación
- **Objetivo:** definir prueba observable, exclusiones y reversión por oferta; criterios de prueba.
- **Cadena:** 1) `[L E]` oferta versionada, `ScopeOption` y baseline/activos de cliente autorizados (condicionales); 2) `[S E/A] plan-implementacion-piloto` (`recall_memory→llm_generate→save_artifact`) adaptado a `AcceptancePlan{offerRef, revision, testPlan[{caseRef, observable, evidenceRef}], exclusions[], rollbackRef, unknowns[]}`; 3) `[D A]` comprueba que cada prueba es observable y no depende de envíos ficticios; 4) `[P E] save_artifact` criterios de prueba.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A).
- **Capacidades:** `files.ts` (E) para evidencia; `webstudio.audit.html` (A) solo artefacto aprobado.
- **GAP:** `AcceptancePlan`; aceptación explícita es de cliente/Marcos, no de Pedro; reversión sin plan de rollback.
- **Handoffs/UX/bitácora:** a Marcos, Antonio (saldo) y Juan (evidencia); criterios visibles en propuesta.

## P-02-7 · Contrastar coste y capacidad
- **Objetivo:** compartir estimaciones y riesgos con Antonio y LAIA; viabilidad condicionada.
- **Cadena:** 1) `[L E]` tareas/`/api/agent/tasks` y `EffortEstimate` de Antonio (condicional); `[D A]` relaciona esfuerzo, dependencias y riesgo; 2) `[C A] llm_generate` `capacity-note@v1` → `FeasibilityNote{demoRef?|offerRef, patternRef?, dependencies[], riskRefs[], feasible, limits[], unknowns[]}`; 3) `[P E] save_artifact` viabilidad condicionada; no promete plazo ni impacto.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) contexto; `resumen-negocio` no.
- **Capacidades:** `sales.quote.calculate` (A) solo con snapshot; tareas/runtime (E).
- **GAP:** `FeasibilityNote`; coste desconocido ⇒ `unknown`; capacidad no medida.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y Marcos; estado condicionado con riesgos y supuestos.

## P-02-8 · Resolver objeciones técnicas
- **Objetivo:** entregar demostraciones y aclaraciones a Marcos; mantener exploración privada; respuestas fundamentadas.
- **Cadena:** 1) `[L E]` `DemoEvidence`, `WebEvidence`, `ScopeOption` y `FeasibilityNote`; `[D A]` valida que cada respuesta enlaza evidencia; 2) `[C A] llm_generate` `technical-response@v1` → `TechnicalResponse{requestRef, objection, evidenceRefs[], limitations[], alternativesRefs[], status:"draft"|"blocked"}`; 3) `[K A] vm.propuesta`/`webstudio.*` solo como borrador/artefacto de artefacto aprobado; 4) `[P E] save_artifact` respuestas revisables.
- **SOPs nativos:** `auditar-web-lead` (E/A) evidencia; `plan-implementacion-piloto` (E) contexto; `primer-contacto` no.
- **Capacidades:** `vm.propuesta` (A), `files.ts` (E), RAG (E).
- **GAP:** `TechnicalResponse`; evidencia vencida; prohibido afirmar capacidad no instalada; puente provisional con revisión si falta.
- **Handoffs/UX/bitácora:** a Marcos y Ana/Carla; sin envío ni acceso a sistemas de cliente; LAIA registra respuesta propuesta.

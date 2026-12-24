# Pedro — descomposición técnica granular D01

Ventana D01 (08:00–16:50), ocho sprints originales. Fuente [DIA-01 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-01.md) y storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-01.md`. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, demos y proveedores.

## P-01-1 · Leer oportunidades de Marcos
- **Objetivo:** cruzar necesidades acreditadas con catálogo y proponer brief de demo privada por necesidad.
- **Cadena:** 1) `[L E] recall_memory` catálogo/condiciones + lectura de `opportunityRef`/artefactos de Marcos (condicionales); `[D A]` valida refs, revisión vigente y nécessidades con fuente. 2) `[C A] llm_generate` `demo-brief@v1` → `DemoBrief{opportunityRef, needRefs[], serviceRef, constraints[], unknowns[], requestedDemo, deliveryTarget}`; cada requisito enlaza evidencia. 3) `[P E] save_artifact` y `[A N] ask_user` si falta requisito; alternativa privada o trabajo independiente.
- **SOPs nativos:** `plan-implementacion-piloto` (E) como inspiración de plan, nunca ejecución; `preparar-propuesta-piloto` no.
- **Capacidades:** `Clientes` (E, lectura), RAG catálogo (E); ninguna de efecto.
- **GAP:** `DemoBrief` y validador de refs; catálogo instalado; oportunidad puede no existir.
- **Handoffs/UX/bitácora:** a Ana/Carla si hay activos, a Antonio si hay coste; Task Planner con dependencia y estado; LAIA registra artefacto.

## P-01-2 · Demostrar reparación de formularios
- **Objetivo:** demo privada de formulario con destino de prueba, recepción, error, repetición y reversión.
- **Cadena:** 1) `[L E] read_web`/artefacto acreditado + `[L E] vm.audit-web` inspección offline (límite 8000 chars) o `[K E/A] webstudio.artifact.inspect` sobre artefacto aprobado. 2) `[D A]` datos sintéticos etiquetados y destino controlado; `[C A] llm_generate` `demo-spec@v1` → `DemoSpec{demoRef, inputs[], syntheticDataRefs[], steps[], expectedOutputs[], reviewGates[], rollbackRef?}`. 3) `[D E/A]` ejecución en sandbox con `code_run`/`code_await` (claim, at-most-once); `[P E] save_artifact` `DemoEvidence{demoRef, sourceRefs[], testRuns[{caseRef, result, evidenceRef, confirmed}], artifactRefs[], limitations[], unknowns[]}`. 4) `[A A]` ninguna escritura en sitio ajeno; sin recibo no se afirma envío.
- **SOPs nativos:** `auditar-web-lead` como fuente de evidencia (E/A), `plan-implementacion-piloto` como formato de plan.
- **Capacidades:** `vm.audit-web` (E), `webstudio.audit.html`/`inspect` (E/A), `code_run` (E).
- **GAP:** destino de prueba propio y puerto de escritura; harness de formulario; prueba de doble envío.
- **Handoffs/UX/bitácora:** documento técnico + tarjeta de estado; a Marcos como `demoRef`; a Ana/Carla para guion cuando exista recibo.

## P-01-3 · Demostrar seguimiento de presupuestos
- **Objetivo:** simular respuesta, silencio y exclusión; comprobar que una respuesta detiene el recordatorio.
- **Cadena:** 1) `[D A]` modelo de estados con reglas deterministas de elegibilidad (hilo, fecha, respuesta, oposición, límite); `[C A]` LLM solo redacta. 2) `[S E/A] follow-up-3-dias` (`query_business→llm_generate→save_artifact`) + worker `seguimiento-leads` (`followUpDraftInputSchema`, `prepareFollowUpDraft`, `followUpIdempotencyKey`, hasta tres pasos por hilo). 3) `[K A] sales.quote.calculate` solo como referencia condicional, nunca para inventar precio ni para sustituir elegibilidad. 4) `[D E/A]` tareas nativas por caso con checkpoint; `[P E] save_artifact` `DemoSpec`/recibo por caso con estados `borrador`, `bloqueado`, `confirmado`, `incierto`.
- **SOPs nativos:** `follow-up-3-dias` (E/A), worker `seguimiento-leads` (E).
- **Capacidades:** `sales.quote.calculate` (A condicional); sin envío.
- **GAP:** simulación de respuesta/dedupe sin tocar hilos reales; timeout post-despacho no se reintenta a ciegas; handoff a Juan si permiso dudoso.
- **Handoffs/UX/bitácora:** timeline de estados; a Marcos como evidencia; LAIA registra casos confirmados, no intenciones.

## P-01-4 · Demostrar reservas
- **Objetivo:** simular disponibilidad, confirmación, cancelación y reprogramación sin reservar de verdad.
- **Cadena:** 1) `[D A]` datos sintéticos de huecos y reglas de solapamiento/offset (`Atlantic/Canary`); 2) `[S E/A] agendar-discovery-call` (`prepare_event→save_artifact`) y `prepare_event` solo como contrato de referencia, no prueba de reserva atómica; 3) `[C A] llm_generate` `demo-spec@v1` → `DemoSpec` con casos feliz, colisión, cancelación y fallo de calendario; 4) `[P E] save_artifact` `DemoEvidence` (caso, recibo, limitación, rollback); `[D E/A]` casos independientes como tareas nativas.
- **SOPs nativos:** `agendar-discovery-call` (E/A).
- **Capacidades:** Calendar (E condicional); `prepare_event` (E).
- **GAP:** reserva atómica/idempotente y revalidación de disponibilidad; `DemoEvidence`; sin Calendar real, caso `blocked`.
- **Handoffs/UX/bitácora:** demo con casos y estados; no mostrar cita confirmada sin recibo; a Marcos y Ana como material condicional.

## P-01-5 · Demostrar presencia local
- **Objetivo:** comparar ficha pública y web móvil y proponer mejora pequeña sin publicar.
- **Cadena:** 1) `[L E] read_web`/`vm.audit-web` + `[K E/A] webstudio.artifact.inspect` sobre artefacto aprobado o `[S E/A] auditar-web-lead`; 2) `[C A] llm_generate` `local-presence@v1` → `LocalPresenceFindings{sourceRefs, observedAt, findings[{kind, evidenceRef, hypothesis}], limitations, proposedFix, unknowns[]}`; 3) `[D A]` separa hallazgo observado, hipótesis de impacto y cambios propuestos; ausencia de web ≠ fallo comprobado; sin métricas no hay pérdida cuantificada; 4) `[P E] save_artifact`; `[D E] google-maps.ts` (field mask) para ficha si hay fuente autorizada.
- **SOPs nativos:** `auditar-web-lead` (E/A).
- **Capacidades:** `vm.audit-web`, `webstudio.*` (E/A), Places (E).
- **GAP:** `LocalPresenceFindings` y pruebas URL insegura/sin web; prohibido probar formularios o sondeos.
- **Handoffs/UX/bitácora:** handoff a Ana (mensaje) y Carla (canal); diagnóstico enlazado a evidencia, no copia huérfana.

## P-01-6 · Producir activos de demostración
- **Objetivo:** antes/después sintético para Ana y Carla con derechos y límites visibles.
- **Cadena:** 1) `[D A]` datos sintéticos etiquetados y activos autorizados; 2) `[K A] motion.behavior.compile`, `video_preview` 1.1.0, `branding.compile-design-tokens`, `vm.propuesta` como familias candidatas; `[P E]` cada capacidad produce artefacto con recibo y `reviewRequired`; 3) `[P A]` manifiesto `CreativeAsset{assetRef, version, rightsRefs[], claimRefs[], approvedFor, limitations[], reviewState}` con hashes; 4) `[A A]` aprobación de uso por Alfonso; vista previa no es publicación; si falta capacidad, brief de puente con sandbox, presupuesto, timeout, verificación y plan de sustitución.
- **SOPs nativos:** `preparar-propuesta-piloto` no aplica; `auditar-web-lead` no.
- **Capacidades:** `motion.behavior.compile` (A), `video_preview` 1.1.0 (A, at-most-once), `branding.compile-design-tokens` (A).
- **GAP:** proveedor de vídeo/motion no asumido; manifiesto de derechos; puente provisional con revisión; prohibido publicar.
- **Handoffs/UX/bitácora:** a Ana/Carla y a Alfonso para aprobación; documentos con versión y estado; LAIA registra aprobaciones solo con recibo.

## P-01-7 · Estimar economía
- **Objetivo:** medir tiempo, dependencias y coste de alternativas para Antonio, separando estimación de medición.
- **Cadena:** 1) `[L E]` recibos, registros y estimaciones de Pedro/Marcos; si no hay datos, escenarios con supuestos; 2) `[D A]` cálculo determinista de horas, costes directos, coste marginal/total y contribución (decimal exacto, moneda explícita); 3) `[C A] llm_generate` `economic-estimate@v1` → `EconomicEstimate{scopeRef, revision, effortMinutes?, directCosts[], assumptions[], unknowns[], confidence, approvedBy?}`; 4) `[K A] sales.quote.calculate` solo como referencia de campos con snapshot aprobado; nunca precio ni margen por LLM.
- **SOPs nativos:** `plan-implementacion-piloto` (E) como contexto de alcance.
- **Capacidades:** `sales.quote.calculate` (A condicional); `vm.facturacion` no es cálculo de coste.
- **GAP:** tarifas y recibos reales; `EconomicEstimate`; moneda distinta requiere conversión documentada; estimación no es medición.
- **Handoffs/UX/bitácora:** a Antonio y Marcos; tabla con fuente, moneda y estado; separado de caja confirmada.

## P-01-8 · Entregar arsenal comercial
- **Objetivo:** consolidar demos, diagnósticos, activos y estimaciones del día con refs y límites.
- **Cadena:** 1) `[L E]` `save_artifact` y recibos del día; 2) `[D A]` agregador `DemoPack{demosRefs[], diagnosticsRefs[], assetsRefs[], estimatesRefs[], pendingReview[], missing[]}` por `demoRef` y estado confirmado, sin duplicados; 3) `[S E/A] revisar-pipeline` solo para narrar cifras calculadas con `llm_generate`; 4) `[P E] save_artifact` + `[P A]` handoffs a Marcos, Ana, Carla y Antonio; corte LAIA con cursor.
- **SOPs nativos:** `revisar-pipeline` (E/A), `resumen-negocio` (E) solo narrativa.
- **Capacidades:** ninguna de efecto; proyecciones Cartera/Documentos/Task Planner.
- **GAP:** demo sin recibo queda pendiente; artefacto revocado se excluye; evaluación D01 y sugerencia D02 sin iniciar D02.
- **Handoffs/UX/bitácora:** paquete revisable para Marcos; `DemoPack` y huecos; LAIA con hechos confirmados.

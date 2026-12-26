# Marcos — descomposición técnica granular D01

Ventana D01 (08:00–16:50), ocho sprints originales. Fuente [DIA-01 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-01.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-01.md` y dirección D01. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores.

## M-01-1 · Seleccionar segmentos y zonas
- **Objetivo:** leer cartera y fuentes territoriales autorizadas; proponer 2–3 segmentos con hipótesis de necesidad.
- **Cadena:** 1) `[L E] query_business` sobre registros `lead`/`client` → `carteraRefs[]`; `[D A]` TS filtra por tenant, revisión y territorio y deduplica por identidad estable (`leadRef`, alias conservados). 2) `[C A] llm_generate` `segment-plan@v1` → `SegmentPlan{segmentKey, territoryRef, query, needHypothesis, sourceRefs[], unknowns[], priorityReason, budgetRef}`; validador TS exige cada `sourceRef` resoluble. 3) `[P E] save_artifact` (`report`, "Mapa de segmentos") → `segmentPlanRef`; `[A N] ask_user` si falta territorio o presupuesto.
- **SOPs nativos:** ninguno directo; se reutiliza el patrón de `revisar-pipeline` (E) sustituyendo su LLM-aritmética por agregado determinista.
- **Capacidades:** `Clientes` (E, `clientes.case.read` no es buscador), búsqueda territorial (N), Google Places (E: query 3–500, limit 1–20, timeout 15 s, clave).
- **GAP:** script de agrupación `[D A]`; fuente territorial autorizada; `budgetRef` de Places. Sin datos, 2–3 hipótesis etiquetadas.
- **Handoffs/UX/bitácora:** patrones→Ana, presupuesto→Antonio; Agenda intención, Task Planner y Chat leen `segmentPlanRef`; LAIA registra el artefacto por cursor.

## M-01-2 · Recuperar empresas
- **Objetivo:** cruzar fuentes territoriales y Places; deduplicar dominio e identidad; obtener lote aceptado.
- **Cadena:** 1) `[L E]` `GoogleMapsClient.search` con `query`, `limit` 1–20, field mask, timeout 15 s → candidatos transitorios; `[L E] query_business recall_memory` cartera existente para contraste. 2) `[D A]` dedupe por `placeId` y por identidad de sucursal; dominio solo señal de cadena; alias y fuente original conservados. 3) `[A E]` selección y aceptación autorizada → `leadRef(tenantId, placeId)` persistido; `[P E] save_artifact` `CandidateBatch{queryRef, retrievedAt, candidateRefs[], duplicateGroups[], unknowns[], acceptedRefs[], blockedRefs[]}`. 4) `[A N]` presupuesto de créditos y fan-out en tareas nativas independientes (checkpoint por consulta, resultado parcial).
- **SOPs nativos:** `investigar-leads` NO se usa para buscar; solo opera sobre fichas ya aceptadas.
- **Capacidades:** Places (E), territoriales (N), `sales.quote.calculate` no aplica.
- **GAP:** aceptación de ficha es operación autorizada; clave y cuota reales; identidad de fuentes externas no puede inventar `placeId`.
- **Handoffs/UX/bitácora:** a Juan si titularidad/origen ambiguos; UX cartera + candidatos previsualizados; recibo por aceptación.

## M-01-3 · Cualificar en paralelo
- **Objetivo:** puntuar encaje de fichas aceptadas y separar hipótesis de necesidad y desconocidos.
- **Cadena:** 1) `[L E]` `investigar-leads` vía `service.execute` → `leadInvestigationInputSchema` (hasta 50 `leadRefs`, `sector`, `city`, `keywords`, `minRating`, `minReviews`) → `LEAD_FICHA_V1` (score/fit por rating, reviews, web, teléfono, tokens; campos `value/verified/source`, `missing`, `nextStep`). 2) `[C A] llm_generate` `opportunity-hypothesis@v1` → `OpportunityHypothesis{leadRef, reviewArtifactRef, needSignals[{sourceRef, observation}], fitRationale, unknowns[], nextAction, priorityBand}`; sin score de ingresos. 3) `[D A]` valida refs contra `LEAD_FICHA_V1` y marca discrepancia score/necesidad; `[P E] save_artifact` ranking revisable. 4) `[D A]` fan-out por lotes en tareas independientes con clave idempotente y resultado parcial.
- **SOPs nativos:** `investigar-leads` (E, executor worker único; pasos del catálogo no son segunda ejecución).
- **Capacidades:** ninguna adicional; Places prohibido aquí para persona/email.
- **GAP:** `OpportunityHypothesis` y validador de refs; lease/timeout por tarea; si no hay fichas, `waiting_input` y trabajo alternativo.
- **Handoffs/UX/bitácora:** petición de diagnóstico a Pedro; Task Planner muestra lotes y parciales; LAIA no confunde hipótesis con hecho.

## M-01-4 · Auditar presencia digital
- **Objetivo:** evidencia pública de contacto, reservas y formularios sin enviar ni sondear.
- **Cadena:** 1) `[L E] read_web` sobre URL acreditada (E/A) o `webstudio.artifact.inspect` sobre `web_artifact` aprobado; `[L E] vm.audit-web` inspección offline si hay HTML (máx. 8000 caracteres: https, title, h1_count, img_without_alt). 2) `[S E/A] auditar-web-lead` (`read_web→llm_generate→save_artifact`) como ruta base; `[C A]` adaptación exige tres hallazgos con cita y amplía a `WebEvidence{leadRef, url, observedAt, pageArtifactRef, observations[{kind, evidenceRef, limitation}], reproNotes, proposedFix, unknowns[]}`. 3) `[D A]` valida que cada `evidenceRef` pertenece al artefacto; ausencia de web se marca ausencia, no fallo simulado. 4) `[P E] save_artifact` diagnóstico; `[A E] webstudio.audit.html` solo con artefacto aprobado.
- **SOPs nativos:** `auditar-web-lead` (E/A).
- **Capacidades:** `webstudio.audit.html`/`artifact.inspect` (E/A), `vm.audit-web` (E, sandbox sin escritura).
- **GAP:** captura HTML con hash y allowlist `[A]`; sin métricas no se afirma pérdida de ventas; prohibido probar formularios.
- **Handoffs/UX/bitácora:** referencias a Pedro y Ana; documento diagnóstico con evidencia y límites; Task Planner progreso por elementos.

## M-01-5 · Seleccionar intervención
- **Objetivo:** convertir hallazgo en oferta candidata sin inventar precio, plazo ni módulo.
- **Cadena:** 1) `[L E] recall_memory` catálogo y condiciones + `query_business` fichas; `[C A] llm_generate` `offer-draft@v1` → `OfferDraft{leadRef, evidenceRefs[], serviceRef, feasibilityRef?, priceSnapshotRef?, quoteResultRef?, scope, exclusions[], acceptanceCriteria[], decisionNeeded[]}`. 2) `[D A]` valida `serviceRef` y evidencia; si falta viabilidad o snapshot, alcance provisional sin cifra o `blocked`. 3) `[K A] sales.quote.calculate` 1.0.0 solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; resultado confirmado es cálculo, no aceptación. 4) `[S E/A] preparar-propuesta-piloto` (borrador) y `prepare_email` solo como propuesta pendiente.
- **SOPs nativos:** `preparar-propuesta-piloto`, `primer-contacto` no; `plan-implementacion-piloto` no.
- **Capacidades:** `sales.quote.calculate` (A), `vm.propuesta` (A, borrador HTML sandbox).
- **GAP:** `feasibilityRef` de Pedro; snapshot de precio autorizado de Antonio; servicio inexistente debe rechazarse.
- **Handoffs/UX/bitácora:** decisión de Alfonso y UX de propuesta versionada; handoff a Pedro/Antonio; `save_artifact` versión.

## M-01-6 · Abrir conversaciones legítimas
- **Objetivo:** preparar contacto personalizado solo con canal y permiso vigentes.
- **Cadena:** 1) `[L E] recall_memory`/`query_business` hilo, oposición y actividad reciente; `[S E/A] verificar-base-contacto` (Juan, `llm_generate→save_artifact`) → decisión candidata VALIDO/NO VALIDO/DUDOSO registrada. 2) `[D A]` comprueba elegibilidad: destinatario, canal, permiso, oposición y límite por destinatario; ausente u opuesto queda `blocked`. 3) `[S E/A] primer-contacto` (`recall_memory→llm_generate→save_artifact→prepare_email`) adaptado a `ContactDraft{leadRef, recipientRef?, channel, permissionEvidenceRefs[], objectionCheckRef?, subject?, body, nextAction, status:"draft"|"blocked"}`. 4) `[A A]` envío es operación separada bajo autoridad y recibo; incertidumbre no se repite.
- **SOPs nativos:** `verificar-base-contacto` (E/A), `primer-contacto` (E/A); `follow-up-3-dias` tras respuesta/silencio según contrato.
- **Capacidades:** Gmail/WhatsApp/Resend/Composio (E condicional: scope, identidad, recibo); `vm.whatsapp-reply-prepare` solo prepara.
- **GAP:** servicio de envío autorizado y reconciliación post-despacho; `ContactDraft`; verificación determinista de oposición.
- **Handoffs/UX/bitácora:** bandeja borrador/pendiente/enviado confirmado; LAIA solo hechos con recibo; handoff a Juan.

## M-01-7 · Organizar demostraciones
- **Objetivo:** proponer y confirmar cita de demo con disponibilidad real y zona correcta.
- **Cadena:** 1) `[L E]` lectura de calendario vigente (conector E condicional) y `demoRef` acreditado de Pedro; `[D A]` comprueba solapamientos, offset y frescura; zona `Atlantic/Canary`. 2) `[C A] llm_generate` `meeting-proposal@v1` → `MeetingProposal{leadRef, threadRef?, slots[{start, end, timezone}], availabilityEvidenceRef?, attendeesRefs[], status:"draft"|"blocked"}`. 3) `[S E] agendar-discovery-call` (`prepare_event→save_artifact`, corregir `Europe/Madrid` a `Atlantic/Canary` en implementación) → propuesta en panel; `[A E]` aprobación; `[D A]` revalidación de disponibilidad antes de reserva; solo recibo confirma cita. 4) `follow-up-3-dias` solo cambia si el contrato confirma la cita.
- **SOPs nativos:** `agendar-discovery-call` (E/A), `follow-up-3-dias` (E).
- **Capacidades:** Calendar (E condicional), `prepare_event` (E).
- **GAP:** disponibilidad real y reserva atómica idempotente; `MeetingProposal`; `demoRef` real de Pedro; si falta Calendar, `blocked`.
- **Handoffs/UX/bitácora:** handoff a Pedro (demoRef) y a Ana/Carla (guiones); Agenda muestra estados; propuesta≠invitación≠cita confirmada.

## M-01-8 · Cerrar y ampliar cartera
- **Objetivo:** reconstruir el día desde hechos confirmados y proponer el siguiente lote útil.
- **Cadena:** 1) `[L E] query_business`/eventos/recibos + `save_artifact` de la jornada → refs por `leadRef` y estado confirmado; `[D A]` agregador `DailySalesReport{windowRef, asOf, countersByConfirmedState, evidenceRefs[], pendingDecisionRefs[], nextBatchRefs[], missing[]}` sin doble conteo (descubiertos, aceptados, cualificados, diagnósticos, borradores, envíos, citas, aceptación, caja acreditada por Antonio). 2) `[S E/A] revisar-pipeline` (`query_business→llm_generate→save_artifact`) con lectura y resumen LLM solo sobre cifras calculadas. 3) `[P E] save_artifact` + `[P A]` handoffs pendientes con refs, prioridad y criterios; `[P E]` proyecciones Cartera, Analítica, Agenda D02, Task Planner.
- **SOPs nativos:** `revisar-pipeline` (E/A), `resumen-negocio` (E) solo como narrativa agregada.
- **Capacidades:** ninguna de efecto; `recordar-pago-vencido`/`conciliacion-mensual` son de Antonio.
- **GAP:** si no hay hechos, parte sin novedades/bloqueos; `DailySalesReport`; eventos reordenados y duplicados requieren prueba.
- **Handoffs/UX/bitácora:** relato a Alfonso, patrones a Juan, peticiones a LAIA; corte de bitácora 10 min con cursor, dedupe y `empty`; evaluación D01 y propuesta D02 sin iniciar D02.

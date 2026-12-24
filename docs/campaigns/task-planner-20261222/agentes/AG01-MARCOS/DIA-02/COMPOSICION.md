# Marcos — descomposición técnica granular D02

Ventana D02 (08:00–16:50), ocho sprints originales. Fuente [DIA-02 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-02.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-02.md` y dirección D02 (negociaciones simultáneas). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–F son hipótesis narrativas, no clientes reales.

## M-02-1 · Priorizar respuestas
- **Objetivo:** leer conversaciones autorizadas y clasificar intención sin inventar respuesta; bandeja priorizada.
- **Cadena:** 1) `[L E] read_mail_thread`/lectura de hilos y `query_business` (Gmail/WhatsApp condicionales) → `messageRefs[]`; `[D A]` deduplica por hilo/mensaje y filtra por tenant, fecha y elegibilidad; 2) `[C A] llm_generate` `intent-triage@v1` → `InboxTriage{threadRef, intent:"interes"|"duda"|"objecion"|"silencio"|"oposicion", evidenceRefs[], confidence, suggestedNext, unknowns[]}`; 3) `[P E] save_artifact` bandeja priorizada; `[A A]` si oposición, marca exclusión vigente antes de cualquier borrador.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `follow-up-3-dias` (E) solo tras comprobar respuesta/oposición; `primer-contacto` no.
- **Capacidades:** conectores Gmail/WhatsApp (E condicionales: scope, identidad, recibo); `vm.whatsapp-reply-prepare` (E) solo borrador.
- **GAP:** `InboxTriage`; conector no asumido; separar respuesta real de silencio; sin envío.
- **Handoffs/UX/bitácora:** bandeja por intención con evidencia; derivación a Carla si es conversación; LAIA no confunde borrador con mensaje enviado.

## M-02-2 · Preparar descubrimiento
- **Objetivo:** recuperar auditorías, preguntas pendientes y guiones específicos para la reunión.
- **Cadena:** 1) `[L E] recall_memory`/RAG sobre auditorías y contexto acreditado; `[D A]` valida refs y vigencia; 2) `[C A] llm_generate` `discovery-script@v1` → `DiscoveryScript{leadRef, meetingRef?, questionRefs[], findingRefs[], unknowns[], nextStep}`; pregunta abierta por hallazgo, sin afirmar hechos no citados; 3) `[P E] save_artifact` guion; falta de auditoría ⇒ guion condicional etiquetado.
- **SOPs nativos:** `auditar-web-lead` (E/A) fuente; `preparar-propuesta-piloto` (E) contexto de oferta; `plan-implementacion-piloto` no.
- **Capacidades:** RAG (E, descriptivo), Files (E).
- **GAP:** `DiscoveryScript`; auditoría vencida; no convertir hipótesis en pregunta capciosa.
- **Handoffs/UX/bitácora:** Agenda y Task Planner enlazan `meetingRef` y `DiscoveryScript`; handoff a Pedro si hay duda técnica.

## M-02-3 · Coordinar demos
- **Objetivo:** solicitar a Pedro demostraciones según problemas reales y vincular `demoRef`.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `save_artifact` de problemas/fichas; `[D A]` agrupa solicitudes por necesidad y evita duplicados; 2) `[C A] llm_generate` `demo-request@v1` → `DemoRequest{requestRef, leadRef, needRefs[], serviceRef?, deadline?, unknowns[], status}`; 3) `[P A]` handoff a Pedro con `opportunityRef` y criterio; `[P E] save_artifact` solicitudes y demos vinculadas; no asumir demo existente sin `DemoEvidence`.
- **SOPs nativos:** `plan-implementacion-piloto` (E) como referencia de plan, no ejecución.
- **Capacidades:** tareas/runtime nativos (E); `webstudio.*` (A) solo referencia de Pedro.
- **GAP:** `DemoRequest`; demo sin recibo queda `pending`; sin Conversation/Agenda paralela.
- **Handoffs/UX/bitácora:** Task Planner dependencias; Pedro devuelve `feasibilityRef` y `demoRef`; LAIA relaciona referencias, no copia estados.

## M-02-4 · Realizar seguimiento de reuniones
- **Objetivo:** registrar notas reales y preguntas abiertas; ficha de reunión.
- **Cadena:** 1) `[L E]` Calendar (E condicional) y `import_pdf`/`Files` para notas autorizadas; 2) `[D A]` asocia notas a `meetingRef` y comprueba fecha/asistentes; 3) `[C A] llm_generate` `meeting-record@v1` → `MeetingRecord{meetingRef, attendedRefs[], notesRef, decisions[], openQuestions[], commitments[], unknowns[]}`; solo extrae de notas, no inventa asistencia ni acuerdo; 4) `[P E] save_artifact` ficha de reunión; `[A A]` compromisos son propuestas hasta confirmación/recibo.
- **SOPs nativos:** `resumen-negocio` (E) formato; `primer-contacto` no.
- **Capacidades:** `files.ts` (E, hash/versión), Calendar (E condicional).
- **GAP:** `MeetingRecord`; notas sin recibo; asistencia no verificada; separar compromiso de hecho.
- **Handoffs/UX/bitácora:** ficha de reunión en Documentos y Agenda; a Pedro/Antonio/Juan según compromisos.

## M-02-5 · Componer ofertas
- **Objetivo:** cruzar alcance, precio autorizado y criterios de aceptación; propuestas versionadas.
- **Cadena:** 1) `[L E] recall_memory` catálogo/condiciones, `DemoEvidence` y `MeetingRecord`; `[D A]` valida alcance, revisión, `feasibilityRef` y `priceSnapshotRef`; 2) `[S E/A] preparar-propuesta-piloto` (`recall_memory→llm_generate→save_artifact→prepare_email`) adaptado a `OfferDraft` versión `offer@v(n)` con `scope`, `exclusions[]`, `acceptanceCriteria[]`, `decisionNeeded[]`; 3) `[K A] sales.quote.calculate` 1.0.0 solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; precio confirmado es cálculo, no aceptación; 4) `[P E] save_artifact` propuesta versionada; `[A E]` `prepare_email` no envía.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A); `plan-implementacion-piloto` (E) anexo de entrega si hay viabilidad.
- **Capacidades:** `sales.quote.calculate` (A), `vm.propuesta` (A, borrador sandbox).
- **GAP:** sin snapshot autorizado ⇒ sin cifra o `blocked`; `OfferDraft` versionado; oferta no es contrato.
- **Handoffs/UX/bitácora:** a Pedro (viabilidad), Antonio (snapshot), fundador (términos); propuesta versionada con estado; LAIA registra versión.

## M-02-6 · Resolver objeciones
- **Objetivo:** contrastar objeciones con evidencia y alternativas de Pedro y Antonio; respuestas revisables.
- **Cadena:** 1) `[L E] recall_memory`/RAG de evidencias, `DemoEvidence` y `PriceScenario` (condicionales); `[D A]` exige `sourceRefs` por objeción; 2) `[C A] llm_generate` `objection-response@v1` → `ObjectionResponse{leadRef, objection, evidenceRefs[], alternative?, unknowns[], status:"draft"|"blocked"}`; prohibido prometer fuera de alcance o inventar cifras; 3) `[P E] save_artifact` respuesta revisable; si falta evidencia, preguntas de aclaración, no respuesta inventada.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A) contexto; `primer-contacto` no.
- **Capacidades:** RAG (E); `sales.quote.calculate` (A) solo si aporta escenario autorizado.
- **GAP:** `ObjectionResponse`; objeción técnica requiere respuesta de Pedro; objeción económica de Antonio; sin envío directo.
- **Handoffs/UX/bitácora:** a Pedro/Antonio para evidencia; Chat explica qué se puede prometer; LAIA registra respuesta propuesta.

## M-02-7 · Preparar siguiente contacto
- **Objetivo:** revisar canal y compromisos antes de comunicar; cola de comunicaciones.
- **Cadena:** 1) `[L E]` hilos, `verificar-base-contacto` de Juan y estado de oposición/actividad; 2) `[D A]` comprueba destinatario, canal, permiso vigente, límite por destinatario y compromisos vencidos; 3) `[S E/A] primer-contacto` y `follow-up-3-dias` adaptados → `ContactDraft`/`FollowUpDraft` con `status:"draft"|"blocked"` y `sourceRefs[]`; 4) `[P E] save_artifact` cola de comunicaciones; `[A A]` envío es operación separada con recibo único; incertidumbre no se repite.
- **SOPs nativos:** `primer-contacto` (E/A), `follow-up-3-dias` (E/A), `verificar-base-contacto` (E/A); worker `seguimiento-leads` (E, `prepareFollowUpDraft`).
- **Capacidades:** conectores Gmail/WhatsApp (E condicionales), `vm.whatsapp-reply-prepare` (E borrador).
- **GAP:** `FollowUpDraft` unificado; negativa excluye; elegibilidad determinista antes de borrador.
- **Handoffs/UX/bitácora:** cola con estados y responsable; a Juan si permiso dudoso; LAIA solo registra recibo confirmado o incierto.

## M-02-8 · Mantener captación
- **Objetivo:** abrir nuevos lotes cualificados mientras negocia; cartera renovada.
- **Cadena:** 1) `[L E query_business]` fichas aceptadas y cartera; `[S E] investigar-leads` vía `service.execute` (hasta 50 `leadRefs`) → `LEAD_FICHA_V1`; 2) `[C A] llm_generate` `opportunity-hypothesis@v1` → `OpportunityHypothesis` validado contra `LEAD_FICHA_V1`; 3) `[D A]` lotes como tareas nativas independientes con clave idempotente, checkpoint y resultado parcial; no usar Places aquí ni deducir persona/email; 4) `[P E] save_artifact` cartera renovada y siguiente lote.
- **SOPs nativos:** `investigar-leads` (E); `revisar-pipeline` (E/A) para el cierre.
- **Capacidades:** ninguna adicional; Places solo en M-01-2.
- **GAP:** fichas aceptadas pueden no existir ⇒ `waiting_input` y trabajo alternativo; `OpportunityHypothesis`; proveedor no disponible.
- **Handoffs/UX/bitácora:** a Pedro peticiones de diagnóstico; a Ana patrones; Task Planner estado parcial; LAIA registra artefacto y avance real.

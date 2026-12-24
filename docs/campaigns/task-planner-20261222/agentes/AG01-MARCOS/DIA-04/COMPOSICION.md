# Marcos — descomposición técnica granular D04

Ventana D04 (08:00–16:50), ocho sprints originales. Fuente [DIA-04 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-04.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-04.md` y dirección D04 (cobros, entregas y nueva demanda). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–H son hipótesis narrativas, no clientes reales.

## M-04-1 · Consultar producción
- **Objetivo:** leer hitos y bloqueos reales de Pedro; mapa de entregas.
- **Cadena:** 1) `[L E] query_business`/`task-board-read.ts` (`/api/agent/tasks`) y `save_artifact` de Pedro (condicionales); `[D A]` relaciona por `engagementRef` y revisión, marca avance, bloqueos y evidencias; 2) `[C A] llm_generate` `delivery-map@v1` → `DeliveryMap{asOf, engagements[{engagementRef, state, milestones[], blockers[], evidenceRefs[], nextAction}], unknowns[]}`; 3) `[P E] save_artifact` mapa de entregas; hito planificado no es completado sin recibo/evidencia.
- **SOPs nativos:** `plan-implementacion-piloto` (E) hitos de referencia; `revisar-pipeline` (E) patrón.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E); sin estado paralelo.
- **GAP:** `DeliveryMap`; estado sin evidencia; entrega parcial; retraso no notificado.
- **Handoffs/UX/bitácora:** a Antonio y Juan; Cartera/Task Planner con estado y evidencia; LAIA registra hechos confirmados.

## M-04-2 · Gestionar expectativas
- **Objetivo:** preparar actualizaciones según evidencias; mensajes revisables.
- **Cadena:** 1) `[L E]` `DeliveryMap`, hilo del cliente y compromisos (condicionales); `[D A]` verifica que cada afirmación del mensaje tiene `evidenceRef` y no promete fechas no confirmadas; 2) `[C A] llm_generate` `expectation-update@v1` → `ExpectationUpdate{engagementRef, recipientRef?, channel, factsRefs[], draft, commitments[], unknowns[], status:"draft"|"blocked"}`; 3) conectores Gmail/WhatsApp (E condicionales) solo como borrador (`prepare_email`); 4) `[P E] save_artifact` mensajes revisables; `[A A]` envío es operación separada con recibo único.
- **SOPs nativos:** `primer-contacto` (E/A) patrón; `verificar-base-contacto` (E/A) si hay duda; `follow-up-3-dias` no.
- **Capacidades:** conectores (E condicionales), `vm.whatsapp-reply-prepare` (E borrador).
- **GAP:** `ExpectationUpdate`; fecha o alcance sin fuente; cliente ausente/opuesto; incertidumbre no se repite.
- **Handoffs/UX/bitácora:** a Pedro (contenido técnico) y Antonio (cobro); estado borrador/bloqueado; LAIA no confunde borrador con enviado.

## M-04-3 · Preparar aceptación
- **Objetivo:** recuperar criterios pactados y pruebas; checklist por cliente.
- **Cadena:** 1) `[L E]` `AcceptancePlan` de Pedro, `ScopeRevision` y `DeliveryPack` (condicionales); `[D A]` cruza cada criterio pactado con evidencia de prueba y marca faltantes; 2) `[C A] llm_generate` `acceptance-checklist@v1` → `AcceptanceChecklist{engagementRef, criteria[{criterionRef, observable, evidenceRef?, met:boolean|"unknown"}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` checklist por cliente; sin evidencia no se marca cumplido.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) criterios de aceptación y reversión.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; `webstudio.audit.html` (A) solo artefacto aprobado.
- **GAP:** `AcceptanceChecklist`; criterio no observable; evidencia parcial; prueba no equivale a aceptación.
- **Handoffs/UX/bitácora:** a Pedro (subsanar) y Antonio (saldo pendiente); Documentos con checklist; LAIA registra estado.

## M-04-4 · Coordinar revisión cliente
- **Objetivo:** proponer cita y registrar respuesta; revisión vinculada.
- **Cadena:** 1) `[L E]` Calendar (E condicional) y disponibilidad propia/cliente; `[D A]` comprueba solapamiento, zona `Atlantic/Canary` y frescura; 2) `[C A] llm_generate` `meeting-proposal@v1` → `MeetingProposal{leadRef|engagementRef, threadRef?, slots[{start, end, timezone}], availabilityEvidenceRef?, attendeesRefs[], status:"draft"|"blocked"}`; 3) `[S E] agendar-discovery-call` (`prepare_event→save_artifact`) como pieza de propuesta; `[A E]` aprobación; solo recibo confirma; 4) `[P E] save_artifact` revisión vinculada; respuesta se registra, no se inventa.
- **SOPs nativos:** `agendar-discovery-call` (E/A); `follow-up-3-dias` (E) solo tras comprobar elegibilidad.
- **Capacidades:** Calendar (E condicional), `prepare_event` (E); sin reserva real.
- **GAP:** `MeetingProposal`; propuesta ≠ invitación ≠ cita confirmada; sin Calendar queda `blocked`.
- **Handoffs/UX/bitácora:** a Pedro y cliente; Agenda estados; LAIA solo registra cita confirmada por recibo.

## M-04-5 · Cerrar aceptación
- **Objetivo:** registrar conformidad explícita o discrepancia; estado verificable.
- **Cadena:** 1) `[L E] query_business`/`Files` (`import_pdf`/`inspect_pdf`, hilos) sobre respuesta del cliente; `[D A]` verifica identidad, fecha, `engagementRef`, revisión y criterios aceptados; 2) `[C A] llm_generate` `acceptance-extract@v1` → `AcceptanceRecord{engagementRef, deliveryRef?, criteria[], evidenceRefs[], acceptedBy, acceptedAt, limitations[], receiptRef?}` o `DiscrepancyNote{criterionRef, observation, evidenceRefs[], status:"open"|"resolved"}`; 3) `[P E] save_artifact` estado verificable; conformidad parcial se registra con límites; sin evidencia explícita ⇒ `pending`.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) criterios; `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); `clientes.case.open` (E) solo con aprobación y recibo; sin firma simulada.
- **GAP:** `AcceptanceRecord`/`DiscrepancyNote`; aceptación ≠ cobro; revisión caducada; discrepancia sin responsable.
- **Handoffs/UX/bitácora:** a Antonio, Pedro y Juan; expediente con evidencia; LAIA registra aceptación confirmada.

## M-04-6 · Coordinar saldo
- **Objetivo:** avisar a Antonio solo con aceptación acreditada; solicitud de cobro.
- **Cadena:** 1) `[L E]` `AcceptanceRecord` y `PaymentTerms` (condicionales); `[D A]` exige aceptación explícita y criterios aplicables; si falta ⇒ `blocked`; 2) `[P A]` handoff a Antonio con `engagementRef`, términos, evidencia; 3) `[C A] llm_generate` `balance-request@v1` → `BalanceRequest{engagementRef, termsRef, acceptanceRef, amountDue?, currency, status:"requested"|"blocked", unknowns[]}`; 4) `[P E] save_artifact` solicitud de cobro; Antonio emite/concilla; Marcos no confirma cobro.
- **SOPs nativos:** `recordar-pago-vencido` (E/A) solo tras deuda verificada; `conciliacion-mensual` es de Antonio.
- **Capacidades:** `files.ts` (E), `vm.factura` (E) borrador de Antonio; `sales.quote.calculate` (A) no es cobro.
- **GAP:** `BalanceRequest`; aceptación parcial; condición de saldo; sin recibo bancario ⇒ pendiente.
- **Handoffs/UX/bitácora:** a Antonio y LAIA; estado con fuente y moneda; LAIA registra solo movimiento acreditado.

## M-04-7 · Explorar referencias
- **Objetivo:** pedir permiso para caso o recomendación sin presión; permisos o solicitudes.
- **Cadena:** 1) `[L E]` `AcceptanceRecord`, satisfacción declarada y contacto autorizado (condicionales); `[D A]` comprueba permiso vigente de comunicación y evita incentivos condicionados; 2) `[C A] llm_generate` `reference-request@v1` → `ReferencePermission{engagementRef, contactRef?, channel, purpose, draft, consentStatus:"unknown"|"requested"|"granted"|"denied", status:"draft"|"blocked"}`; 3) conectores (E condicionales) solo borrador; 4) `[P E] save_artifact` permisos o solicitudes; `[A A]` envío separado con recibo; negativa prevalece.
- **SOPs nativos:** `verificar-base-contacto` (E/A), `primer-contacto` (E/A) adaptado; `follow-up-3-dias` no.
- **Capacidades:** conectores (E condicionales), `vm.whatsapp-reply-prepare` (E borrador).
- **GAP:** `ReferencePermission`; permiso de caso distinto de permiso de contacto; sin presión ni incentivo; revocación.
- **Handoffs/UX/bitácora:** a Juan (derechos) y Carla (caso/comunicación); estado por permiso; LAIA no confunde solicitud con permiso.

## M-04-8 · Multiplicar captación
- **Objetivo:** usar aprendizaje autorizado en nuevos diagnósticos; nuevas oportunidades.
- **Cadena:** 1) `[L E]` `Save_artifact` de aprendizaje autorizado por Juan y fichas aceptadas; `[S E/A] auditar-web-lead` (`read_web→llm_generate→save_artifact`) con lectura pública y sin enviar formularios; 2) `[D A]` valida URL autorizada y evita duplicados; 3) `[C A] llm_generate` `opportunity-hypothesis@v1` → `OpportunityHypothesis{leadRef, reviewArtifactRef, needSignals[{sourceRef, observation}], fitRationale, unknowns[], nextAction, priorityBand}`; 4) `[P E] save_artifact` nuevas oportunidades etiquetadas como hipótesis; sin patrón autorizado no se replica caso privado.
- **SOPs nativos:** `auditar-web-lead` (E/A), `investigar-leads` (E) solo para fichas aceptadas.
- **Capacidades:** `webstudio.audit.html` (A) solo artefacto aprobado, `vm.audit-web` (E); Places (E) solo en captación.
- **GAP:** `OpportunityHypothesis`; aprendizaje sin permiso se excluye; ausencia de web no es fallo; sin afirmar ventas.
- **Handoffs/UX/bitácora:** a Pedro/Ana; cartera con hipótesis; evaluación D04 y corte LAIA con cursor y sin spam.

# Juan — descomposición técnica granular D03

Ventana D03 (08:00–16:50), ocho sprints originales. Fuente [DIA-03 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-03.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-03.md` y dirección D03. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, Files, captura y proveedores.

## J-03-1 · Leer contrataciones confirmadas
- **Objetivo:** leer contrataciones confirmadas y obtener encargos identificados.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de `AcceptanceRecord`, `OfferDraft` y `AdvanceStatus` (condicionales); `[D A]` relaciona por `engagementRef` y revisión, marca documentación presente y huecos; 2) `[C A] llm_generate` `confirmed-engagements@v1` → `EngagementDossier{engagementRef, revision, acceptedBy, acceptedAt?, offerRef, documents[], pendingRefs[], gaps[]}`; 3) `[P E] save_artifact` encargos identificados; confirmado solo con `AcceptanceRecord`; Juan no declara cobro.
- **SOPs nativos:** `verificar-base-contacto` (E/A) referencia; `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** `clientes.case.read` (E, binding), `files.ts` (E); `clientes.case.open` (E) solo con aprobación y recibo.
- **GAP:** `EngagementDossier`; aceptación sin evidencia; permiso faltante; no CRM universal.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Antonio; expediente vivo con enlaces y pendientes.

## J-03-2 · Vincular propuesta y aceptación
- **Objetivo:** versiones exactas que vinculan propuesta y aceptación.
- **Cadena:** 1) `[L E]` `files.ts`/`import_pdf`/`inspect_pdf` sobre propuesta y aceptación (condicionales); `[D A]` compara hashes, fechas, `offerRef` y revisión; si la aceptación cita otra revisión ⇒ discrepancia; 2) `[C A] llm_generate` `proposal-acceptance-link@v1` → `ProposalAcceptanceLink{engagementRef, offerRef, offerRevision, acceptanceRef, versionMatch:boolean, evidenceRefs[], discrepancies[], unknowns[]}`; 3) `[P E] save_artifact` vínculos; no corrige ni reescribe documentos.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) origen; `plan-implementacion-piloto` (E) criterios.
- **Capacidades:** `files.ts` (E, hash/versión), `inspect_pdf` (E).
- **GAP:** `ProposalAcceptanceLink`; dos versiones; aceptación parcial; documento duplicado.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Antonio; expediente con versiones exactas y discrepancia visible.

## J-03-3 · Vincular justificantes con Antonio
- **Objetivo:** referencias conciliables de justificantes de anticipo con Antonio.
- **Cadena:** 1) `[L E]` `BankMovement`/`AdvanceDocument` de Antonio y `files.ts` para justificantes (condicionales); `[D A]` empareja por importe, moneda, fecha y referencia sin duplicar; 2) `[C A] llm_generate` `receipt-link@v1` → `ReceiptLink{engagementRef, movementRef?, documentRefs[], amount, currency, state:"vinculado"|"pendiente"|"discrepancia", evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` referencias conciliables; la conciliación contable la confirma Antonio.
- **SOPs nativos:** `conciliacion-mensual` (E) de Antonio; `recordar-pago-vencido` (E) no aplica.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); sin banco asumido.
- **GAP:** `ReceiptLink`; justificante duplicado; importe distinto; sin movimiento acreditado queda pendiente.
- **Handoffs/UX/bitácora:** a Antonio y Marcos; Documentos con estado; no confundir documento con cobro.

## J-03-4 · Revisar permisos y accesos delegados
- **Objetivo:** requisitos sin secretos en RAG; revisar permisos y accesos delegados.
- **Cadena:** 1) `[L E]` `CommercialDossier`, `ImplementationPlan` y `DocumentationRequirement` (condicionales); `[D A]` enumera accesos necesarios con mínimo privilegio y delegación; rechaza contraseñas o secretos en fichas/RAG; 2) `[C A] llm_generate` `access-requirements@v1` → `AccessRequirements{engagementRef, accessRefs[{system, purpose, scope, delegatedBy?}], secretRefs[], missingRefs[], status:"ready"|"pending"|"blocked", unknowns[]}`; 3) `[P E] save_artifact` requisitos; los secretos viven solo en store de secretos autorizado, nunca aquí.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) accesos delegados; `verificar-base-contacto` (E/A) referencia.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E); sin acceso directo a sistemas de cliente.
- **GAP:** `AccessRequirements`; secreto en ficha ⇒ rechazo; acceso ≠ aceptación ≠ cobro; permiso delegado sin evidencia.
- **Handoffs/UX/bitácora:** a Pedro y Marcos; expediente con requisitos; Alfonso confirma inicio y accesos.

## J-03-5 · Identificar documentación faltante
- **Objetivo:** checklist por encargo de documentación faltante.
- **Cadena:** 1) `[L E]` `EngagementDossier`, `DossierReadiness` y `files.ts` (condicionales); `[D A]` compara documentos requeridos por tipo y revisión y detecta ausentes/vencidos; 2) `[C A] llm_generate` `missing-docs@v1` → `DocumentChecklist{engagementRef, items[{kind, requiredFor, present:boolean, ownerRef, blocking}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` checklist por encargo; no crea documentos.
- **SOPs nativos:** `plan-implementacion-piloto` (E) requisitos; `verificar-base-contacto` (E/A) referencia.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E).
- **GAP:** `DocumentChecklist`; documento sin versión; duplicado; bloqueo real visible.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Antonio; expediente con pendientes y responsable.

## J-03-6 · Preparar solicitudes de información
- **Objetivo:** borradores pertinentes de solicitudes de información, sin envío automático.
- **Cadena:** 1) `[L E]` `DocumentChecklist`, `AccessRequirements` y contacto/solicitante (condicionales); `[D A]` comprueba canal, destinatario, permiso y mínima información necesaria; no pedir contraseñas por mensajería; 2) `[C A] llm_generate` `info-request@v1` → `InfoRequest{engagementRef, recipientRef?, channel, itemsRefs[], draft, permissionCheckRef, status:"draft"|"blocked", unknowns[]}`; 3) conectores Gmail/WhatsApp (E condicionales) solo como `prepare_email`/borrador; 4) `[P E] save_artifact` borradores; `[A A]` envío es operación separada con recibo único.
- **SOPs nativos:** `primer-contacto` (E/A) patrón; `verificar-base-contacto` (E/A) si hay duda.
- **Capacidades:** conectores (E condicionales), `vm.whatsapp-reply-prepare` (E) solo borrador.
- **GAP:** `InfoRequest`; sin evidencia de canal ⇒ `blocked`; incertidumbre no se repite; sin secretos en mensajes.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Antonio; cola con estado; LAIA registra solo recibo confirmado.

## J-03-7 · Conservar decisiones y preguntas
- **Objetivo:** fichas con procedencia de decisiones y preguntas, separadas de hipótesis.
- **Cadena:** 1) `[L E] recall_memory`/RAG y `save_artifact` de decisiones del día (condicionales); `[D A]` vincula cada decisión a aprobación registrada o evidencia de reunión; sin fuente ⇒ no es decisión; 2) `[C A] llm_generate` `decision-card@v1` → `DecisionCard{decisionRef, statement, epistemicType:"hecho"|"hipotesis"|"objetivo"|"historia"|"decision", evidenceRefs[], approvalRef?, scope, ownerRef, reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` fichas; toda admisión en RAG queda pendiente de revisión.
- **SOPs nativos:** ninguno activa conocimiento; `resumen-negocio` (E) formato; COG/RAG (N) referencia.
- **Capacidades:** RAG (E, descriptivo), `files.ts` (E); Kernel/aprobaciones (E) como referencia.
- **GAP:** `DecisionCard`; afirmación sin fuente; propuesta presentada como aprobación; revocación no reflejada.
- **Handoffs/UX/bitácora:** a LAIA y Alfonso; Documentos con procedencia; no activa RAG.

## J-03-8 · Resolver expedientes independientes
- **Objetivo:** resultados por encargo en expedientes independientes, sin bloquear el lote por un fallo.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `files.ts`; `[D A]` encola trabajo documental por `engagementRef` y requisito como tareas nativas independientes con clave idempotente, checkpoint y timeout; 2) `[C A] llm_generate` `dossier-outcome@v1` → `DossierOutcome{engagementRef, requirementRef, status:"done"|"pending"|"blocked"|"uncertain", evidenceRefs[], limitations[], unknowns[]}`; 3) `[P E] save_artifact` resultados por encargo; un error individual no detiene el resto; incertidumbre se reconcilia.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `revisar-pipeline` no.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), `clientes.case.read` (E).
- **GAP:** `DossierOutcome`; dos versiones; documento duplicado; evaluación D03 y corte LAIA con cursor y sin spam.
- **Handoffs/UX/bitácora:** a Marcos, Pedro, Antonio y LAIA; expedientes con estado real; propuesta D04 sin iniciar.

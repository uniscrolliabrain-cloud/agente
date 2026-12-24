# Juan — descomposición técnica granular D02

Ventana D02 (08:00–16:50), ocho sprints originales. Fuente [DIA-02 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-02.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-02.md` y dirección D02. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, Files, captura y proveedores.

## J-02-1 · Revisar oportunidades maduras
- **Objetivo:** expedientes candidatos de oportunidades maduras con referencias y huecos documentales.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de oportunidades y `CommercialSignal` (condicionales); `[D A]` agrupa por `opportunityRef` y revisión, comprueba estado y documentos presentes; 2) `[C A] llm_generate` `dossier-candidate@v1` → `CommercialDossier{opportunityRef, revision, sourceRefs[], offerRef?, permissionRefs[], documents[], evidenceRefs[], pendingRefs[], gaps[]}`; 3) `[P E] save_artifact` expedientes candidatos; no crea aceptación ni cierra oportunidades.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte candidato; `plan-implementacion-piloto` (E) referencia.
- **Capacidades:** `clientes.case.read` (E, binding), `files.ts` (E); `clientes.case.open` (E) solo con aprobación y recibo.
- **GAP:** `CommercialDossier`; permiso faltante; documento duplicado; no CRM universal.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Antonio; expediente vivo con enlaces y pendientes.

## J-02-2 · Verificar identidad y datos de contacto
- **Objetivo:** campos con evidencia: verificar identidad y base de contacto antes de comunicar.
- **Cadena:** 1) `[L E]` datos existentes (`TerritoryEvidence`, ficha aceptada, `Lead`) y canal previsto; `[S E/A] verificar-base-contacto` (`llm_generate→save_artifact`) → decisión candidata `VALIDO/NO VALIDO/DUDOSO` con razón y base registrable; 2) `[C A] llm_generate` `identity-fields@v1` → `IdentityVerification{leadRef, fields[{name, value?, sourceRef, verified, checkedAt}], channel, permissionStatus, unknowns[]}`; 3) `[D A]` valida que cada campo enlaza fuente y no deduce email/persona; `[P E] save_artifact` campos con evidencia.
- **SOPs nativos:** `verificar-base-contacto` (E/A); `investigar-leads` (E) no se usa aquí.
- **Capacidades:** `Clientes` (E), Places (E, límites), RAG (E) descriptivo; conectores (E condicionales).
- **GAP:** `IdentityVerification`; email público no autoriza publicidad; titularidad ambigua ⇒ handoff; no es asesoramiento jurídico.
- **Handoffs/UX/bitácora:** a Marcos y Carla; estado de permiso explícito; LAIA no confunde evaluación con permiso.

## J-02-3 · Preparar plantillas de propuesta
- **Objetivo:** borradores versionados de plantillas de propuesta con fuente, alcance y exclusiones.
- **Cadena:** 1) `[L E] recall_memory`/`save_artifact` de catálogo, oferta y `OfferKnowledgeCard`; `[D A]` selecciona versión vigente y evitar mezclar plantillas; 2) `[C A] llm_generate` `proposal-template@v1` → `ProposalTemplate{templateRef, version, offerRef, sections[], exclusions[], placeholders[], sourceRefs[], reviewRef?}`; 3) `[K A] vm.propuesta` (`client`, `scope` → `client`, `path`) como borrador HTML sandbox si procede; 4) `[P E] save_artifact` borradores versionados; no fija precio por LLM.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A) como patrón de secciones; `plan-implementacion-piloto` (E) anexo.
- **Capacidades:** `vm.propuesta` (E/A, sandbox, `reviewRequired`), `files.ts` (E).
- **GAP:** `ProposalTemplate`; precio sin snapshot; plantilla sin fuente; aprobación de uso por Marcos/fundador.
- **Handoffs/UX/bitácora:** a Marcos y Pedro; Documentos con versión y estado; sin envío.

## J-02-4 · Contrastar alcance y exclusiones con Pedro
- **Objetivo:** requisitos contrastados de alcance y exclusiones con Pedro.
- **Cadena:** 1) `[L E]` `ScopeOption`/`FeasibilityNote` de Pedro y `ProposalTemplate` (condicionales); `[D A]` comprueba que cada inclusión/exclusión tiene requisito y fuente; 2) `[C A] llm_generate` `scope-requirements@v1` → `ScopeRequirements{scopeRef, includes[], excludes[], prerequisitesRefs[], dataNeeded[], unknowns[], confirmedBy?}`; 3) `[P E] save_artifact` requisitos; lo no confirmado queda pendiente.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) límites y accesos; `auditar-web-lead` no.
- **Capacidades:** `files.ts` (E); `task-board-read.ts` (E) para tareas de contraste.
- **GAP:** `ScopeRequirements`; exclusión ausente; requisito sin fuente; no prometer acceso a sistemas de cliente.
- **Handoffs/UX/bitácora:** a Pedro y Marcos; requisitos visibles en propuesta y expediente.

## J-02-5 · Contrastar condiciones 50/50 con Antonio
- **Objetivo:** condiciones aprobadas o pendientes: contrastar 50/50 con Antonio y reflejarlas en el expediente.
- **Cadena:** 1) `[L E]` `PaymentTerms`/`AdvanceDocument` de Antonio y `ProposalTemplate` (condicionales); `[D A]` valida porcentajes (suman 100), moneda, hitos e impuestos pendientes; separa borrador/aprobado/recibo; 2) `[C A] llm_generate` `terms-check@v1` → `TermsCheck{offerRef, termsRef, coherenceFindings[], missingRefs[], approvalRef?, status:"approved"|"pending"|"blocked"}`; 3) `[P E] save_artifact` condición reflejada con estado; `[A A]` Juan no aprueba términos ni confirma cobro.
- **SOPs nativos:** `recordar-pago-vencido` (E/A) referencia; `preparar-propuesta-piloto` (E) contexto.
- **Capacidades:** `files.ts` (E), `vm.factura` (E) solo recibo de borrador ajeno; `sales.quote.calculate` (A) no aplica.
- **GAP:** `TermsCheck`; condición sin contrato; pago parcial; aprobación es de Alfonso/Antonio según contrato.
- **Handoffs/UX/bitácora:** a Antonio y Marcos; estado aprobado/pendiente visible en expediente.

## J-02-6 · Preparar registro de aceptación
- **Objetivo:** evidencia vinculable de aceptación; distinguir aceptación de acceso y de pago.
- **Cadena:** 1) `[L E]` `OfferDraft` versión, `CommercialDossier` y `AcceptancePlan` de Pedro (condicionales); `[D A]` comprueba que existe oferta versionada y criterios de aceptación aplicables; 2) `[C A] llm_generate` `acceptance-record@v1` → `AcceptanceRecord{engagementRef, deliveryRef?, criteria[], evidenceRefs[], acceptedBy?, acceptedAt?, limitations[], receiptRef?}`; si no hay aceptación explícita ⇒ campos vacíos y estado `pending`; 3) `[P E] save_artifact` evidencia vinculable; aceptación explícita y atribuible solo con fuente.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios de entrega; `preparar-propuesta-piloto` (E) oferta.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E); `clientes.case.open` (E) solo con aprobación y recibo; sin firma simulada.
- **GAP:** `AcceptanceRecord`; acceso ≠ aceptación ≠ cobro; aceptación no confirmada no se declara.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Antonio; expediente con evidencia y limitaciones.

## J-02-7 · Identificar decisiones del fundador
- **Objetivo:** bloqueos concretos que requieren decisión del fundador; sin simular su voluntad.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `Approvals` nativas y expedientes (condicionales); `[D A]` agrupa bloqueos por revisión/alcance/recurso y separa bloqueo real de espera; 2) `[C A] llm_generate` `founder-decisions@v1` → `FounderDecisionItem{blockerRef, contextRef, decisionNeeded, optionsRefs[], evidenceRefs[], revision, status:"pending"|"answered", humanDecisionRef?}`; 3) `[P E] save_artifact` bloqueos concretos; si ya existe aprobación registrada, se enlaza; si no, queda `pending`.
- **SOPs nativos:** `resumen-negocio` (E) formato; kernel de aprobaciones (E) como referencia de autoridad.
- **Capacidades:** Kernel/aprobaciones nativas (E); ninguna de efecto; no agrupar aprobaciones heterogéneas.
- **GAP:** `FounderDecisionItem`; decisión sin opciones o coste; no atribuir aprobación por relato.
- **Handoffs/UX/bitácora:** a Alfonso y LAIA; vista de bloqueos con evidencia; corte LAIA con cursor.

## J-02-8 · Indexar preguntas recurrentes
- **Objetivo:** fichas candidatas de preguntas recurrentes; sin activar RAG ni SOP.
- **Cadena:** 1) `[L E] recall_memory`/RAG sobre fuentes admitidas y `FaqCandidate`/`QuestionMap` (condicionales); `[D A]` deduplica por tema y comprueba vigencia de fuente; 2) `[C A] llm_generate` `knowledge-card@v1` → `KnowledgeCardCandidate{cardRef, topic, statement, sourceRefs[], segmentRefs[], epistemicType:"hecho"|"hipotesis"|"objetivo"|"historia"|"decision", validity, scope, ownerRef, reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` fichas candidatas; toda admisión queda pendiente de revisión y decisión.
- **SOPs nativos:** ninguno activa conocimiento; `resumen-negocio` (E) formato; COG/RAG (N) referencia documental.
- **Capacidades:** RAG (E, descriptivo), `files.ts` (E); no se registra capacidad ni se indexa sin aprobación.
- **GAP:** `KnowledgeCardCandidate`; tarjeta duplicada; propuesta sin evidencia; revocación; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a LAIA y profesionales; cola de conocimiento; evaluación D02 y bitácora reproducible.

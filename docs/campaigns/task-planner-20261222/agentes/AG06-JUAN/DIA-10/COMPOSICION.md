# Juan — descomposición técnica granular D10

Ventana D10 (08:00–16:50), ocho sprints originales. Fuente [DIA-10 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-10.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-10.md` y dirección D10. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, RAG, captura y proveedores.

## J-10-1 · Recuperar contexto autorizado de cliente
- **Objetivo:** ficha privada con contexto autorizado de cliente, minimizada y con permiso.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `ClientMap`, `DeliveryPackage`, `AcceptanceRecord`, `ConsentRecord` y `UsageRights` (condicionales); `[D A]` comprueba permiso por dato, minimiza y separa datos privados de derivados; retira lo no autorizado; 2) `[C A] llm_generate` `private-client-card@v1` → `PrivateClientCard{clientRef, engagementsRefs[], needsRefs[], permissionRefs[], authorizedInfoRefs[], restrictions[], unknowns[]}`; 3) `[P E] save_artifact` ficha privada; nunca se usa en derivados generales.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `revisar-pipeline` (E) formato.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding), RAG (E) descriptivo.
- **GAP:** `PrivateClientCard`; permiso genérico; dato sin minimizar; ficha filtrada a otro cliente.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Carla; Documentos privado; LAIA no usa ficha privada como hecho general.

## J-10-2 · Relacionar encargos y decisiones
- **Objetivo:** historia acreditada relacionando encargos y decisiones del cliente (contrato original, ampliación A2).
- **Cadena:** 1) `[L E]` `PrivateClientCard`, `AcceptanceRecord`, `ReviewOptions`, `EngagementSeparation` y `DocumentQueue` (condicionales); `[D A]` enlaza por `engagementRef` y `parentEngagementRef`, fecha y decisión documentada; interés no es decisión; 2) `[C A] llm_generate` `accredited-history@v1` → `AccreditedHistory{clientRef, entries[{at?, engagementRef, kind:"propuesta"|"aceptacion"|"ampliacion"|"entrega"|"cobro"|"decision", ref, evidenceRefs[], confirmed:boolean}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` historia acreditada; sin documento no es confirmada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), RAG (E) descriptivo.
- **GAP:** `AccreditedHistory`; decisión verbal; encargo duplicado; fecha ausente.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Documentos con evidencia; LAIA separa decisión de interés.

## J-10-3 · Vincular preguntas y entregas
- **Objetivo:** continuidad vinculando preguntas de clientes con entregas, guías y dudas posteriores.
- **Cadena:** 1) `[L E]` `PrivateClientCard`, `PostDeliveryQuestions`, `UsageGuide`, `IncidentReferral` y `GroundedAnswer` (condicionales); `[D A]` enlaza pregunta con entrega/versión y estado de respuesta; agrupa duplicados; 2) `[C A] llm_generate` `question-delivery-link@v1` → `QuestionDeliveryLink{items[{questionRef, engagementRef, deliveryRef?, guideVersion?, topic, answered:boolean, answerRef?, linkedIncidentRef?, evidenceRefs[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` continuidad; guía desactualizada se marca.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) guías; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `files.ts` (E); sin búsqueda web abierta.
- **GAP:** `QuestionDeliveryLink`; pregunta sin entrega; guía antigua; respuesta sin cita.
- **Handoffs/UX/bitácora:** a Carla, Pedro y LAIA; Documentos con citas; LAIA registra continuidad, no respuesta inventada.

## J-10-4 · Separar documentos de ampliación
- **Objetivo:** expediente independiente separando documentos de ampliación (A2) de los del contrato original.
- **Cadena:** 1) `[L E]` `EngagementSeparation`, `TermsDocuments`, `DocumentQueue` y `DossierStatus` (condicionales); `[D A]` verifica `engagementRef` nuevo y `parentEngagementRef`, sin reutilizar números ni documentos del contrato original; cada expediente con su versión; 2) `[C A] llm_generate` `independent-dossier@v1` → `IndependentDossier{expedientes[{engagementRef, parentEngagementRef?, documents[{docType, ref, version, sourceRefs[], state:"existente"|"borrador"|"ausente"}], separationChecks[], gaps[], unknowns[]}], summary}`; 3) `[P E] save_artifact` expediente independiente; sin mezclar contratos ni sobrescribir documentos.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `conciliacion-mensual` (E/A) aritmética si hay importes.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), `vm.propuesta` (A).
- **GAP:** `IndependentDossier`; documento del padre reutilizado; numeración duplicada; expediente incompleto.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y LAIA; Documentos por expediente; LAIA no mezcla encargos.

## J-10-5 · Revisar permisos y minimización
- **Objetivo:** alcance de uso revisando permisos y minimización de datos de cliente.
- **Cadena:** 1) `[L E]` `ConsentRecord`, `UsageRights`, `ReferenceConsent`, `PublicationRights` y accesos activos (condicionales); `[D A]` por dato y activo: permiso, finalidad, canal, caducidad y minimización; excesos se marcan para retirada; 2) `[C A] llm_generate` `use-scope@v1` → `UseScope{items[{itemRef, dataRef, purpose, allowed:boolean|"unknown", consentRefs[], restrictions[], expiry?, minimizationFinding, nextStep}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` alcance de uso; no revoca permisos por cuenta propia; sin autoridad jurídica.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), RAG (E) descriptivo.
- **GAP:** `UseScope`; permiso genérico; caducidad vencida; finalidad no declarada.
- **Handoffs/UX/bitácora:** a Carla, Ana y Alfonso; Documentos con permiso; LAIA no da por válido permiso verbal.

## J-10-6 · Generalizar aprendizaje sin identidad privada
- **Objetivo:** ficha general candidata que generalice aprendizaje sin identidad privada.
- **Cadena:** 1) `[L E] recall_memory`/RAG y `PrivateClientCard`, `AccreditedHistory`, `TestSuiteCandidate`, `GuideConsolidation` y `UsageRights` (condicionales); `[D A]` retira nombre, datos, cifras identificables y configuración privada; exige derecho de reutilización; 2) `[C A] llm_generate` `general-card@v1` → `GeneralCardCandidate{cardRef, kind:"patron"|"leccion"|"procedimiento"|"limite", title, body, sourceSegments[], abstractionChecks[], excludedPrivateRefs[], rightsRefs[], reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` ficha general candidata; sin activar RAG y sin identidad del cliente.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin registro de capacidad.
- **GAP:** `GeneralCardCandidate`; identidad filtrada; derecho ausente; revisión pendiente.
- **Handoffs/UX/bitácora:** a Pedro, Ana y LAIA; Documentos con abstracción; LAIA separa ficha candidata de activo.

## J-10-7 · Preparar contexto para Marcos y Pedro
- **Objetivo:** handoff pertinente de contexto para Marcos (comercial) y Pedro (técnico), minimizado.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `PrivateClientCard`, `AccreditedHistory`, `QuestionDeliveryLink` y `IndependentDossier` (condicionales); `[D A]` selecciona el contexto mínimo necesario por receptor; excluye lo no autorizado; 2) `[C A] llm_generate` `context-handoff@v1` → `ContextHandoff{handoffs[{handoffRef, toRef:"Marcos"|"Pedro", engagementRef, purpose, contextRefs[], excludedRefs[], permissionRefs[], status:"propuesto"|"enviado"|"recibido"}]}`; 3) `[P E] save_artifact` + `[P A]` handoff por tareas nativas; sin compartir ficha completa.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), RAG (E) descriptivo.
- **GAP:** `ContextHandoff`; exceso de contexto; permiso ausente; receptor sin finalidad.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; Documentos con purpose; LAIA registra handoff.

## J-10-8 · Atender nuevos expedientes
- **Objetivo:** continuidad atendiendo nuevos expedientes (I, K, L, M, N) sin parar los existentes.
- **Cadena:** 1) `[L E]` `DocumentQueue`, `IndependentDossier`, `DossierStatus`, `GuideRetrieval`, `MissingFinancial` y `RightsRegister` del día (condicionales); `[D A]` divide nuevos expedientes en tareas nativas independientes con clave idempotente por encargo y revisión, checkpoint por elemento; prioriza sin detener existentes; 2) `[C A] llm_generate` `dossier-continuity@v1` → `DossierContinuity{asOf, expedientes[{engagementRef, state:"completo"|"parcial"|"bloqueado", pendingRefs[], receiptRefs[], nextStep, unknowns[]}], batchSummary{completos, parciales, bloqueados}, gaps[]}`; 3) `[P E] save_artifact` continuidad; fallo individual no detiene expedientes independientes.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `resumen-negocio` (E) formato.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), RAG (E) descriptivo.
- **GAP:** `DossierContinuity`; expediente sin permiso; elemento fallido no se reintenta ciego; evaluación D10 y corte LAIA; propuesta D11 sin iniciar.
- **Handoffs/UX/bitácora:** a Antonio, Pedro y LAIA; Task Planner expedientes; LAIA registra recibos confirmados.

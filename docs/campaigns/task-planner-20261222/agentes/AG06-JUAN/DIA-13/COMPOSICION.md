# Juan — descomposición técnica granular D13

Ventana D13 (08:00–16:50), ocho sprints originales. Fuente [DIA-13 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-13.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-13.md` y dirección D13 (caja y cartera futura; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias.

## J-13-1 · 08:00–08:50 · Revisar compromisos y documentos pendientes
- **Objetivo:** cola actual de compromisos y documentos pendientes.
- **Cadena:** 1) `[L E]` PG, Files, `PriorityPortfolio`, `CommercialTerms` y `CommunicationRights` (condicionales); `[D A]` por compromiso o documento: origen, versión, vigencia, propietario y estado; separa original de copia; deduplica por referencia y versión; 2) `[C A] llm_generate` `document-queue@v1` → `DocumentQueue{queueRef, asOf, items[{itemRef, kind, originRef, version, validity, owner, state, nextStep}], duplicates[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` cola actual; sin modificar originales.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** PG (E), `files.ts` (E, hash y versión), `save_artifact` (E).
- **GAP:** `DocumentQueue`; copia tomada como original; versión sin vigencia; documento sin propietario.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Documentos con versión; LAIA registra pendiente documental.

## J-13-2 · 09:00–09:50 · Comprobar referencias a originales
- **Objetivo:** disponibilidad o ausencia comprobando referencias a originales (Drive, GitHub, OPPO).
- **Cadena:** 1) `[L E]` Drive, GitHub, OPPO (E condicionales), `DocumentQueue` y `SourceRegistry` (condicionales); `[D A]` por referencia: disponibilidad comprobada, fecha de comprobación y huella si consta; ausencia se registra como limitación, no como error inventado; sin descargar ni modificar contenido no autorizado; 2) `[C A] llm_generate` `original-reference-check@v1` → `OriginalReferenceCheck{checkRef, asOf, items[{ref, repository, pathRef, available:boolean|null, checkedAt, hash?, limitation?}], unavailable[], unknowns[]}`; 3) `[P E] save_artifact` disponibilidad o ausencia; sin replicar originales sin permiso.
- **SOPs nativos:** `auditar-web-lead` (E/A) patrón de evidencia; `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** Drive (E condicional), GitHub (E condicional), OPPO (E condicional); sin asumir scope ni credenciales.
- **GAP:** `OriginalReferenceCheck`; disponibilidad supuesta; ausencia ocultada; origen no verificable.
- **Handoffs/UX/bitácora:** a Marcos, Ana y LAIA; Documentos con fecha de comprobación; LAIA registra limitación de fuente.

## J-13-3 · 10:00–10:50 · Revisar vigencia de decisiones
- **Objetivo:** fichas actualizadas candidatas revisando vigencia de decisiones.
- **Cadena:** 1) `[L E]` RAG, PG, `DecisionRecord`, `ExploratoryContext` y `CommercialTerms` (condicionales); `[D A]` por decisión: fecha, responsable, alcance y estado (vigente, sustituida, exploratoria); el acuerdo exploratorio con J y la oportunidad R siguen exploratorios; una decisión sin registro queda `pendiente`; 2) `[C A] llm_generate` `decision-validity@v1` → `DecisionValidity{validityRef, asOf, decisions[{decisionRef, scope, decidedAt, decidedBy?, state:\\\"vigente\\\"|\\\"sustituida\\\"|\\\"exploratoria\\\"|\\\"pendiente\\\"}], conflicts[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` fichas candidatas + `[P A]` handoff a Marcos, LAIA y Alfonso; sin atribuir decisiones no registradas.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste; `revisar-pipeline` (E) patrón.
- **Capacidades:** RAG (E), PG (E), `files.ts` (E).
- **GAP:** `DecisionValidity`; decisión supuesta; exploratorio como vigente contractual; conflicto no señalado.
- **Handoffs/UX/bitácora:** a Marcos, LAIA y Alfonso; Documentos con estado; `humanDecisionRef` vacío si no hay registro.

## J-13-4 · 11:00–11:50 · Identificar conocimiento faltante por profesional
- **Objetivo:** preguntas de conocimiento faltante por profesional.
- **Cadena:** 1) `[L E]` RAG, tareas nativas, `KnowledgeHandoff`, `KnowledgeMap`, `PracticeCandidate` y `DocumentQueue` (condicionales); `[D A]` por profesional: conocimiento o documento faltante con evidencia; convierte cada hueco en pregunta concreta con destinatario; un hueco sin evidencia queda `pendiente`; 2) `[C A] llm_generate` `knowledge-gap-question@v1` → `KnowledgeGapQuestion{gapsRef, period, questions[{questionRef, professionalRef, missingTopic, evidenceRefs[], blocking, status:\\\"abierta\\\"}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` preguntas + `[P A]` handoff a Marcos, Pedro, Ana, Carla, Antonio y LAIA; sin pedir credenciales ni datos sensibles.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica; `revisar-pipeline` (E) patrón.
- **Capacidades:** RAG (E), tareas nativas (E), `ask_user` (E).
- **GAP:** `KnowledgeGapQuestion`; pregunta sin destinatario; hueco inventado; bloqueo no visible.
- **Handoffs/UX/bitácora:** a equipo y LAIA; Documentos con estado; LAIA registra huecos como dependencias.

## J-13-5 · 12:00–12:50 · Preparar recursos para siguiente quincena
- **Objetivo:** fichas pertinentes de recursos para la siguiente quincena.
- **Cadena:** 1) `[L E]` Files, RAG, `KnowledgeGapQuestion`, `RenewalOption`, `NextWindowPlan`, `ContentInventory` y `SourceRegistry` (condicionales); `[D A]` selecciona por profesional y frente guías, plantillas y expedientes con fuente; excluye material caducado o sin derecho; cada ficha con versión y vínculo; 2) `[C A] llm_generate` `continuity-resource@v1` → `ContinuityResource{resourcesRef, windowRef, resources[{resourceRef, kind, title, version, sourceRefs[], rightsStatus, owner, ready:boolean}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` fichas pertinentes + `[P A]` handoff a Marcos, Pedro, Ana, Carla, Antonio y LAIA; sin activar recursos.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** `files.ts` (E), RAG (E), `save_artifact` (E).
- **GAP:** `ContinuityResource`; recurso caducado; derecho no verificado; ficha sin vínculo.
- **Handoffs/UX/bitácora:** a equipo y LAIA; Documentos con versión; LAIA registra recurso preparado, no activado.

## J-13-6 · 13:00–13:50 · Revisar obligaciones con Antonio
- **Objetivo:** fechas verificadas de obligaciones revisadas con Antonio.
- **Cadena:** 1) `[L E]` PG, Files, `CostCalendar`, `CashPosition`, `EngagementTracking` y `CommercialTerms` (condicionales); `[D A]` por obligación: fecha, fuente, importe en decimal y moneda, estado y documentación asociada; fecha sin fuente queda `pendiente`; separa obligación contractual de recordatorio; 2) `[C A] llm_generate` `obligation-date@v1` → `ObligationDate{datesRef, asOf, obligations[{obligationRef, engagementRef?, dueAt, sourceRef, amount?, currency?, documentationRefs[], status}], unverified[], conflicts[], unknowns[]}`; 3) `[P E] save_artifact` fechas verificadas + `[P A]` handoff a Antonio y LAIA; sin emitir avisos de cobro.
- **SOPs nativos:** `conciliacion-mensual` (E/A) exactitud; `recordar-pago-vencido` (E) no cobra.
- **Capacidades:** PG (E), `files.ts` (E), `ask_user` (E).
- **GAP:** `ObligationDate`; fecha supuesta; obligación sin documento; recordatorio como deuda.
- **Handoffs/UX/bitácora:** a Antonio y LAIA; Documentos con fecha de corte; LAIA registra obligación documentada.

## J-13-7 · 15:00–15:50 · Revisar recuperación y copias existentes
- **Objetivo:** evidencia o limitación revisando recuperación y copias existentes.
- **Cadena:** 1) `[L E]` PG, Files, `DocumentQueue`, `SourceRegistry` y registros de copia existentes (condicionales); `[D A]` por activo: copia existente, fecha, ubicación referenciada y prueba de restauración disponible; si no hay evidencia ⇒ limitación explícita; sin ejecutar restauración ni borrar; 2) `[C A] llm_generate` `backup-evidence@v1` → `BackupEvidence{backupRef, asOf, items[{assetRef, backupRef?, lastBackupAt?, restorationEvidenceRef?, state:\\\"evidenciada\\\"|\\\"sin_evidencia\\\"|\\\"pendiente\\\"}], limitations[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` evidencia o limitación + `[P A]` handoff a Antonio y LAIA; sin tocar copias.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste; `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** PG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `BackupEvidence`; copia supuesta; restauración no probada; limitación omitida.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y Marcos; Documentos con fecha; LAIA registra limitación de recuperación.

## J-13-8 · 16:00–16:50 · Mantener expedientes y elevar riesgos
- **Objetivo:** continuidad manteniendo expedientes y elevando riesgos.
- **Cadena:** 1) `[L E]` runtime (E, solo lectura de estado), LAIA, RAG, `DocumentQueue`, `DecisionValidity`, `ContinuityResource`, `BackupEvidence` y `CommunicationRights` (condicionales); `[D A]` versiona expedientes por cliente y frente; separa expediente de cliente activo, de negociación y exploratorio; conserva J y R como exploratorios; consolida solo hechos con recibo; eleva riesgos documentales o de fuente sin resolver; 2) `[C A] llm_generate` `continuity-expedient@v1` → `ContinuityExpedient{expedientsRef, period, records[{recordRef, kind:\\\"cliente\\\"|\\\"negociacion\\\"|\\\"exploratorio\\\"|\\\"aprendizaje\\\", ref, version, sourceRefs[], status}], risks[{riskRef, description, severity, ownerSuggestion, blocking}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA, Marcos y fundador; sin cerrar expedientes ni convertir exploratorio en contrato.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica; `revisar-pipeline` (E) patrón.
- **Capacidades:** RAG (E), `files.ts` (E), PG (E), `save_artifact` (E).
- **GAP:** `ContinuityExpedient`; exploratorio como contrato; expediente sin versión; riesgo omitido.
- **Handoffs/UX/bitácora:** a LAIA, Marcos, fundador y Alfonso; Documentos con versión; LAIA conserva separación entre expediente y contrato.

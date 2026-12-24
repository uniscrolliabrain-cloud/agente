# Juan — descomposición técnica granular D06

Ventana D06 (08:00–16:50), ocho sprints originales. Fuente [DIA-06 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-06.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-06.md` y dirección D06. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, fuentes oficiales, asesoría, Calendar y proveedores.

## J-06-1 · Inventariar obligaciones conocidas
- **Objetivo:** registro con fuente de obligaciones conocidas, separando confirmadas de supuestas.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `ObligationRecord`, `TaxEvent`, `FiscalRequirement` y expedientes (condicionales); `[D A]` normaliza obligación, sujeto, periodo, vencimiento, fuente y estado; deduplica por clave estable; 2) `[C A] llm_generate` `obligation-inventory@v1` → `ObligationInventory{asOf, obligations[{obligationRef, subjectRef, kind, dueOn?, sourceRefs[], status:"conocida"|"supuesta"|"vencida"|"cumplida", unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` registro con fuente; obligación sin fuente es `supuesta`, no confirmada.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); sin calendario fiscal propio.
- **GAP:** `ObligationInventory`; obligación no documentada; calendario contractual de J; asesoría pendiente.
- **Handoffs/UX/bitácora:** a Antonio y Alfonso; Documentos con estado; LAIA separa conocida de confirmada.

## J-06-2 · Consultar fuentes oficiales pertinentes
- **Objetivo:** requisitos fechados extraídos de fuentes oficiales pertinentes.
- **Cadena:** 1) `[L E] read_web`/fuentes oficiales autorizadas y `ObligationInventory` (condicionales); `[D A]` registra URL, fecha de consulta, vigencia y texto literal; si la fuente no es accesible ⇒ `blocked`; 2) `[C A] llm_generate` `official-requirement@v1` → `OfficialRequirement{requirementRef, topic, authority, sourceRefs[], consultedAt, effectiveFrom?, effectiveTo?, excerpt, interpretationLimits[], unknowns[]}`; 3) `[P E] save_artifact` requisitos fechados; sin asumir jurisdicción ni vigencia no leída.
- **SOPs nativos:** `auditar-web-lead` (E/A) solo lectura pública; `verificar-base-contacto` no.
- **Capacidades:** `read_web` (E), `vm.audit-web` (E) texto público; `files.ts` (E).
- **GAP:** `OfficialRequirement`; fuente oficial caída; cambio normativo posterior; no es asesoría jurídica.
- **Handoffs/UX/bitácora:** a Antonio, Alfonso y asesor; Documentos con fecha y extracto; LAIA no afirma obligación sin fuente.

## J-06-3 · Separar interpretación y obligación confirmada
- **Objetivo:** preguntas para asesor separando interpretación de obligación confirmada.
- **Cadena:** 1) `[L E]` `ObligationInventory`, `OfficialRequirement` y `AdminImplications` de Antonio (condicionales); `[D A]` compara texto literal, hecho aplicable y conclusión; toda inferencia se etiqueta interpretación; 2) `[C A] llm_generate` `obligation-classify@v1` → `ObligationReview{items[{itemRef, obligationRef, literalTextRefs[], factsRefs[], interpretation, confirmed:boolean, basis, riskIfWrong, pendingQuestion?}], advisorQuestions[], unknowns[]}`; 3) `[P E] save_artifact` preguntas para asesor; ninguna interpretación se guarda como hecho confirmado.
- **SOPs nativos:** `verificar-base-contacto` (E/A) patrón interpretativo; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin asesoría automática.
- **GAP:** `ObligationReview`; falta de asesor; hecho aplicable incierto; concurrencia de normas.
- **Handoffs/UX/bitácora:** a Antonio, Alfonso y asesor humano; Documentos con dicotomía explícita; LAIA no consolida interpretación como hecho.

## J-06-4 · Revisar documentación económica
- **Objetivo:** discrepancias en la documentación económica revisada con Antonio.
- **Cadena:** 1) `[L E]` `LedgerReconciliation`, `CollectionFollowup`, `BalanceDocument`, `AdvanceCondition` y documentos económicos (condicionales); `[D A]` concilia partidas con importes exactos y moneda; discrepancia = diferencia documentada, no error imputado; 2) `[C A] llm_generate` `economic-discrepancy@v1` → `EconomicDiscrepancy{documentsRefs[], items[{itemRef, kind:"importe"|"fecha"|"titular"|"referencia"|"falta", expectedRef, observedRef, difference?, currency?, severity, nextStep}], unknowns[]}`; 3) `[P E] save_artifact` discrepancias con evidencia; Antonio confirma la conciliación.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `recordar-pago-vencido` no.
- **Capacidades:** `inspect_pdf` (E), `files.ts` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `EconomicDiscrepancy`; documento ilegible; importe sin soporte; sin acusar a persona.
- **Handoffs/UX/bitácora:** a Antonio y Marcos; Documentos con evidencia; LAIA registra discrepancia, no cobro.

## J-06-5 · Preparar expedientes de colaboración
- **Objetivo:** dossier exploratorio de colaboración con requisitos, permisos y riesgos (incluye J ficticio).
- **Cadena:** 1) `[L E]` `AgreementOptions`, `CollaborationEconomics`, `AdminImplications`, `PartnerFeasibility` y `UsageRights` (condicionales); `[D A]` agrupa por aliado: condiciones, obligaciones, permisos, datos a intercambiar y pendientes; 2) `[C A] llm_generate` `collaboration-dossier@v1` → `CollaborationDossier{dossierRef, allyRef, summary, conditionsRefs[], adminRefs[], permissionRefs[], dataFlows[], openQuestions[], unknowns[], status:"exploratorio"}`; 3) `[P E] save_artifact` dossier exploratorio; sin contrato, firma ni compromiso.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin firma electrónica.
- **GAP:** `CollaborationDossier`; condición sin fuente; intercambio de datos sin base; contrato no revisado por asesor.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y Pedro; Documentos con estado exploratorio; LAIA no confunde dossier con acuerdo.

## J-06-6 · Revisar permisos de intervención
- **Objetivo:** requisitos de permisos de intervención sobre sistemas de cliente (ficha Google E, web, reservas).
- **Cadena:** 1) `[L E]` `AccessBlockers`, `ConsentRecord`, `ScopeLimit` y `GoogleProfileChecklist` (condicionales); `[D A]` comprueba titularidad, consentimiento del titular, alcance, caducidad y separación por sistema; 2) `[C A] llm_generate` `intervention-permission@v1` → `InterventionPermission{systemRef, engagementRef, ownerRef, scope[], consentRefs[], verificationRefs[], expiry?, status:"autorizado"|"pendiente"|"denegado", restrictions[], unknowns[]}`; 3) `[P E] save_artifact` requisitos; sin permiso ⇒ pendiente; permisos de E en revisión del titular.
- **SOPs nativos:** `plan-implementacion-piloto` (E) accesos delegados; `verificar-base-contacto` (E/A).
- **Capacidades:** Kernel/aprobaciones (E) referencia, `files.ts` (E); Composio (E condicional).
- **GAP:** `InterventionPermission`; consentimiento verbal; titularidad de ficha dudosa; acceso técnico ≠ permiso de cambio.
- **Handoffs/UX/bitácora:** a Pedro, Alfonso y Marcos; Documentos por sistema; LAIA registra permiso solo con fuente.

## J-06-7 · Proponer fechas verificadas en agenda
- **Objetivo:** borradores de eventos con fechas verificadas en agenda (exploraciones con aliados, publicación de E si se autoriza).
- **Cadena:** 1) `[L E]` `/api/agenda`/Calendar (E condicional), `ExplorationSlots`, `ReviewOptions` y `InterventionPermission` (condicionales); `[D A]` comprueba disponibilidad declarada, zona `Atlantic/Canary`, festivos y ventanas permitidas; no inventa huecos; 2) `[C A] llm_generate` `event-proposal@v1` → `EventProposal{proposalRef, purpose, start, end, timezone, attendeesRefs[], basisRefs[], conflicts[], status:"draft"|"blocked", unknowns[]}`; 3) `[S E/A] agendar-discovery-call` (`prepare_event→save_artifact`) como propuesta; `[P E] save_artifact` borradores de eventos; `[A E]` `prepare_event` no confirma asistencia.
- **SOPs nativos:** `agendar-discovery-call` (E/A), `primer-contacto` no.
- **Capacidades:** Calendar (E condicional), `prepare_event` (E), `files.ts` (E).
- **GAP:** `EventProposal`; calendario no conectado ⇒ `blocked`; fecha sin verificar; publicación fuera de disponibilidad se pospone.
- **Handoffs/UX/bitácora:** a Marcos, LAIA y Alfonso; Agenda con borrador; recibo solo si hay confirmación real.

## J-06-8 · Elevar decisiones y mantener administración
- **Objetivo:** continuidad de administración y decisiones elevadas a Alfonso/fundador.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `ObligationReview`, `CollaborationDossier`, `InterventionPermission` y `EventProposal` (condicionales); `[D A]` agrupa decisiones pendientes por responsable y comprueba evidencia y fecha; 2) `[C A] llm_generate` `admin-escalation@v1` → `AdminEscalation{items[{itemRef, decision, contextRefs[], evidenceRefs[], optionsRefs[], ownerRef, dueOn?, status:"pendiente"|"resuelta"}], continuityItems[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Alfonso, Antonio y fundador; sin resolver por cuenta propia.
- **SOPs nativos:** `resumen-negocio` (E) formato; `verificar-base-contacto` (E/A) aporte.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), RAG (E).
- **GAP:** `AdminEscalation`; decisión sin responsable; vencimiento sin fuente; evaluación D06 y corte LAIA; propuesta D07 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, Antonio y fundador; Documentos con estado; LAIA mantiene continuidad con cursor.

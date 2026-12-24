# Juan — descomposición técnica granular D12

Ventana D12 (08:00–16:50), ocho sprints originales. Fuente [DIA-12 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-12.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-12.md` y dirección D12 (alianzas y expansión; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; R es una oportunidad compartida ficticia.

## J-12-1 · 08:00–08:50 · Leer oportunidades exploratorias
- **Objetivo:** contexto de oportunidades exploratorias registrando antecedentes.
- **Cadena:** 1) `[L E]` Ventas, PG, `OpportunityRecord`, `PartnerCandidate` y `MarketHypothesis` (condicionales); `[D A]` reúne antecedentes por oportunidad y decisión; separa hecho registrado de hipótesis; una oportunidad exploratoria no es contrato; 2) `[C A] llm_generate` `exploratory-context@v1` → `ExploratoryContext{contextRef, period, items[{ref, kind, antecedentsRefs[], decisionsRefs[], status:\"exploratoria\"|\"negociacion\"|\"contratada\", unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` contexto; sin atribuir acuerdos.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** PG (E), `clientes.case.read` (E, binding), `files.ts` (E).
- **GAP:** `ExploratoryContext`; oportunidad como contrato; decisión sin registro; antecedente duplicado.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y LAIA; Documentos con estado; LAIA registra hecho y decisión separados.

## J-12-2 · 09:00–09:50 · Recuperar referencias de sectores nuevos
- **Objetivo:** mapa de conocimiento con referencias de sectores nuevos.
- **Cadena:** 1) `[L E]` GitHub (repos de referencia), búsqueda/`read_web`, `SourcedNotes` y `SourceRegistry` (condicionales); `[D A]` exige URL, fecha y extracto por referencia; descarta fuentes no verificables o duplicadas; marca licencia o derecho de uso cuando conste; 2) `[C A] llm_generate` `knowledge-map@v1` → `KnowledgeMap{mapRef, sectorRef, references[{ref, title, url, consultedAt, excerptRef, license?}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` mapa de conocimiento; sin cita no hay referencia.
- **SOPs nativos:** `auditar-web-lead` (E/A) patrón de evidencia pública; `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** `read_web` (E), `files.ts` (E), `save_artifact` (E); sin clonar ni activar repos.
- **GAP:** `KnowledgeMap`; licencia no verificada; fuente caducada; copia de contenido con derechos.
- **Handoffs/UX/bitácora:** a Pedro, Ana y LAIA; Documentos con fuentes; LAIA registra referencias no activadas.

## J-12-3 · 10:00–10:50 · Preparar dossier de alianza
- **Objetivo:** propuesta no contractual de alianza con Marcos, incluidas derivaciones sin exclusividad.
- **Cadena:** 1) `[L E]` Files, Marcos, `PartnerCandidate`, `CollaborationOffer`, `ExploratoryContext` y `CommunicationRights` (condicionales); `[D A]` redacta alcance exploratorio: derivaciones de clientes solo con permiso, sin exclusividad, sin compromisos no aprobados; R queda como oportunidad compartida no contratada; estado `exploratorio`; 2) `[C A] llm_generate` `partnership-dossier@v1` → `PartnershipDossier{dossierRef, version, partnerRef, scopeDraft, nonExclusivity:true, exclusions[], economicsRef, technicalRefs[], sharedOpportunityRefs[], status:\"exploratorio\", approvalRequired:true, unknowns[]}`; 3) `[P E] save_artifact` propuesta no contractual + `[P A]` handoff a Marcos y fundador; sin firmar ni enviar compromisos.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A) patrón; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** `files.ts` (E), `save_artifact` (E), `ask_user` (E) para confirmaciones.
- **GAP:** `PartnershipDossier`; exclusividad incluida; derivación sin permiso; R presentada como contratada.
- **Handoffs/UX/bitácora:** a Marcos, fundador, LAIA y Alfonso; Documentos con versión; `approvalRequired` visible.

## J-12-4 · 11:00–11:50 · Identificar requisitos técnicos y permisos
- **Objetivo:** checklist de requisitos técnicos y permisos para la alianza.
- **Cadena:** 1) `[L E]` Pedro, Files, `ViabilityMap`, `CompatibilityMatrix`, `CapabilityStatus` y `RightsStatus` (condicionales); `[D A]` enumera requisitos de integración, identidad, scope, permisos de datos y derechos de comunicación; requisito no verificado queda `pendiente`; sin activar proveedores; 2) `[C A] llm_generate` `tech-permission-checklist@v1` → `TechPermissionChecklist{checklistRef, dossierRef, items[{itemRef, kind:\"tecnico\"|\"permiso\", description, status:\"ok\"|\"pendiente\"|\"bloqueado\", evidenceRef}], blockers[], unknowns[]}`; 3) `[P E] save_artifact` checklist + `[P A]` handoff a Pedro, Marcos y LAIA; sin activar nada.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste; `plan-implementacion-piloto` (E) pasos.
- **Capacidades:** `files.ts` (E), registro de capacidades (E solo lectura), `ask_user` (E).
- **GAP:** `TechPermissionChecklist`; requisito técnico omitido; permiso genérico; proveedor tomado como activo.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y LAIA; Documentos con estado; LAIA registra bloqueo técnico o de permiso.

## J-12-5 · 12:00–12:50 · Preparar documentación económica
- **Objetivo:** escenarios vinculados en la documentación económica con Antonio.
- **Cadena:** 1) `[L E]` Antonio, PG, `RevenueForecast`, `ScenarioComparison`, `AcquisitionCost`, `CashContinuity` y `PartnershipDossier` (condicionales); `[D A]` vincula cada escenario con su fuente y etiqueta (`previsión`, `supuesto`); aritmética exacta en decimal con moneda; separa caja actual de ingreso potencial; 2) `[C A] llm_generate` `economic-doc@v1` → `EconomicDocumentation{docRef, version, dossierRef, currency, scenariosRefs[], cashGuardrailRef?, assumptions[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` escenarios vinculados + `[P A]` handoff a Antonio, Marcos y LAIA; sin emitir facturas ni condiciones.
- **SOPs nativos:** `conciliacion-mensual` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `files.ts` (E), `sales.quote.calculate` (A) solo referencia.
- **GAP:** `EconomicDocumentation`; escenario sin fuente; previsión como cobro; moneda sin declarar.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y LAIA; Documentos con versión; LAIA separa escenario de obligación.

## J-12-6 · 13:00–13:50 · Revisar fuentes y derechos de comunicación
- **Objetivo:** registro de fuentes y derechos de comunicación con Ana y Carla.
- **Cadena:** 1) `[L E]` Ana, Carla, Files, `CollabDossier`, `ExpansionPrototype`, `KnowledgeMap`, `RightsStatus` y `PermissionScope` (condicionales); `[D A]` por pieza: fuente, autoría, licencia, permiso por canal y vigencia; pieza sin derecho documentado queda bloqueada; marca de terceros no se usa sin permiso; 2) `[C A] llm_generate` `communication-rights@v1` → `CommunicationRights{rightsRef, dossierRef, pieces[{pieceRef, version, sourceRefs[], license?, permissionRef?, allowedChannels[], status:\"ok\"|\"bloqueado\"|\"pendiente\"}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` registro + `[P A]` handoff a Ana, Carla y LAIA; sin publicar.
- **SOPs nativos:** `verificar-base-contacto` (E/A) contraste de derechos; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), RAG (E), `ask_user` (E); sin autoridad jurídica.
- **GAP:** `CommunicationRights`; licencia no verificada; marca de socio sin permiso; derecho por canal incompleto.
- **Handoffs/UX/bitácora:** a Ana, Carla y LAIA; Documentos con estado; LAIA registra pieza bloqueada por derecho.

## J-12-7 · 15:00–15:50 · Elevar dependencias a LAIA y fundador
- **Objetivo:** decisiones sobre dependencias para LAIA y fundador.
- **Cadena:** 1) `[L E]` tareas nativas, PG, `PartnershipDossier`, `TechPermissionChecklist`, `EconomicDocumentation` y `CommunicationRights` (condicionales); `[D A]` agrupa dependencias que requieren decisión humana: firma, exclusividad (excluida), gasto, permisos, activación de proveedor; cada dependencia con responsable, plazo y efecto de bloqueo; 2) `[C A] llm_generate` `dependency-escalation@v1` → `DependencyEscalation{escalationRef, dependencies[{dependencyRef, kind, description, ownerSuggestion, blocking, reversible}], decisionNeeded, humanDecisionRef?, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA, fundador y Alfonso; sin aprobación simulada.
- **SOPs nativos:** `plan-implementacion-piloto` (E) pasos; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** `ask_user` (E), Kernel/aprobaciones nativas (E), tareas nativas (E).
- **GAP:** `DependencyEscalation`; dependencia sin responsable; decisión supuesta; bloqueo no visible.
- **Handoffs/UX/bitácora:** a LAIA, fundador y Alfonso; Documentos con estado; `humanDecisionRef` vacío hasta aprobación registrada.

## J-12-8 · 16:00–16:50 · Conservar aprendizaje y expedientes actuales
- **Objetivo:** continuidad conservando aprendizaje y expedientes, incluido el acuerdo exploratorio con J sin convertirlo en venta.
- **Cadena:** 1) `[L E]` RAG, Files, `PartnershipDossier`, `ExploratoryContext`, `PracticeCandidate` y `CommunicationRights` (condicionales); `[D A]` versiona expedientes y separa expediente de cliente activo de expediente de alianza; el acuerdo exploratorio con J se conserva como `exploratorio`, nunca como venta ni contrato; solo consolida aprendizaje con hecho registrado; 2) `[C A] llm_generate` `record-keeping@v1` → `RecordKeeping{keepingRef, period, records[{recordRef, kind:\"cliente\"|\"alianza\"|\"aprendizaje\", ref, version, status, evidenceRefs[]}], learnings[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` aprendizaje y expedientes; sin archivar como contrato lo exploratorio.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica; `revisar-pipeline` (E) patrón.
- **Capacidades:** RAG (E), `files.ts` (E), PG (E), `save_artifact` (E).
- **GAP:** `RecordKeeping`; acuerdo exploratorio como venta; expediente sin versión; aprendizaje como hecho sin recibo.
- **Handoffs/UX/bitácora:** a LAIA, Marcos, fundador y Alfonso; Documentos con versión y estado; LAIA conserva la separación entre expediente exploratorio y contrato.

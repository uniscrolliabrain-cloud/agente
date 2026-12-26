# Juan — descomposición técnica granular D14

Ventana D14 (08:00–16:50), ocho sprints originales. Fuente [DIA-14 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-14.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-14.md` y dirección D14 (una empresa en marcha; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias.

## J-14-1 · 08:00–08:50 · Mantener administración y captura
- **Objetivo:** actividad actual con origen, versión, vigencia, acceso, estado y vínculos reales.
- **Cadena:** 1) `[L E]` Files, PG, tareas nativas y `DocVersion` (condicionales); `[D A]` resuelve referencias y permisos; distingue original, interpretación, hecho, hipótesis e instrucción aprobada; identifica ausencia o contradicción; no sobrescribe originales; 2) `[C A] llm_generate` `admin-status@v1` → `AdminStatus{statusRef, asOf, items[{ref, kind, origin, version, validity, access, state, links[], nextAction?}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` estado; sin capturar ni activar por esta vía.
- **SOPs nativos:** `resumen-negocio` (E) formato; `revisar-pipeline` (E) no aplica.
- **Capacidades:** `files.ts` (E), PG (E), tareas nativas (E), `save_artifact` (E).
- **GAP:** `AdminStatus`; original sobrescrito; instrucción no aprobada como vigente; ausencia oculta.
- **Handoffs/UX/bitácora:** a LAIA, Pedro y Antonio; Documentos con versión; LAIA registra estado documental.

## J-14-2 · 09:00–09:50 · Reconstruir quincena desde acontecimientos
- **Objetivo:** cronología de la quincena reconstruida desde acontecimientos y recibos.
- **Cadena:** 1) `[L E]` PG, recibos, Files y `EventRecord` (condicionales); `[D A]` ordena por fecha y referencia; cada hecho exige recibo, fuente o registro; un documento preparado no es hecho; deduplica acontecimientos repetidos; 2) `[C A] llm_generate` `events-rebuild@v1` → `EventsRebuild{rebuildRef, windowRef, items[{eventRef, at, kind, refs[], sourceRefs[], evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA y fundador; sin construir hechos no registrados.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), recibos runtime (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `EventsRebuild`; hecho sin recibo; evento duplicado; borrador como acontecimiento.
- **Handoffs/UX/bitácora:** a LAIA, fundador y Pedro; Documentos con cronología; LAIA registra hechos verificados.

## J-14-3 · 10:00–10:50 · Distinguir patrimonio recuperado y nuevo
- **Objetivo:** inventario que distingue patrimonio recuperado de piezas nuevas.
- **Cadena:** 1) `[L E]` Files, RAG y `KnowledgeCard` (condicionales); `[D A]` por pieza: origen recuperado o nuevo, versión, fuente, derecho y estado; pieza nueva sin fuente ni revisión no entra como patrimonio; recuperado conserva procedencia; 2) `[C A] llm_generate` `patrimony-inventory@v1` → `PatrimonyInventory{inventoryRef, asOf, items[{itemRef, origin, version, sourceRefs[], rightsStatus, state, evidenceRefs[]}], recovered[], newItems[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA, Alfonso y responsables; sin consolidar como memoria canónica.
- **SOPs nativos:** `auditar-web-lead` (E) no aplica; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), RAG (E), `save_artifact` (E).
- **GAP:** `PatrimonyInventory`; nuevo como recuperado; derecho dudoso; versión sin fuente.
- **Handoffs/UX/bitácora:** a LAIA, Alfonso y responsables; Documentos con versión; LAIA registra inventario candidato.

## J-14-4 · 11:00–11:50 · Contrastar coherencia económica y comercial
- **Objetivo:** discrepancias entre registro económico y comercial identificadas y explicadas.
- **Cadena:** 1) `[L E]` PG, Antonio, Marcos, `FinanceBalance` y `WindowBalance` (condicionales); `[D A]` cruza por encargo e importe en decimal con moneda; N anticipo cobrado en ambos registros; M saldo cobrado; O–R en cartera sin cobro; diferencia sin explicación queda como discrepancia abierta; 2) `[C A] llm_generate` `coherence-check@v1` → `CoherenceCheck{checkRef, asOf, currency, matches[{engagementRef, economicRef, commercialRef, amount, ok}], discrepancies[{discrepancyRef, refs[], amount, kind, explanation?, evidenceRefs[], status}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio, Marcos y LAIA; sin corregir registros.
- **SOPs nativos:** `conciliacion-mensual` (E/A) exactitud; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `query_business` (E), `files.ts` (E).
- **GAP:** `CoherenceCheck`; discrepancia oculta; importe sin moneda; cartera como cobro.
- **Handoffs/UX/bitácora:** a Antonio, Marcos, LAIA y fundador; Documentos con fecha de corte; LAIA registra discrepancias abiertas.

## J-14-5 · 12:00–12:50 · Contrastar entregas y activos
- **Objetivo:** evidencias contrastadas de entregas y activos de Pedro, Ana y Carla.
- **Cadena:** 1) `[L E]` Pedro, Ana, Carla, Files, `DeliveryPack`, `AssetVersion` y `PublicationRecord` (condicionales); `[D A]` por entrega: alcance, versión, criterios de aceptación, evidencia y recibo; por activo: derecho, versión y canal; demo no es entrega; borrador no es publicado; 2) `[C A] llm_generate` `deliveries-assets@v1` → `DeliveriesAssets{checkRef, asOf, deliveries[{engagementRef, scopeRef, version, acceptanceCriteria[], evidenceRefs[], receiptRef?}], assets[{assetRef, version, rightsStatus, channel?, receiptRef?}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Pedro, Ana, Carla y LAIA; sin emitir aceptación.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), PG (E), `save_artifact` (E).
- **GAP:** `DeliveriesAssets`; demo como entrega; activo sin derecho; recibo ausente.
- **Handoffs/UX/bitácora:** a Pedro, Ana, Carla y LAIA; Documentos con estado; LAIA registra entregas verificadas.

## J-14-6 · 13:00–13:50 · Evaluar prácticas y fichas con responsables
- **Objetivo:** validación pendiente o acreditada de prácticas y fichas con sus responsables.
- **Cadena:** 1) `[L E]` RAG, tareas nativas, `NarrativeSOP`, `PracticeCandidate` y `PatrimonyInventory` (condicionales); `[D A]` una práctica se acredita solo con uso real, ejemplo, excepción y responsable identificado; con un criterio ausente queda como propuesta; ficha sin fuente o sin revisión no se valida; 2) `[C A] llm_generate` `practice-validation@v1` → `PracticeValidation{validationRef, asOf, items[{itemRef, kind, owner, criteria[{criterion, met, evidenceRef}], state, missing[]}], validated[], pending[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a responsables, LAIA y fundador; sin promoción automática a SOP activo.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `verificar-base-contacto` (E/A) no aplica.
- **Capacidades:** RAG (E), tareas nativas (E), `save_artifact` (E).
- **GAP:** `PracticeValidation`; propuesta como validada; criterio omitido; responsable sin confirmar.
- **Handoffs/UX/bitácora:** a responsables, LAIA y fundador; Documentos con estado; LAIA registra validación pendiente.

## J-14-7 · 15:00–15:50 · Presentar balance al fundador y LAIA
- **Objetivo:** informe verificable documental con hechos, pendientes y decisiones abiertas.
- **Cadena:** 1) `[L E]` `AdminStatus`, `EventsRebuild`, `PatrimonyInventory`, `CoherenceCheck`, `DeliveriesAssets` y `PracticeValidation` (condicionales); `[D A]` resume solo lo registrado; distingue original, interpretación y propuesta; discrepancias visibles; patrimonio candidato separado del vigente; 2) `[C A] llm_generate` `documentary-balance@v1` → `DocumentaryBalance{balanceRef, windowRef, facts[], verified[], pending[], openDecisions[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA y Alfonso; sin consolidar sin evidencia.
- **SOPs nativos:** `resumen-negocio` (E) formato; `plan-implementacion-piloto` (E) transición.
- **Capacidades:** `save_artifact` (E), PG (E), `files.ts` (E).
- **GAP:** `DocumentaryBalance`; propuesta como hecho; pendiente omitido; hecho sin fuente.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con versión; `decisionNeeded` explícito.

## J-14-8 · 16:00–16:50 · Preparar continuidad documental
- **Objetivo:** horizonte abierto con continuidad documental para la siguiente quincena.
- **Cadena:** 1) `[L E]` PG, RAG, `DocumentaryBalance`, `PatrimonyInventory`, `DocVersion` y `PermissionsMatrix` (condicionales); `[D A]` conserva originales y versiones; N en producción, M y L con seguimiento, O–R en cartera con siguiente paso; fichas candidatas separadas de vigentes; permisos revisados sin ampliar; 2) `[C A] llm_generate` `documentary-continuity@v1` → `DocumentaryContinuity{planRef, windowRef, openItems[{ref, kind, state, nextStep}], candidatePatrimony[], permissionNeeds[], decisionNeeded, unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA, Alfonso y responsables; sin activar ni publicar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) transición; `resumen-negocio` (E) no aplica.
- **Capacidades:** PG (E), RAG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `DocumentaryContinuity`; archivo sin versión; permiso ampliado sin aprobación; patrimonio candidato como vigente.
- **Handoffs/UX/bitácora:** a fundador, LAIA, Alfonso y responsables; Documentos con estado; `decisionNeeded` explícito.

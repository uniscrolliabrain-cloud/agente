# Juan — descomposición técnica granular D08

Ventana D08 (08:00–16:50), ocho sprints originales. Fuente [DIA-08 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-08.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-08.md` y dirección D08. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, RAG, captura y proveedores.

## J-08-1 · Leer nuevas oportunidades y ampliaciones
- **Objetivo:** cola documental de nuevas oportunidades y ampliaciones (H, I, K, L, M y encargos activos).
- **Cadena:** 1) `[L E] query_business`/`/api/agent/tasks` sobre `MatureOpportunity`, `OfferDraft`, `AcceptanceRecord`, `DeliveryPackage` y solicitudes de ampliación (condicionales); `[D A]` clasifica documento requerido por encargo (propuesta, aceptación, permiso, guía, factura, obligación) y comprueba qué existe; 2) `[C A] llm_generate` `document-queue@v1` → `DocumentQueue{items[{itemRef, engagementRef, kind, required:boolean, state:"existente"|"borrador"|"ausente"|"bloqueado", sourceRefs[], ownerRef, dueOn?, unknowns[]}], summary, gaps[]}`; 3) `[P E] save_artifact` cola documental; sin inventar documentos.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `revisar-pipeline` (E) formato.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); tareas/runtime nativos (E).
- **GAP:** `DocumentQueue`; permiso de H pendiente; guía ausente; documento firmado sin recibo.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Antonio; Documentos con estado; LAIA no confunde borrador con firmado.

## J-08-2 · Reutilizar plantillas comprobadas
- **Objetivo:** borradores independientes reutilizando plantillas comprobadas sin datos de otros clientes.
- **Cadena:** 1) `[L E]` `DocumentQueue`, `FormTemplate`, `BookingTemplate`, `GoogleProfileChecklist`, `UsageGuide` y `BusinessSopCandidate` (condicionales); `[D A]` valida plantilla comprobada, retira datos de otros clientes y separa campos variables por encargo; 2) `[K A] vm.propuesta` (borrador sandbox, `reviewRequired`) y `files.ts` con versiones; `[C A] llm_generate` `template-draft@v1` → `TemplateDraft{draftRef, templateRef, version, engagementRef, variablesFilled[], sourceRefs[], privateDataCheck[], missing[], status:"draft"|"blocked", reviewRef?}`; 3) `[P E] save_artifact` borradores independientes; nunca sobrescribe plantilla original ni comparte datos.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `files.ts` (E), `vm.propuesta` (A), `inspect_pdf` (E).
- **GAP:** `TemplateDraft`; plantilla sin comprobar; dato privado; variable sin dato ⇒ `missing`.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Antonio; Documentos con versión; LAIA registra borrador, no entrega.

## J-08-3 · Preparar expedientes concurrentes
- **Objetivo:** resultados por elemento preparando expedientes concurrentes sin bloquear unos a otros.
- **Cadena:** 1) `[L E]` `DocumentQueue`, `EngagementEligibility` y expedientes activos (condicionales); `[D A]` divide por encargo en tareas nativas independientes con clave idempotente por encargo y revisión, checkpoint por elemento; 2) `[K A/E]` preparación de expediente por encargo (agregación de documentos, guía, pruebas y permisos) sin escribir en sistemas de cliente; `[D E/A] code_run`/`code_await` solo para operaciones de archivo gobernadas con claim; 3) `[C A] llm_generate` `dossier-status@v1` → `DossierStatus{results[{engagementRef, state:"completo"|"parcial"|"bloqueado", itemsRefs[], missing[], receiptRefs[], unknowns[]}], batchSummary{completos, parciales, bloqueados}}`; 4) `[P E] save_artifact` resultados por elemento; fallo individual no detiene expedientes independientes.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `conciliacion-mensual` no.
- **Capacidades:** tareas/runtime nativos (E), `code_run`/`code_await` (E), `files.ts` (E).
- **GAP:** `DossierStatus`; expediente sin permiso; elemento fallido no se reintenta ciego; recibo incierto.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y LAIA; Task Planner expedientes; LAIA registra recibos confirmados.

## J-08-4 · Recuperar instrucciones técnicas
- **Objetivo:** guías pertinentes recuperando instrucciones técnicas de Pedro (G, F, H).
- **Cadena:** 1) `[L E]` `UsageGuide`, `TechnicalDossier`, `SectorDemo`, `AdaptationPlan` y `DeliveryPack` (condicionales); `[D A]` empareja por `engagementRef` y versión, comprueba que la guía corresponda a la revisión entregada; 2) `[C A] llm_generate` `guide-retrieval@v1` → `GuideRetrieval{items[{engagementRef, guideRef, version, matchRevision:boolean, evidenceRefs[], missingSections[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` guías pertinentes; guía de otra versión se marca desactualizada; sin secretos en guías.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) manual breve y rollback.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; `inspect_pdf` (E).
- **GAP:** `GuideRetrieval`; guía ausente para H; versión distinta; instrucción no revisada por Pedro.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y clientes vía revisión; Documentos con versión; LAIA registra guía.

## J-08-5 · Organizar derechos y versiones creativas
- **Objetivo:** registro de activos con derechos y versiones creativas de Ana y Carla.
- **Cadena:** 1) `[L E]` `CampaignAsset`, `VariantChecklist`, `MultiFormatFamily`, `PublicationRights`, `UsageRights` y `PublishReceipt` (condicionales); `[D A]` registra por activo y versión: derecho, revisión, aprobación, estado de publicación y recibo; sin permiso ⇒ `denied`; 2) `[C A] llm_generate` `rights-register@v1` → `RightsRegister{assets[{assetRef, version, rightsRefs[], consentRefs[], reviewRef?, approvalRef?, publishReceiptRef?, status:"autorizado"|"pendiente"|"denegado"|"publicado"|"revocado", expiry?, restrictions[]}], duplicates[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` registro de activos; no publica ni aprueba.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin autoridad jurídica propia.
- **GAP:** `RightsRegister`; permiso verbal; revocación; versión sin aprobar; recibo sin conciliar.
- **Handoffs/UX/bitácora:** a Ana, Carla, Alfonso y LAIA; Documentos por activo; LAIA registra permiso solo con fuente.

## J-08-6 · Revisar datos económicos faltantes
- **Objetivo:** solicitudes concretas de datos económicos faltantes revisadas con Antonio.
- **Cadena:** 1) `[L E]` `CollectionState`, `ReconciliationDiff`, `DocumentIncidents`, `CostCoverage` y expedientes (condicionales); `[D A]` identifica dato faltante (extracto, justificante, importe, fecha, referencia) por encargo y responsable; no supone el dato; 2) `[C A] llm_generate` `missing-financial@v1` → `MissingFinancial{requests[{requestRef, engagementRef, item, reason, requiredFor, sourceRefs[], ownerRef, blocking, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Antonio y responsables; sin reclamar deuda sin verificar.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `recordar-pago-vencido` no.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `MissingFinancial`; dato personal innecesario; dato ausente tomado como cero; responsable sin fecha.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y LAIA; Documentos con solicitud; LAIA no inventa el dato.

## J-08-7 · Detectar duplicación de documentos
- **Objetivo:** candidatos de consolidación detectando duplicación documental por hash.
- **Cadena:** 1) `[L E] files.ts` sobre documentos con hash (normal 10 MiB, media `AGNTIA_MEDIA_MAX_MB`), versiones y expedientes (condicionales); `[D A]` agrupa por hash y similitud de metadatos; no borra ni fusiona; distingue copia idéntica de versión distinta; 2) `[C A] llm_generate` `dedupe-candidates@v1` → `DedupeCandidates{groups[{hash, refs[], kind:"copia"|"version", sameEngagement:boolean, canonicalCandidateRef?, evidenceRefs[]}], savingsEstimate?, unknowns[]}`; 3) `[P E] save_artifact` candidatos de consolidación; consolidación es propuesta con aprobación y nunca borrado automático.
- **SOPs nativos:** `plan-implementacion-piloto` (E) archivo y rollback; `auditar-web-lead` no.
- **Capacidades:** `files.ts` (E) hash/fsync; `code_run` (E) solo lectura y comparación; sin borrado.
- **GAP:** `DedupeCandidates`; hash colision; versión semánticamente distinta con mismo hash improbable; retención documental.
- **Handoffs/UX/bitácora:** a Antonio, Pedro y LAIA; Documentos con grupo y evidencia; LAIA no ejecuta consolidación.

## J-08-8 · Medir tiempo administrativo y resolver pendientes
- **Objetivo:** latencia real midiendo tiempo administrativo y resolviendo pendientes sin parar expedientes.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, recibos, `DossierStatus`, `MissingFinancial`, `DedupeCandidates`, `GuideRetrieval` y `RightsRegister` del día (condicionales); `[D A]` mide tiempo administrativo por tipo (expediente, guía, derechos, conciliación) con marcas de tiempo y recibos; sin medición ⇒ `unknown`; 2) `[C A] llm_generate` `admin-latency@v1` → `AdminLatency{periodRef, items[{itemRef, engagementRef, kind, openedAt?, closedAt?, latencyMinutes?, state:"resuelto"|"pendiente"|"bloqueado", evidenceRefs[]}], bottlenecks[], coverage, unknowns[]}`; 3) `[P E] save_artifact` latencia real; expedientes activos no se detienen.
- **SOPs nativos:** `resumen-negocio` (E) formato; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), RAG (E) descriptivo.
- **GAP:** `AdminLatency`; marca de tiempo ausente; pendiente sin responsable; evaluación D08 y corte LAIA; propuesta D09 sin iniciar.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y Alfonso; Documentos con medición y fuente; LAIA mantiene continuidad con cursor.

# Juan — descomposición técnica granular D04

Ventana D04 (08:00–16:50), ocho sprints originales. Fuente [DIA-04 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-04.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-04.md` y dirección D04. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, Files, captura y proveedores.

## J-04-1 · Recuperar pruebas de Pedro
- **Objetivo:** evidencias por entrega a partir de pruebas de Pedro, con versión y fuente.
- **Cadena:** 1) `[L E] files.ts`/`save_artifact` de `DeliveryPack`, `TestReceipt`, `ChangeReceipt` y `BaselineSnapshot` (condicionales); `[D A]` relaciona por `engagementRef` y revisión, comprueba hash y ausencia de duplicados; 2) `[C A] llm_generate` `delivery-evidence@v1` → `DeliveryEvidence{engagementRef, revision, baselineRef?, evidenceRefs[], missingRefs[], limitations[], unknowns[]}`; 3) `[P E] save_artifact` evidencias por entrega; evidencia parcial se marca.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios; `auditar-web-lead` (E/A) evidencia si aplica.
- **Capacidades:** `files.ts` (E, hash/fsync), `inspect_pdf` (E), `webstudio.artifact.inspect` (E/A).
- **GAP:** `DeliveryEvidence`; prueba sin recibo; baseline ausente; versión distinta.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Antonio; Documentos con versión; LAIA separa prueba de aceptación.

## J-04-2 · Vincular aceptación explícita
- **Objetivo:** estado acreditado: vincular aceptación explícita con entrega y criterios.
- **Cadena:** 1) `[L E]` `files.ts`/`import_pdf`/`inspect_pdf` sobre aceptación del cliente y `AcceptancePlan` (condicionales); `[D A]` verifica identidad, fecha, `engagementRef`, revisión y criterios; conformidad parcial se registra con límites; 2) `[C A] llm_generate` `acceptance-link@v1` → `AcceptanceRecord{engagementRef, deliveryRef?, criteria[], evidenceRefs[], acceptedBy, acceptedAt, limitations[], receiptRef?}`; 3) `[P E] save_artifact` estado acreditado o `pending`; sin evidencia explícita no se declara aceptación.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) criterios; `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); `clientes.case.open` (E) solo con aprobación y recibo; sin firma simulada.
- **GAP:** `AcceptanceRecord`; correo ambiguo; revisión caducada; aceptación ≠ cobro ≠ acceso.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Antonio; expediente con evidencia y limitaciones.

## J-04-3 · Revisar continuidad de cobro con Antonio
- **Objetivo:** documentos vinculados a saldo y cobro, separando aceptación de caja.
- **Cadena:** 1) `[L E]` `EligibleBalance`, `BalanceDocument`, `BankMovement` y `AcceptanceRecord` (condicionales); `[D A]` empareja documento con encargo y movimiento sin duplicar; 2) `[C A] llm_generate` `collection-continuity@v1` → `CollectionContinuity{engagementRef, termsRef, documentsRefs[], movementRefs[], state:"vinculado"|"pendiente"|"discrepancia", unknowns[]}`; 3) `[P E] save_artifact` documentos vinculados; la conciliación contable la confirma Antonio; Juan no declara cobro.
- **SOPs nativos:** `conciliacion-mensual` (E) de Antonio; `recordar-pago-vencido` (E/A) referencia.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); sin banco asumido.
- **GAP:** `CollectionContinuity`; justificante duplicado; importe distinto; documento no es cobro.
- **Handoffs/UX/bitácora:** a Antonio y Marcos; expediente con estado y evidencia.

## J-04-4 · Preparar instrucciones de uso
- **Objetivo:** guía versionada de uso de la entrega, sin datos privados innecesarios.
- **Cadena:** 1) `[L E]` `DeliveryPack`, `AcceptancePack` y `CommercialDossier` (condicionales); `[D A]` separa instrucciones de uso de configuración privada; 2) `[C A] llm_generate` `usage-guide@v1` → `UsageGuide{engagementRef, revision, sections[], sourceRefs[], prerequisitesRefs[], limitations[], unknowns[]}`; 3) `[P E] save_artifact` + `files.ts` guía versionada; sin secretos ni accesos en la guía; revisión de Pedro.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) manual breve y rollback; `auditar-web-lead` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; `vm.propuesta` (A) borrador si aplica.
- **GAP:** `UsageGuide`; instrucciones sin revisión técnica; dato privado; guía sin versión.
- **Handoffs/UX/bitácora:** a Pedro (revisión) y Marcos/cliente; Documentos con versión; LAIA registra artefacto.

## J-04-5 · Separar configuración privada y patrón general
- **Objetivo:** derivados sin datos privados: separar configuración privada del cliente de patrón general.
- **Cadena:** 1) `[L E]` `DeliveryPack`, `BaselineSnapshot` y `LearningCandidate` de Pedro (condicionales); `[D A]` identificar elementos reutilizables, retira datos del cliente, secretos, URLs privadas y trazas personales; calcula derivado independiente; 2) `[C A] llm_generate` `general-pattern@v1` → `GeneralPattern{patternRef, sourceRefs[], abstraction, reusableParts[], excludedParts[], privacyChecks[], unknowns[], reviewRef?}`; 3) `[P E] save_artifact` derivados; no sobrescribe original; sin autorización de publicación.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `auditar-web-lead` (E/A) no aplica.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin capacidad de publicación.
- **GAP:** `GeneralPattern`; fuga de dato privado; patrón sin fuente; derechos de caso.
- **Handoffs/UX/bitácora:** a Pedro, Ana y Carla; Documentos con origen y límites; propuesta separada de publicación.

## J-04-6 · Verificar permisos de publicación
- **Objetivo:** derechos por activo para publicar casos, demos o patrones.
- **Cadena:** 1) `[L E]` `CasePermission`, `UsageRights`, `BrandResource` y `GeneralPattern` (condicionales); `[D A]` comprueba consentimiento vigente, canal, versión y revocación; sin permiso ⇒ `denied`/`pending`; 2) `[C A] llm_generate` `publication-rights@v1` → `PublicationRights{assetRef, caseRef?, scope[], channels[], consentRefs[], restrictions[], expiry?, status:"authorized"|"pending"|"denied", reviewRef?}`; 3) `[P E] save_artifact` derechos por activo; Juan verifica base y Alfonso aprueba; no publica.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte candidato; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin autoridad jurídica propia.
- **GAP:** `PublicationRights`; permiso verbal; revocación; dato identificable; versión no aprobada.
- **Handoffs/UX/bitácora:** a Alfonso, Ana y Carla; estado por activo; LAIA registra permiso solo con fuente.

## J-04-7 · Proponer práctica repetible
- **Objetivo:** SOP empresarial candidato a partir de aprendizaje acreditado, sin activarlo.
- **Cadena:** 1) `[L E] recall_memory`/RAG y `GeneralPattern`, `LearningCandidate`, recibos (condicionales); `[D A]` agrupa evidencia suficiente y separa práctica narrativa de contrato ejecutable; 2) `[C A] llm_generate` `practice-sop@v1` → `BusinessSopCandidate{sopRef, title, purpose, inputs[], outputs[], stepsNarrative[], evidenceRefs[], authorityNotes[], ownerRef, reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` SOP empresarial candidato; nunca se activa por extracción automática; decisión de Alfonso.
- **SOPs nativos:** catálogo `clientes/agntia/sops.ts` (E) como referencia; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** RAG (E), `files.ts` (E); no se registra capacidad ni se activa SOP.
- **GAP:** `BusinessSopCandidate`; evidencia insuficiente; copia de dato privado; paso no verificable.
- **Handoffs/UX/bitácora:** a Alfonso y Pedro; Documentos con estado; LAIA no confunde candidato con SOP activo.

## J-04-8 · Compartir conocimiento con responsables
- **Objetivo:** handoffs trazables de conocimiento revisado a responsables.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks` y `save_artifact` de candidatos revisados (condicionales); `[D A]` enlaza cada conocimiento con responsable, uso y vigencia; 2) `[C A] llm_generate` `knowledge-handoff@v1` → `KnowledgeHandoff{handoffRef, knowledgeRef, toRef, purpose, evidenceRefs[], limitations[], status:"proposed"|"sent"|"accepted"|"done"}`; 3) `[P E] save_artifact` + `[P A]` handoff a responsables; sin activar RAG ni notificar spam.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E) descriptivo, tareas/runtime nativos (E), `files.ts` (E).
- **GAP:** `KnowledgeHandoff`; conocimiento sin revisión; destinatario ausente; evaluación D04 y corte LAIA con cursor; propuesta D05 sin iniciar.
- **Handoffs/UX/bitácora:** a responsables, LAIA y Alfonso; cola de conocimiento con estado; bitácora reproducible.

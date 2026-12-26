# Juan — descomposición técnica granular D05

Ventana D05 (08:00–16:50), ocho sprints originales. Fuente [DIA-05 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-05.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-05.md` y dirección D05. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, grabación, STT, RAG y proveedores.

## J-05-1 · Detectar preguntas que causan búsquedas repetidas
- **Objetivo:** cola de conocimiento a partir de preguntas que causan búsquedas repetidas.
- **Cadena:** 1) `[L E] RAG`/`query_business` sobre consultas y expedientes (condicionales); `[D A]` agrupa preguntas equivalentes, cuenta repeticiones y detecta huecos sin respuesta; 2) `[C A] llm_generate` `knowledge-queue@v1` → `KnowledgeQueue{periodRef, items[{questionRef, occurrences, sourceRefs[], answerStatus:"existente"|"parcial"|"ausente", suggestedOwnerRef}], unknowns[]}`; 3) `[P E] save_artifact` cola de conocimiento; no genera respuestas definitivas.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin store nuevo.
- **GAP:** `KnowledgeQueue`; preguntas con datos privados; duplicados semánticos; sin respuesta no se inventa.
- **Handoffs/UX/bitácora:** a responsables y LAIA; Documentos con ocurrencias y fuentes.

## J-05-2 · Recibir grabación del fundador
- **Objetivo:** original y referencia verificable de la grabación del fundador.
- **Cadena:** 1) `[L E]` `files.ts`/`import_pdf` (solo documentos) y fuentes Drive/OPPO/móvil (condicionales); `[D A]` calcula hash, tamaño, tipo y duplicados; si el archivo no llega ⇒ `blocked`, no se simula; 2) `[C A] llm_generate` `recording-receipt@v1` → `RecordingReceipt{recordingRef, hash, size, mime, receivedAt, sourceRef, duplicateOf?, status:"received"|"missing"|"blocked", unknowns[]}`; 3) `[P E] save_artifact` original y referencia verificable; `files.ts` límites 32 MiB/256 KB; Drive/OPPO no asumidos.
- **SOPs nativos:** ninguno de captura; `verificar-base-contacto` (E/A) no aplica.
- **Capacidades:** `files.ts` (E), Drive/OPPO (E condicionales); subida móvil no implementada ⇒ `NOT_RUN`.
- **GAP:** `RecordingReceipt`; canal de subida móvil; grabación con voces de terceros; retención.
- **Handoffs/UX/bitácora:** a Pedro y LAIA; Documentos con hash; permiso de tratamiento a revisar.

## J-05-3 · Transcribir audio o vídeo con marcas temporales
- **Objetivo:** transcripción separada con marcas temporales verificables.
- **Cadena:** 1) `[L E]` `RecordingReceipt` y archivo original; `[D A]` verifica hash y formato; 2) `[C A]` STT candidato (servicio no conectado ⇒ `blocked`/`NOT_RUN`), con `llm_generate` solo para estructura y nunca como sustituto de la transcripción literal; 3) `[P E] save_artifact` → `Transcript{recordingRef, segments[{startMs, endMs, speaker?, text}], modelRef, limitations[], unknowns[]}`; 4) sin motor STT no se fabrica transcripción; marca de baja confianza.
- **SOPs nativos:** ninguno; `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** STT (N), `files.ts` (E); sin proveedor elegido.
- **GAP:** `Transcript`; STT no instalado; voces y ruido; redacción de datos sensible.
- **Handoffs/UX/bitácora:** a Juan (extracción) y LAIA; Documentos con estado; `NOT_RUN` mientras no haya motor.

## J-05-4 · Extraer decisiones e instrucciones con fuentes
- **Objetivo:** interpretación revisable de decisiones e instrucciones con marcas de tiempo.
- **Cadena:** 1) `[L E]` `Transcript` con segmentos y documentos previos (condicionales); `[D A]` comprueba cita por `startMs/endMs` y no atribuye a la grabación lo que no está en ella; 2) `[C A] llm_generate` `decision-extract@v1` → `DecisionExtract{recordingRef, items[{kind:"decision"|"instruccion"|"idea"|"opinion", statement, segmentRefs[], confidence, reviewState}], contradictions[], unknowns[]}`; 3) `[P E] save_artifact` interpretación revisable; opinión no equivale a decisión vigente; fundador revisa.
- **SOPs nativos:** ninguno; `revisar-pipeline` (E) formato.
- **Capacidades:** RAG (E), `llm_generate` (E), `files.ts` (E).
- **GAP:** `DecisionExtract`; decisión sin marca temporal; instrucción revocada; datos privados en cita.
- **Handoffs/UX/bitácora:** a Alfonso (revisión) y LAIA; Documentos con confianza y citas.

## J-05-5 · Preparar documento y SOP empresarial
- **Objetivo:** derivados versionados (documento y SOP candidato) sin activarlos.
- **Cadena:** 1) `[L E]` `DecisionExtract` revisado y conocimiento existente (condicionales); `[D A]` separa práctica narrativa de contrato ejecutable y comprueba datos privados; 2) `[C A] llm_generate` `document-sop@v1` → `DocumentDerivative{documentRef, version, title, summary, sections[], sourceRefs[], unknowns[]}` y `BusinessSopCandidate{sopRef, title, stepsNarrative[], limits[], authorityNotes[], ownerRef, reviewRef?, status:"candidate"|"reviewed"}`; 3) `[P E] save_artifact` + `files.ts` derivados versionados; nunca se activa SOP ni capacidad.
- **SOPs nativos:** catálogo `clientes/agntia/sops.ts` (E) referencia; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin registro de capacidad.
- **GAP:** `DocumentDerivative`, `BusinessSopCandidate`; instrucción no aprobada; copia de dato privado; sin versión.
- **Handoffs/UX/bitácora:** a Alfonso y Pedro; Documentos con estado; LAIA separa candidato de activo.

## J-05-6 · Crear fichas pequeñas y relaciones
- **Objetivo:** fichas con segmentos fuente (`RAG001`, `RAG011` candidatos) y relaciones verificables.
- **Cadena:** 1) `[L E] recall_memory` y `DocumentDerivative`/transcripción (condicionales); `[D A]` segmenta por decisión/unidad, exige cita fuente, deduplica y evita grafo especulativo; 2) `[C A] llm_generate` `knowledge-card@v1` → `KnowledgeCard{docRef, kind, title, body, sourceSegments[], relations[{toRef, kind, evidenceRefs[], confidence}], status, reviewRef?}`; 3) `[P E] save_artifact` fichas con segmentos fuente; RAG001/RAG011 son candidatos sin activar; sin cambios de esquema en runtime.
- **SOPs nativos:** ninguno de RAG; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); cambios RAG001/RAG011 (N), requieren revisión y migración propias.
- **GAP:** `KnowledgeCard`; esquema RAG no migrado; relación especulativa; dato personal en ficha.
- **Handoffs/UX/bitácora:** a Alfonso y LAIA; Documentos con citas; migración solo propuesta.

## J-05-7 · Presentar opciones de revisión y publicación
- **Objetivo:** decisión del fundador sobre revisión y publicación de derivados.
- **Cadena:** 1) `[L E] task-board-read.ts`/`/api/agent/tasks`, `UsageRights` y derivados con estado (condicionales); `[D A]` agrupa por activo y comprueba permiso vigente y versión; 2) `[C A] llm_generate` `review-options@v1` → `ReviewOptions{items[{assetRef, version, options[{optionRef, action:"revisar"|"publicar"|"archivar", consequences[], evidenceRefs[], rightsRefs[]}], decisionNeeded, humanDecisionRef?}], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador y LAIA; no publica ni aprueba.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte candidato; `primer-contacto` no.
- **Capacidades:** tareas/runtime nativos (E), Kernel/aprobaciones (E) referencia; sin publicación.
- **GAP:** `ReviewOptions`; derecho revocado; opción sin coste/riesgo; decisión humana vacía hasta registro.
- **Handoffs/UX/bitácora:** a fundador, Ana, Carla y Alfonso; estado por activo; `humanDecisionRef` explícito.

## J-05-8 · Probar recuperación y atender expedientes
- **Objetivo:** consultas con citas y expedientes documentales atendidos (guías A/C, B y D).
- **Cadena:** 1) `[L E] RAG`/`query_business` y expedientes `DeliveryPack`/`AcceptanceRecord` (condicionales); `[D A]` recupera fragmentos con permiso, comprueba vigencia y cita exacta; si no hay fuente ⇒ no responde; 2) `[C A] llm_generate` `grounded-answer@v1` → `GroundedAnswer{queryRef, answer, citations[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` consultas con citas; 4) expone en Documentos y Chat; B/D quedan en preparación si falta guía aprobada.
- **SOPs nativos:** `resumen-negocio` (E) formato; `plan-implementacion-piloto` (E) guías de uso.
- **Capacidades:** RAG (E), `files.ts` (E); sin búsqueda web abierta.
- **GAP:** `GroundedAnswer`; guía B/D incompleta; cita vencida; fuga entre clientes; evaluación D05 y corte LAIA; propuesta D06 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, Marcos y LAIA; Documentos con citas; bitácora reproducible.

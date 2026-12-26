# Pedro — descomposición técnica granular D11

Ventana D11 (08:00–16:50), ocho sprints originales. Fuente [DIA-11 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT03-PEDRO/DIA-11.md), storytelling `agntiapro-tenant@fc55e715.../03-PEDRO/DIA-11.md` y dirección D11 (reputación y continuidad; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; I, K y A2 son referencias ficticias.

## P-11-1 · 08:00–08:50 · Seleccionar evidencias
- **Objetivo:** evidencia comunicable recuperando pruebas y resultados con autorización.
- **Cadena:** 1) `[L E]` Files/PG sobre `DeliveryProofs`, `TestEvidence`, `AcceptanceStatus` y `PermissionScope` (condicionales); `[D A]` resuelve referencias y revisión, valida elegibilidad y autorización; prueba sin ejecución registrada o sin permiso no es comunicable; 2) `[C A] llm_generate` `evidence-pack@v1` → `EvidencePack{packRef, items[{itemRef, engagementRef, proofRef, testRefs[], acceptanceRef?, permissionRef?, status, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` evidencia comunicable; sin elemento elegible se registra ausencia.
- **SOPs nativos:** `auditar-web-lead` (E) solo evidencia pública; `plan-implementacion-piloto` (E) no aplica a pruebas.
- **Capacidades:** `files.ts` (E), PG (E), `webstudio.artifact.inspect` (E) sobre artefacto aprobado.
- **GAP:** `EvidencePack`; prueba sin recibo; permiso ausente; resultado parcial presentado como completo.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Carla; Documentos con estado; LAIA contrasta prueba con entrega aceptada.

## P-11-2 · 09:00–09:50 · Traducir solución
- **Objetivo:** explicación revisable del problema, cambio y prueba en lenguaje empresarial.
- **Cadena:** 1) `[L E] recall_memory`/RAG y Files sobre `TechnicalBrief`, `EvidencePack`, `DeliveryPackage` y `TestEvidence` (condicionales); `[D A]` exige que cada afirmación tenga prueba y versión; excluye jerga interna, cifras no medidas y promesas; 2) `[C A] llm_generate` `solution-explanation@v1` → `SolutionExplanation{explanationRef, engagementRef, version, problem, change, proofRefs[], claimLimits[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` explicación revisable; sin publicar ni enviar.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) patrón de plan; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `SolutionExplanation`; afirmación sin prueba; jerga no traducida; promesa implícita.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Carla; Documentos con versión; LAIA marca límites de afirmación.

## P-11-3 · 10:00–10:50 · Crear demostración educativa
- **Objetivo:** demo educativa reproduciendo el recorrido con datos sintéticos.
- **Cadena:** 1) `[L E]` `TechnicalBrief`, `EducationalDemo` previo y `PermissionScope` (condicionales); `[D A]` exige conjunto sintético declarado; comprueba que no haya datos personales reales ni referencias a clientes; 2) `[C A] llm_generate` `demo-script@v1` → `EducationalDemo{demoRef, version, synthetic:true, steps[{stepRef, action, expectedInput, expectedOutput}], assetRefs[], exclusions[], reviewRequired:true, unknowns[]}`; 3) `[K E/A]` `webstudio.audit.html` sobre `web_artifact` aprobado (límite 32768) y `motion.behavior.compile` para piezas visuales; si falta artefacto aprobado ⇒ `blocked`; 4) `[P E] save_artifact` demo educativa; sin publicar.
- **SOPs nativos:** `auditar-web-lead` (E/A) patrón de evidencia; `plan-implementacion-piloto` (E) pasos.
- **Capacidades:** `webstudio.audit.html` (E), `webstudio.artifact.inspect` (E), `motion.behavior.compile` (E), `vm.audit-web` (A) sandbox.
- **GAP:** `EducationalDemo`; datos sintéticos sin declarar; recorrido no reproducible; artefacto sin aprobación.
- **Handoffs/UX/bitácora:** a Ana, Carla y LAIA; Documentos con versión; LAIA comprueba que la demo no identifica a nadie.

## P-11-4 · 11:00–11:50 · Preparar material visual
- **Objetivo:** activo versionado generando capturas o vídeo y comprobando fidelidad.
- **Cadena:** 1) `[L E]` `EducationalDemo`, `BrandingTokens`, `VideoScript` y `PermissionScope` (condicionales); `[D A]` verifica identidad, claim y aprobación previa; marca el activo como versión con hash; 2) `[K E] video_preview` 1.1.0 (`@agntia/video 0.4.0`) con identidad, claim y aprobación, at-most-once y `reviewRequired`; `[K E] branding.compile-design-tokens` solo con marca aprobada; si falta claim o aprobación ⇒ `blocked`; 3) `[C A] llm_generate` `visual-asset-card@v1` → `VisualAsset{assetRef, version, hash, kind:\"captura\"|\"video\", sourceDemoRef, approvalRef?, fidelityChecks[], status, unknowns[]}`; 4) `[P E] save_artifact` activo versionado; no publica ni envía.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica a generación; ninguno genera vídeo.
- **Capacidades:** `video_preview` (E), `branding.compile-design-tokens` (E), `redes-package.ts` (E) hashes.
- **GAP:** `VisualAsset`; fidelidad no comprobada; vídeo sin identidad o claim; paleta inventada.
- **Handoffs/UX/bitácora:** a Ana, Carla y LAIA; Documentos con hash y estado; LAIA relaciona activo con permiso.

## P-11-5 · 12:00–12:50 · Colaborar con Ana y Carla
- **Objetivo:** brief autorizado compartiendo material permitido y límites de afirmaciones.
- **Cadena:** 1) `[L E]` Files, tareas nativas, `EducationalDemo`, `VisualAsset`, `SolutionExplanation` y `PermissionScope` (condicionales); `[D A]` cruza cada afirmación con su prueba y su límite; material sin permiso queda fuera del brief; 2) `[C A] llm_generate` `claims-brief@v1` → `TechnicalClaimsBrief{briefRef, version, claims[{claimRef, text, evidenceRef, limit, allowedChannels[]}], excludedClaims[], assetRefs[], recipientRefs[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Ana y Carla; sin publicar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `preparar-propuesta-piloto` (E/A) patrón.
- **Capacidades:** `files.ts` (E), tareas nativas (E); sin canal de publicación.
- **GAP:** `TechnicalClaimsBrief`; afirmación sin límite; activo no permitido en el brief; brief desactualizado.
- **Handoffs/UX/bitácora:** a Ana, Carla y LAIA; Documentos con versión; LAIA relaciona afirmación con fuente.

## P-11-6 · 13:00–13:50 · Mejorar presentación comercial
- **Objetivo:** argumentario técnico respondiendo preguntas reales de Marcos y corrigiendo ambigüedades.
- **Cadena:** 1) `[L E] recall_memory`/RAG, Files, hilos de correo (`read_mail_thread` condicional), `QuestionMap` y `TechnicalClaimsBrief` (condicionales); `[D A]` solo usa preguntas y objeciones registradas; una pregunta sin fuente no se atribuye a un cliente; corrige ambigüedad contra evidencia; 2) `[C A] llm_generate` `technical-argument@v1` → `TechnicalArgument{argumentRef, version, questions[{questionRef, sourceRef, answerDraft, evidenceRefs[], limits[]}], ambiguitiesCorrected[], reviewRequired:true, unknowns[]}`; 3) `[P E] save_artifact` argumentario; sin envío.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A) patrón; `auditar-web-lead` (E) no aplica.
- **Capacidades:** RAG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `TechnicalArgument`; pregunta supuesta; ambigüedad no corregida; respuesta que promete resultado.
- **Handoffs/UX/bitácora:** a Marcos y LAIA; Documentos con versión; LAIA registra pregunta real y límite.

## P-11-7 · 15:00–15:50 · Continuar entregas
- **Objetivo:** resultados actuales resolviendo y probando trabajos autorizados (A2 y seguimiento de I).
- **Cadena:** 1) `[L E]` runtime/worker (E) estado de tareas, `EngagementEligibility`, `AdvanceCondition` y `TestEvidence` (condicionales); `[D A]` verifica encargo autorizado (A2 con anticipo registrado; I en seguimiento autorizado), clave idempotente por operación, revisión y recurso; ejecuta pasos independientes con concurrencia acotada; sin tocar producción ni datos privados; 2) `[C A] llm_generate` `delivery-status@v1` → `DeliveryStatus{statusRef, engagementRef, tasks[{taskRef, state, evidenceRefs[], blockedBy?}], partial:boolean, unknowns[]}`; 3) `[P E] save_artifact` resultados actuales + `[P A]` handoff a Marcos y LAIA; resultado parcial no es entrega.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) seguimiento; `investigar-leads` (E) no aplica.
- **Capacidades:** worker/runtime (E), `code_run`/`code_await` (E, efecto gobernado con claim), `files.ts` (E).
- **GAP:** `DeliveryStatus`; prueba sin recibo; clave idempotente reutilizada; tarea sin autorización.
- **Handoffs/UX/bitácora:** a Marcos, LAIA y Alfonso; Documentos con estado; LAIA separa tarea en curso de resultado.

## P-11-8 · 16:00–16:50 · Verificar comprensión
- **Objetivo:** aprendizajes registrando preguntas y ajustando explicación sin inventar satisfacción.
- **Cadena:** 1) `[L E]` PG, RAG, `TechnicalArgument`, `QuestionMap` y preguntas registradas de clientes (condicionales); `[D A]` solo cuenta preguntas y respuestas observadas; ausencia de queja no es satisfacción; separa comprensión de encargo de comodidad; 2) `[C A] llm_generate` `comprehension-log@v1` → `ComprehensionLog{logRef, engagementRef, questions[{questionRef, sourceRef, status:\"respondida\"|\"pendiente\", explanationAdjusted:boolean}], adjustments[], satisfactionClaim:false, unknowns[]}`; 3) `[P E] save_artifact` aprendizajes; sin encuesta ni contacto.
- **SOPs nativos:** `follow-up-3-dias` (E) no se ejecuta; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** PG (E), RAG (E), `save_artifact` (E).
- **GAP:** `ComprehensionLog`; satisfacción inventada; pregunta sin fuente; ausencia de respuesta leída como acuerdo.
- **Handoffs/UX/bitácora:** a Ana, Carla, Marcos y LAIA; Documentos con fuente; LAIA registra comprensión sin inferir satisfacción.

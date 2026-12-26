# Juan — descomposición técnica granular D11

Ventana D11 (08:00–16:50), ocho sprints originales. Fuente [DIA-11 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-11.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-11.md` y dirección D11 (reputación y continuidad; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; A2 es una ampliación ficticia.

## J-11-1 · 08:00–08:50 · Seleccionar prácticas con resultados acreditados
- **Objetivo:** candidatos a guía seleccionando prácticas con resultados acreditados.
- **Cadena:** 1) `[L E]` PG/recibos sobre `PracticeCandidate`, `DeliveryStatus`, `AcceptanceStatus`, `Receipt` y `PermissionScope` (condicionales); `[D A]` exige recibo confirmado y al menos un uso real registrado; práctica sin resultado no es candidata; agrupa por práctica y responsable; 2) `[C A] llm_generate` `practice-selection@v1` → `PracticeCandidate{selectionRef, candidates[{candidateRef, practice, evidenceRefs[], receiptRefs[], ownerRef, status:\"validada\"|\"propuesta\", unknowns[]}], excluded[], gaps[]}`; 3) `[P E] save_artifact` candidatos; sin afirmar instalación ni diseño de software.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** PG (E), recibos (E), `files.ts` (E), `clientes.case.read` (E, binding).
- **GAP:** `PracticeCandidate`; práctica sin recibo; resultado parcial como acreditado; dato privado sin permiso.
- **Handoffs/UX/bitácora:** a Antonio, LAIA y fundador; Documentos con estado; LAIA contrasta práctica con recibo.

## J-11-2 · 09:00–09:50 · Entrevistar o recuperar explicación del responsable
- **Objetivo:** fuente original recuperando o entrevistando la explicación del responsable.
- **Cadena:** 1) `[L E]` Files (audio o texto, media hasta `AGNTIA_MEDIA_MAX_MB`, 200 por defecto) y `ask_user` (E); `[D A]` verifica identidad del responsable y autorización de grabación; sin fuente original no hay guía; un resumen previo no sustituye la fuente; 2) `[C A] llm_generate` `owner-explanation@v1` → `OwnerExplanation{explanationRef, practiceRef, ownerRef, sourceRef, medium:\"texto\"|\"audio\", transcriptRef?, keyPoints[], conditions[], unknowns[]}`; 3) `[P E] save_artifact` fuente original; sin invención de declaraciones.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica; ninguno graba ni entrevista.
- **Capacidades:** `files.ts` (E, hash/fsync), `ask_user` (E), `save_artifact` (E); sin transcripción automática instalada.
- **GAP:** `OwnerExplanation`; audio sin autorización; responsable ausente; transcripción tomada como literal sin revisión.
- **Handoffs/UX/bitácora:** a Antonio, Pedro y LAIA; Documentos con fuente; LAIA marca explicación no verificada.

## J-11-3 · 10:00–10:50 · Describir propósito y condiciones de práctica
- **Objetivo:** documento empresarial describiendo propósito y condiciones de la práctica.
- **Cadena:** 1) `[L E] recall_memory`/RAG y Files sobre `OwnerExplanation`, `PracticeCandidate` y `DeliveryProofs` (condicionales); `[D A]` exige que propósito y condiciones salgan de la fuente original; separa hecho de interpretación; marca lo que falta por confirmar con el responsable; 2) `[C A] llm_generate` `practice-doc@v1` → `BusinessPracticeDoc{docRef, version, practiceRef, purpose, conditions[], applicability[], limits[], evidenceRefs[], status:\"borrador\"|\"validada\", unknowns[]}`; 3) `[P E] save_artifact` documento empresarial; sin lenguaje de diseño de software.
- **SOPs nativos:** `verificar-base-contacto` (E/A) patrón de contraste; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `files.ts` (E), `save_artifact` (E).
- **GAP:** `BusinessPracticeDoc`; condición inventada; propósito confundido con beneficio; fuente no accesible.
- **Handoffs/UX/bitácora:** a responsable, Antonio y LAIA; Documentos con versión; LAIA revisa propósito y límites.

## J-11-4 · 11:00–11:50 · Describir pasos ejemplos y excepciones
- **Objetivo:** SOP narrativo describiendo pasos, ejemplos y excepciones.
- **Cadena:** 1) `[L E]` Files y `BusinessPracticeDoc` (condicionales); `[D A]` numera pasos con referencia a la fuente; exige al menos un ejemplo real y una excepción documentada; orden secuencial, no DAG; sin pasos supuestos; 2) `[C A] llm_generate` `narrative-sop@v1` → `NarrativeSOP{sopRef, version, practiceRef, steps[{stepRef, description, exampleRef?, exceptionRefs[], sourceRefs[]}], checkpoints[], excludedSteps[], unknowns[]}`; 3) `[P E] save_artifact` SOP narrativo; es guía, no SOP nativo ni activación.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) patrón secuencial; el texto resultante no es un SOP ejecutable.
- **Capacidades:** `files.ts` (E), `save_artifact` (E); sin automatización.
- **GAP:** `NarrativeSOP`; paso sin fuente; excepción omitida; guía confundida con SOP activo.
- **Handoffs/UX/bitácora:** a responsable, Antonio y LAIA; Documentos con versión; LAIA distingue guía narrativa de SOP nativo.

## J-11-5 · 12:00–12:50 · Separar práctica validada de propuesta
- **Objetivo:** estado explícito separando práctica validada de propuesta.
- **Cadena:** 1) `[L E]` PG, RAG, `NarrativeSOP`, `PracticeCandidate` y `Receipt` (condicionales); `[D A]` aplica criterio determinista: validada solo con recibo confirmado, ejemplo real y responsable identificado; si falta un criterio ⇒ propuesta; registra criterio y evidencia; 2) `[C A] llm_generate` `practice-status@v1` → `PracticeStatus{statusRef, practiceRef, state:\"validada\"|\"propuesta\"|\"excluida\", criteria[{criterion, met, evidenceRef}], missing[], unknowns[]}`; 3) `[P E] save_artifact` estado explícito; sin promoción automática.
- **SOPs nativos:** `verificar-base-contacto` (E/A) patrón de criterios; `auditar-web-lead` (E) no aplica.
- **Capacidades:** PG (E), RAG (E), `files.ts` (E).
- **GAP:** `PracticeStatus`; criterio sin evidencia; propuesta presentada como validada; estado sin fecha.
- **Handoffs/UX/bitácora:** a responsable, Antonio, LAIA y fundador; Documentos con estado; LAIA registra estado explícito.

## J-11-6 · 13:00–13:50 · Contrastar con fundador y responsables
- **Objetivo:** revisión de guías y estado contrastada con fundador y responsables.
- **Cadena:** 1) `[L E]` tareas nativas y Files sobre `BusinessPracticeDoc`, `NarrativeSOP`, `PracticeStatus` y `PermissionScope` (condicionales); `[D A]` recopila comentarios y cambios reales; una revisión sin respuesta no es aprobación; separa comentario de decisión; 2) `[C A] llm_generate` `practice-review@v1` → `PracticeReview{reviewRef, docRef, version, comments[{commentRef, authorRef, textRef, status}], changesApplied[], decisionNeeded, humanDecisionRef?, unknowns[]}`; 3) `[P E] save_artifact` revisión + `[P A]` handoff al fundador; sin aprobación simulada.
- **SOPs nativos:** `verificar-base-contacto` (E/A) patrón de revisión; `ask_user` (E) para confirmación.
- **Capacidades:** `ask_user` (E), Kernel/aprobaciones nativas (E), tareas nativas (E).
- **GAP:** `PracticeReview`; revisión supuesta; aprobación sin registro; versión revisada no identificada.
- **Handoffs/UX/bitácora:** a fundador, responsable y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## J-11-7 · 15:00–15:50 · Vincular capacidades existentes sin activarlas
- **Objetivo:** mapa computacional candidato vinculando capacidades existentes sin activarlas.
- **Cadena:** 1) `[L E]` registro de paquetes/capacidades, catálogo de SOPs (`clientes/agntia/sops.ts`, 12 SOPs) y enum de 17 herramientas (`packages/domain/src/sop.ts`) (E); `[D A]` relaciona cada paso de `NarrativeSOP` con la capacidad observada más cercana; marca `E`/`A`/`N`; no registra capacidades ni modifica el enum; 2) `[C A] llm_generate` `capability-map@v1` → `CapabilityMap{mapRef, sopRef, version, links[{stepRef, candidateId, state:\"E\"|\"A\"|\"N\", limits, gap}], notActivated:true, unknowns[]}`; 3) `[P E] save_artifact` mapa candidato; sin activar nada.
- **SOPs nativos:** referencia de los 12 SOPs observados (E); ninguno se ejecuta.
- **Capacidades:** catálogo de capacidades (E referencia), `sops.ts` (E), `vm.*` y paquetes (E/A) solo como referencia.
- **GAP:** `CapabilityMap`; ID inexistente; capacidad confundida con instalación; activación no autorizada.
- **Handoffs/UX/bitácora:** a Pedro, Antonio, LAIA y fundador; Documentos con versión; LAIA registra capacidades no activadas.

## J-11-8 · 16:00–16:50 · Medir utilidad y mantener administración
- **Objetivo:** aprendizaje midiendo utilidad de las guías y manteniendo administración.
- **Cadena:** 1) `[L E]` PG, RAG, `PracticeReview`, `CapabilityMap`, tareas nativas y `PermissionScope` (condicionales); `[D A]` mide uso real: consultas, revisiones, cambios aplicados y vigencia; guía sin uso no se presume útil; conserva índice, versiones y permisos; 2) `[C A] llm_generate` `guide-usage@v1` → `GuideUsage{usageRef, period, guides[{docRef, version, accesses, reviews, changesApplied, stale:boolean}], lessons[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` aprendizaje; sin métrica fabricada ni envío.
- **SOPs nativos:** `revisar-pipeline` (E/A) agregado; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), RAG (E), tareas nativas (E), `files.ts` (E).
- **GAP:** `GuideUsage`; acceso sin registro; uso como satisfacción; guía caducada sin aviso.
- **Handoffs/UX/bitácora:** a fundador, Antonio y LAIA; Documentos con periodo; LAIA separa uso de utilidad declarada.

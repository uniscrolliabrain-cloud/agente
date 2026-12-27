# Juan — descomposición técnica granular D09

Ventana D09 (08:00–16:50), ocho sprints originales. Fuente [DIA-09 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-09.md), storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-09.md` y dirección D09. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, RAG, GitHub, búsqueda y proveedores.

## J-09-1 · Leer preguntas profesionales actuales
- **Objetivo:** necesidades priorizadas a partir de preguntas profesionales actuales.
- **Cadena:** 1) `[L E] query_business`/`recall_memory` sobre `KnowledgeQueue`, `GroundedAnswer` y `QuestionMap` (condicionales); `[D A]` agrupa preguntas por responsable y frecuencia real; separa consultas repetidas de hipótesis; retira datos personales; 2) `[C A] llm_generate` `professional-questions@v1` → `ProfessionalQuestions{periodRef, items[{questionRef, roleRef, theme, occurrences, sourceRefs[], answerStatus:"existente"|"parcial"|"ausente", priority, unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` necesidades priorizadas; sin ocurrencias reales no hay prioridad.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `files.ts` (E); sin store nuevo.
- **GAP:** `ProfessionalQuestions`; consultas sin registrar; duplicados semánticos; dato sensible.
- **Handoffs/UX/bitácora:** a responsables y LAIA; Documentos con ocurrencias; LAIA no convierte pregunta en hecho.

## J-09-2 · Recuperar conocimiento sectorial
- **Objetivo:** fuentes para Marcos sobre conocimiento sectorial, con fecha y autoridad declarada.
- **Cadena:** 1) `[L E]` búsqueda web/GitHub público y RAG autorizado (condicionales); `[D A]` normaliza fuente, autor, fecha, licencia y afirmación literal; descarta fuente sin fecha o no verificable; 2) `[C A] llm_generate` `sector-sources@v1` → `SectorSources{forRef:"Marcos", sources[{sourceRef, kind, title, urlRef, authorRef?, publishedAt?, licenseRef?, excerpt, relevanceRefs[], limits[], verifiable:boolean}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` fuentes para Marcos; sin copiar contenido con licencia incompatible; sin credenciales de GitHub en documentos.
- **SOPs nativos:** `auditar-web-lead` (E/A) solo lectura pública; `verificar-base-contacto` (E/A) no aplica.
- **Capacidades:** `read_web` (E), RAG (E) descriptivo, `files.ts` (E); GitHub/búsqueda (E condicionales, no asumidos).
- **GAP:** `SectorSources`; fuente sin fecha; licencia desconocida; búsqueda no conectada.
- **Handoffs/UX/bitácora:** a Marcos y LAIA; Documentos con fuente y fecha; LAIA no valida por autoridad de la fuente.

## J-09-3 · Recuperar patrones técnicos
- **Objetivo:** fuentes para Pedro sobre patrones técnicos autorizados (repositorios, documentación).
- **Cadena:** 1) `[L E]` GitHub/docs pública/Files y RAG autorizado (condicionales); `[D A]` registra repositorio, versión/commit cuando exista, licencia y archivo; separa patrón comprobado de ejemplo; 2) `[C A] llm_generate` `technical-sources@v1` → `TechnicalSources{forRef:"Pedro", patterns[{patternRef, title, repoRef?, versionRef?, licenseRef?, evidenceRefs[], applicability, limits[], unknowns[]}], gaps[], sourcesRefs[]}`; 3) `[P E] save_artifact` fuentes para Pedro; sin asumir integración ni instalación; sin secretos en ejemplos.
- **SOPs nativos:** `plan-implementacion-piloto` (E) contexto; `auditar-web-lead` (E/A) si aplica.
- **Capacidades:** `read_web` (E), `files.ts` (E), RAG (E) descriptivo; GitHub (E condicional).
- **GAP:** `TechnicalSources`; repo privado sin permiso; licencia incompatible; versión no fijada.
- **Handoffs/UX/bitácora:** a Pedro y LAIA; Documentos con versión; LAIA separa fuente de componente validado.

## J-09-4 · Recuperar aprendizaje de mercado
- **Objetivo:** fuentes para Ana y Carla sobre aprendizaje de mercado, sin presentar marketing como hecho.
- **Cadena:** 1) `[L E]` RAG/Files y `MarketAlternatives`, `NeedsMap`, `ReceptionSignals`, `ExplicitSignals` (condicionales); `[D A]` comprueba fuente, fecha y muestra; separa observación de opinión; retira datos privados; 2) `[C A] llm_generate` `market-sources@v1` → `MarketSources{forRefs:["Ana","Carla"], items[{itemRef, theme, sourceRefs[], observedAt?, sampleBasis?, excerpt, status:"observado"|"opinion"|"hipotesis", limits[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` fuentes para Ana y Carla; sin datos personales ni atribución a clientes.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `verificar-base-contacto` (E/A) aporte.
- **Capacidades:** RAG (E), `files.ts` (E), `read_web` (E); sin analítica nueva.
- **GAP:** `MarketSources`; muestra pequeña; fuente sin fecha; opinión tomada como observación.
- **Handoffs/UX/bitácora:** a Ana, Carla y LAIA; Documentos con fuentes; LAIA no afirma retorno real.

## J-09-5 · Recuperar criterios económicos
- **Objetivo:** fuentes para Antonio sobre criterios económicos (cálculo, condiciones, obligaciones).
- **Cadena:** 1) `[L E]` `files.ts`/PG y `CostBases`, `CommercialTerms`, `ObligationReview`, `AdminImplications` y `BusinessRecommendation` (condicionales); `[D A]` separa criterio documentado, cálculo observable y normativa citada con fecha; todo criterio sin fuente queda `supuesto`; 2) `[C A] llm_generate` `economic-sources@v1` → `EconomicSources{forRef:"Antonio", criteria[{criterionRef, topic, sourceRefs[], effectiveFrom?, confirmed:boolean, excerpt, limits[], unknowns[]}], questionsForAdvisor[], gaps[]}`; 3) `[P E] save_artifact` fuentes para Antonio; interpretación no es obligación.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `verificar-base-contacto` (E/A) aporte.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), RAG (E) descriptivo; `read_web` (E) fuentes oficiales.
- **GAP:** `EconomicSources`; criterio sin fuente; vigencia dudosa; asesoría pendiente.
- **Handoffs/UX/bitácora:** a Antonio, Alfonso y asesor; Documentos con fuente y fecha; LAIA no consolida interpretación como hecho.

## J-09-6 · Detectar contradicciones y antigüedad
- **Objetivo:** discrepancias por contradicciones y antigüedad del conocimiento (RAG014 y RAG018 candidatos).
- **Cadena:** 1) `[L E]` RAG/`recall_memory` y fuentes recuperadas del día (condicionales); `[D A]` compara afirmaciones entre fichas: contradicción literal, versión más reciente, fecha de vigencia; no elige correcta por sí mismo; 2) `[C A] llm_generate` `contradiction-check@v1` → `ContradictionCheck{items[{itemRef, refs[], kind:"contradiccion"|"antiguedad"|"duplicado", excerptsRefs[], finding, authorityRefs[], resolution:"propuesta"|"pendiente", proposedOwnerRef, unknowns[]}], summary}`; 3) `[P E] save_artifact` discrepancias; RAG014/RAG018 son candidatos sin activar; sin cambios de esquema en runtime.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); cambios RAG014/RAG018 (N) requieren revisión y migración propias.
- **GAP:** `ContradictionCheck`; ficha sin fecha; autoridad de fuente dudosa; migración no autorizada.
- **Handoffs/UX/bitácora:** a responsables, Alfonso y LAIA; Documentos con citas; LAIA no resuelve contradicciones por cuenta propia.

## J-09-7 · Proponer relaciones entre fichas
- **Objetivo:** relaciones justificadas entre fichas (RAG011 y RAG012 candidatos).
- **Cadena:** 1) `[L E]` RAG/`recall_memory` y `KnowledgeCard`, `SourceSegment` y `RelationshipCandidate` (condicionales); `[D A]` propone solo relaciones con segmento fuente y tipo (depende_de, contradice, amplía, ejemplo_de); evita grafo especulativo; 2) `[C A] llm_generate` `card-relations@v1` → `CardRelations{relations[{relationRef, fromRef, toRef, kind, sourceSegmentRefs[], evidenceRefs[], confidence, reviewState, status:"candidate"|"reviewed"|"rejected"}], unknowns[]}`; 3) `[P E] save_artifact` relaciones justificadas; RAG011/RAG012 son candidatos sin activar; sin migración de esquema en runtime.
- **SOPs nativos:** ninguno de RAG; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); cambios RAG011/RAG012 (N), solo propuesta.
- **GAP:** `CardRelations`; relación sin cita; confianza sobrestimada; esquema RAG no migrado.
- **Handoffs/UX/bitácora:** a Alfonso, Pedro y LAIA; Documentos con citas; LAIA separa relación propuesta de conocimiento validado.

## J-09-8 · Evaluar utilidad de recuperación
- **Objetivo:** consultas y evidencia sobre utilidad real de la recuperación (RAG024 candidato), y expedientes I/K al día.
- **Cadena:** 1) `[L E]` `GroundedAnswer`, `KnowledgeQueue`, `ContradictionCheck`, `CardRelations` y consultas reales (condicionales); `[D A]` mide utilidad como consultas respondidas con citas válidas frente a huecos o reformulaciones; sin consultas registradas ⇒ `unknown`; 2) `[C A] llm_generate` `retrieval-utility@v1` → `RetrievalUtility{periodRef, queries[{queryRef, answered:boolean, citationValid:boolean, unresolvedRef?, reformulated:boolean, evidenceRefs[]}], usefulnessSummary?, gaps[], unknowns[]}`; 3) `[P E] save_artifact` consultas y evidencia; RAG024 es candidato sin activar; I/K quedan con criterios de entrega e expedientes; sin evaluación inventada.
- **SOPs nativos:** `plan-implementacion-piloto` (E) documentos; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E), `files.ts` (E); cambios RAG024 (N) solo propuesta.
- **GAP:** `RetrievalUtility`; consultas no registradas; cita inválida; evaluación D09 y corte LAIA; propuesta D10 sin iniciar.
- **Handoffs/UX/bitácora:** a Alfonso, LAIA y responsables; Documentos con citas y evidencia; bitácora reproducible.

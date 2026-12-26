# Ana — descomposición técnica granular D01

Ventana D01 (08:00–16:50), ocho sprints originales. Fuente [DIA-01 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-01.md) y storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-01.md`. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, campañas y proveedores.

## A-01-1 · Segmentar comercio, turismo, bienestar, formación y servicios
- **Objetivo:** segmentación inicial con fuentes autorizadas y evidencia de Marcos; sin inventar demanda.
- **Cadena:** 1) `[L E] query_business`/evidencia de Marcos o dataset autorizado → `sourceRefs[]`; `[D A]` agrupa por identidad y territorio, deduplica y calcula cobertura; 2) `[C A] llm_generate` `segment-brief@v1` → `SegmentBrief{segmentKey, territoryRef, needHypotheses[], sourceRefs[], exclusions[], unknowns[], priorityReason}`; valida refs; 3) `[P E] save_artifact` mapa de segmentos; si falta fuente, 2–3 hipótesis etiquetadas + plan de obtención; 4) `[A N] ask_user` para prioridad humana.
- **SOPs nativos:** `revisar-pipeline` (E) solo patrón de agregado+narrativa; no sustituye datos primarios.
- **Capacidades:** `marketing_segment_audience` 1.1.0 (A, snapshot/revisión/permiso/aprobación, salida 512 KiB); proveedor no asumido.
- **GAP:** dataset territorial y consentimiento; `SegmentBrief`; separar observación, hipótesis e intención confirmada.
- **Handoffs/UX/bitácora:** a Marcos y Antonio; mapa de segmentos con evidencia; LAIA registra artefacto.

## A-01-2 · Extraer problemas de auditorías de Marcos
- **Objetivo:** extraer problemas observados de auditorías web acreditadas y separarlos de hipótesis de impacto.
- **Cadena:** 1) `[L E] read_web`/artefacto de `auditar-web-lead` con enlace, fecha y limitaciones; 2) `[D A]` extractor determinista de citas por auditoría; tareas nativas independientes si hay lote; 3) `[C A] llm_generate` `problem-synthesis@v1` → `ProblemSynthesis{evidenceRefs[], problemStatement, affectedSegment, unknowns[], confidence}`; rechaza afirmación sin cita; 4) `[P E] save_artifact` matriz problema–segmento–evidencia.
- **SOPs nativos:** `auditar-web-lead` (E/A) como productor de fuente; `revisar-pipeline` no aplica.
- **Capacidades:** ninguna adicional; auditorías de Marcos condicionales.
- **GAP:** `ProblemSynthesis`, extractor de citas, confianza calibrada sin volumen inventado.
- **Handoffs/UX/bitácora:** a Pedro (viabilidad) y Carla (lenguaje); dos problemas contradictorios son revisión; LAIA no convierte hipótesis en hecho.

## A-01-3 · Diseñar mensajes sectoriales por problema
- **Objetivo:** 2–3 argumentos por sector con mensaje, prueba permitida, objeción y CTA.
- **Cadena:** 1) `[L E] recall_memory` oferta/marca/segmento/problema acreditados; 2) `[D A]` lista de claims permitidos y fuentes por brief; 3) `[C A] llm_generate` `message-spec@v1` → `MessageSpec{problemRef, audienceRef, claims[], claimEvidenceRefs[], objection, cta, unknowns[]}`; 4) `[D A]` validador determinista rechaza claims sin fuente, garantías o testimonios inventados; `[A A]` revisión humana de tono; `[P E] save_artifact`.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) como referencia de claims; `primer-contacto` no.
- **Capacidades:** `vm.social-post-prepare` (A: variantes con `fits` y `max_chars`); `marketing_segment_audience` (A).
- **GAP:** `MessageSpec`; biblioteca de claims aprobados; prohibido publicar por generar.
- **Handoffs/UX/bitácora:** a Carla (canal) y Alfonso (tono/criterios); familia de mensajes con estado; revisión antes de uso.

## A-01-4 · Transformar demos privadas de Pedro en guiones
- **Objetivo:** guiones breves de antes/después desde `demoRef` acreditado, sin afirmar resultados reales.
- **Cadena:** 1) `[L E]` `demoRef` y `limitations` de Pedro; si falta, dependencia declarada y guion condicional; 2) `[C A] llm_generate` `script-spec@v1` → `ScriptSpec{demoRef, sceneRefs[], syntheticDataRefs[], claimRefs[], channel, duration, rightsRefs[], unknowns[]}`; 3) `[D A]` valida duración, canal y encaje de claims; 4) `[P E] save_artifact`; `[K A] video_preview`/`motion.behavior.compile` como familias candidatas, nunca prueba de publicación.
- **SOPs nativos:** `auditar-web-lead` no; `preparar-propuesta-piloto` no.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (A).
- **GAP:** `ScriptSpec`; demo sin recibo bloquea; derechos y claims caducados; etiquetado sintético obligatorio.
- **Handoffs/UX/bitácora:** a Carla y Pedro; aprobación de uso por Alfonso; guion ligado a demo y versión.

## A-01-5 · Diseñar páginas de captación por oferta
- **Objetivo:** prototipo de landing por oferta con propuesta de valor, CTA, evento de consulta y destino controlado.
- **Cadena:** 1) `[L E] recall_memory` oferta y pruebas permitidas; 2) `[C A] llm_generate` `landing-spec@v1` → `LandingSpec{landingRef, version, offerRef, heading, proofRefs[], ctaRef, destinationRef, accessibilityChecks[], consentRequirement, testPlan}`; 3) `[K A] vm.propuesta` borrador HTML en sandbox; `webstudio.artifact.inspect` solo sobre artefacto aprobado; 4) `[D A]` comprueba CTA, doble clic, consentimiento y destino; conversión exige denominador y fuente (`unknown` si falta); `[P E] save_artifact`.
- **SOPs nativos:** `auditar-web-lead` no produce landing; `preparar-propuesta-piloto` no.
- **Capacidades:** `vm.propuesta` (A), `webstudio.artifact.inspect` (E/A), `branding.compile-design-tokens` (A).
- **GAP:** `LandingSpec`; destino controlado real; prohibido tráfico real o envío de formularios.
- **Handoffs/UX/bitácora:** a Pedro (validación técnica), Carla (canal), Marcos (recepción); prototipo y plan de prueba sin tráfico.

## A-01-6 · Preparar variantes orgánicas con Carla
- **Objetivo:** brief por audiencia y canal para Carla; orgánico, sin campaña pagada.
- **Cadena:** 1) `[L E] recall_memory` marca, activos y claims; `[D A]` comprueba derechos, vigencia y reglas de canal; 2) `[C A] llm_generate` `organic-pack-request@v1` → `OrganicPackRequest{briefRef, audienceRef, channelCandidates[], assetRefs[], claimRefs[], rightsRefs[], approvalNeeded, unknowns[]}`; 3) `[S E/A] vm.social-post-prepare` genera variantes borrador con límites de caracteres; 4) `[P E] save_artifact` paquete versionado; ninguna variante se publica por generarse.
- **SOPs nativos:** `preparar-propuesta-piloto` no; `primer-contacto` no.
- **Capacidades:** `vm.social-post-prepare` (E/A), `marketing_segment_audience` (A), `branding.compile-design-tokens` (A).
- **GAP:** `OrganicPackRequest`, dedupe de variantes; canal no autorizado o derecho ausente queda `blocked`; handoff a Juan para permisos.
- **Handoffs/UX/bitácora:** a Carla y Juan; paquete por canal con estado y responsable; LAIA registra borradores, no publicación.

## A-01-7 · Estimar inversión y retorno necesario con Antonio
- **Objetivo:** escenarios orgánico/pagado con supuestos, moneda, periodo, presupuesto máximo y criterio de parada.
- **Cadena:** 1) `[L E]` escenarios de Carla/Ana y datos de Antonio (condicionales); 2) `[D A]` cálculo determinista de rangos y sensibilidad; separa gasto propuesto/autorizado/comprometido/caja; si falta dato → rango condicional o `unknown`; 3) `[C A] llm_generate` `investment-scenario@v1` → `InvestmentScenario{scenarioRef, campaignKey, spend?, range?, assumptions[], breakEvenNeeds[], unknowns[], decisionNeeded}`; 4) `[P E] save_artifact`.
- **SOPs nativos:** `resumen-negocio` (E) contexto; `sales.quote.calculate` (A) solo con snapshot aprobado, no para atribución.
- **Capacidades:** `sales.quote.calculate` (A condicional); ninguna de gasto.
- **GAP:** `InvestmentScenario`; atribución y CAC solo con denominador documentado; gasto es aprobación separada de Alfonso.
- **Handoffs/UX/bitácora:** a Antonio y Alfonso; escenarios sin gasto y con fuentes; no prometer retorno.

## A-01-8 · Presentar selección creativa al fundador
- **Objetivo:** dossier revisable con hipótesis, piezas, claims, CTA, canales, inversión, riesgos y decisiones pendientes.
- **Cadena:** 1) `[L E]` `save_artifact` del día; 2) `[D A]` agregador determinista por `assetRef`/versión, deduplica y enlaza evidencia; excluye activos sin derechos; 3) `[C A] llm_generate` solo narra cifras calculadas y explica alternativas; 4) `[S E/A] revisar-pipeline` como patrón y aprobación nativa del kernel; `[P E] save_artifact` selección; `[P A]` handoffs a Alfonso, Carla, Antonio y LAIA.
- **SOPs nativos:** `revisar-pipeline` (E/A), `resumen-negocio` (E); `conciliacion-mensual` es de Antonio.
- **Capacidades:** ninguna de efecto; proyección Documentos/Cartera/Task Planner.
- **GAP:** si falta cifra, `unknown`; dos versiones no se suman; decisión ya revocada se marca; Chat explica qué se pide decidir.
- **Handoffs/UX/bitácora:** evaluación D01 y decisiones humanas pendientes explícitas; corte LAIA con cursor y sin spam.

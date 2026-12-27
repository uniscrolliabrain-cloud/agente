# Ana — descomposición técnica granular D02

Ventana D02 (08:00–16:50), ocho sprints originales. Fuente [DIA-02 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-02.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-02.md` y dirección D02. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, campañas y proveedores.

## A-02-1 · Leer preguntas comerciales reales
- **Objetivo:** leer preguntas comerciales reales y construir un mapa de dudas.
- **Cadena:** 1) `[L E] read_mail_thread`/lectura de hilos y `query_business` (Gmail condicional, `E`); `[D A]` deduplica preguntas por hilo y normaliza temas; 2) `[C A] llm_generate` `question-map@v1` → `QuestionMap{topic, questionRefs[], threadsRefs[], pattern, evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` mapa de dudas; no convertir pregunta en intención de compra.
- **SOPs nativos:** `revisar-pipeline` (E) patrón de agregado; `auditar-web-lead` no.
- **Capacidades:** RAG (E), conectores Gmail (E condicional); `files.ts` (E).
- **GAP:** `QuestionMap`; sin acceso a hilo real, fuentes acreditadas de Marcos; patrón agregado sin datos personales innecesarios.
- **Handoffs/UX/bitácora:** a Carla (conversación) y Juan (conocimiento); mapa con fuentes; LAIA no confunde duda con oportunidad.

## A-02-2 · Crear variantes educativas y diagnósticas
- **Objetivo:** copys por intención: variantes educativas y diagnósticas alineadas con marca.
- **Cadena:** 1) `[L E] recall_memory` brief, problema y claims permitidos; 2) `[K A] branding.compile-design-tokens` para identidad aprobada; `marketing_segment_audience` 1.1.0 solo si hay snapshot/revisión/permiso; 3) `[C A] llm_generate` `copy-variant@v1` → `CopyVariant{variantRef, intent:"educativa"|"diagnostica", audienceRef, text, claimRefs[], landingRef?, status:"draft"|"blocked"}`; 4) `[D A]` valida claims con fuente, longitud y ausencia de garantías; `[P E] save_artifact`.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) referencia de claims; `primer-contacto` no.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `marketing_segment_audience` (A), `vm.social-post-prepare` (E/A) variantes con `fits`.
- **GAP:** `CopyVariant`; claim sin fuente; segmento incompatible; sin publicación.
- **Handoffs/UX/bitácora:** a Carla (formatos) y Alfonso (tono); estado borrador/revisión en Documentos.

## A-02-3 · Preparar demostraciones breves
- **Objetivo:** clips privados de demostración breve, sin afirmar resultados reales.
- **Cadena:** 1) `[L E]` `demoRef` de Pedro y derechos (condicionales); si falta, dependencia declarada; 2) `[C A] llm_generate` `clip-brief@v1` → `ScriptSpec` con `demoRef`, `scenes[]`, `syntheticDataRefs[]`, `duration`, `channel`, `claimRefs[]`; 3) `[D A]` valida duración y claims; 4) `[K A] video_preview` 1.1.0 (identidad, claim, aprobación, at-most-once) y `motion.behavior.compile` como familias candidatas; `[P E] save_artifact` clip privado + recibo con `reviewRequired`.
- **SOPs nativos:** `auditar-web-lead` no; `plan-implementacion-piloto` (E) contexto de demo.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (A).
- **GAP:** `ScriptSpec`; proveedor no asumido; demo sin recibo bloquea; etiqueta sintética obligatoria.
- **Handoffs/UX/bitácora:** a Carla y Pedro; aprobación de uso por Alfonso; vista previa no es publicación.

## A-02-4 · Construir landing sectorial de prueba
- **Objetivo:** landing de prueba por sector con CTA y destino controlado; recorrido CTA probado.
- **Cadena:** 1) `[L E] recall_memory` oferta/problema/claims; 2) `[C A] llm_generate` `landing-spec@v1` → `LandingSpec{landingRef, version, offerRef, heading, proofRefs[], ctaRef, destinationRef, accessibilityChecks[], consentRequirement, testPlan}`; 3) `[K A] vm.propuesta` borrador HTML sandbox; `webstudio.artifact.inspect` solo sobre artefacto aprobado; 4) `[D A]` comprueba CTA, doble clic, consentimiento y destino controlado; 5) `[P E] save_artifact` recorrido y artefacto versionado.
- **SOPs nativos:** `auditar-web-lead` no produce landing; `preparar-propuesta-piloto` no.
- **Capacidades:** `vm.propuesta` (A), `webstudio.artifact.inspect` (E/A), `branding.compile-design-tokens` (A).
- **GAP:** `LandingSpec`; destino controlado real; prohibido tráfico real o formulario sin consentimiento.
- **Handoffs/UX/bitácora:** a Pedro (validación técnica), Carla (canal) y Marcos (recepción); prototipo sin tráfico real.

## A-02-5 · Comprobar recepción de consulta en entorno controlado
- **Objetivo:** verificar que la consulta del formulario/CTA llega a un receptor propio; recibo de prueba.
- **Cadena:** 1) `[D A]` datos sintéticos y destino de prueba propio; `[L E]` registro de eventos del receptor controlado (si existe); 2) `[D E/A] code_run`/`code_await` (claim, at-most-once) envía el caso de prueba al destino propio, sin terceros; 3) `[P E] save_artifact` `TestReceipt{caseRef, destinationRef, sentAt, receivedAt?, evidenceRef, confirmed, uncertain, limitations[]}`; 4) `[C A] llm_generate` solo resume resultados calculados; si no hay recibo ⇒ `incierto`, no repetir a ciegas.
- **SOPs nativos:** `auditar-web-lead` no; `verificar-base-contacto` no aplica a prueba interna.
- **Capacidades:** `code_run` (E), `files.ts` (E), `webstudio.artifact.inspect` (E/A) si aplica; runtime nativo.
- **GAP:** `TestReceipt`; destino propio autorizado; prueba de doble clic y error visible.
- **Handoffs/UX/bitácora:** a Pedro y Marcos; estado `confirmado`/`incierto`; LAIA registra solo recibo confirmado.

## A-02-6 · Contrastar formatos con Carla
- **Objetivo:** hipótesis por audiencia y formatos adecuados a cada canal con Carla.
- **Cadena:** 1) `[L E] recall_memory` brief/copies y `save_artifact` de Carla; 2) `[D A]` cruza audiencia–canal–formato y detecta duplicados; 3) `[C A] llm_generate` `format-hypothesis@v1` → `FormatHypothesis{audienceRef, channel, format, rationale, evidenceRefs[], unknowns[]}`; 4) `[S E/A] vm.social-post-prepare`/`vm.gmb-post-prepare` como verificación de límites; `[P E] save_artifact` hipótesis revisables; ninguna variante aprobada por generarse.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `marketing_segment_audience` (A).
- **GAP:** `FormatHypothesis`; canal no autorizado; sin publicación; aprobación de canal por Alfonso.
- **Handoffs/UX/bitácora:** a Carla (adaptación) y Juan (permisos); estado por hipótesis.

## A-02-7 · Diseñar medición y presupuesto con Antonio
- **Objetivo:** plan de atribución y presupuesto con supuestos, moneda, periodo y criterio de parada.
- **Cadena:** 1) `[L E]` eventos disponibles y `InvestmentScenario`/`AcquisitionScenario` (condicionales); `[D A]` define denominadores, fuente, periodo, cobertura y deduplicación; si denominador cero o atribución insuficiente ⇒ `unknown`; 2) `[C A] llm_generate` `measurement-plan@v1` → `MeasurementPlan{campaignKey, metricRefs[], denominators, sourceRefs[], budgetLimit?, currency?, stopCriteria[], unknowns[]}`; 3) `[P E] save_artifact` plan; no calcula conversión con muestras insuficientes.
- **SOPs nativos:** `resumen-negocio` (E) narrativa; `revisar-pipeline` (E/A) patrón.
- **Capacidades:** `sales.quote.calculate` (A) solo si hay snapshot, no para atribución.
- **GAP:** `MeasurementPlan`; datos de clic/impresión no asumidos; presupuesto requiere aprobación de Alfonso.
- **Handoffs/UX/bitácora:** a Antonio y Alfonso; plan con fuentes y desconocidos; no afirmar retorno.

## A-02-8 · Entregar recursos a Marcos y preparar siguiente familia
- **Objetivo:** kit comercial con recursos del día y preparación de la siguiente familia.
- **Cadena:** 1) `[L E]` `save_artifact` de copys, clips, landing, plan de medición; 2) `[D A]` agregador determinista por `assetRef`/versión, deduplica y excluye sin derechos; 3) `[C A] llm_generate` `commercial-kit@v1` → `CommercialKit{kitRef, dayRef, assetsRefs[], claimsRefs[], landingRefs[], pendingReview[], gaps[], nextFamilyProposal?}`; 4) `[S E/A] revisar-pipeline` solo narra cifras calculadas; `[P E] save_artifact` kit para Marcos; `[P A]` handoffs a Carla, Juan y LAIA.
- **SOPs nativos:** `revisar-pipeline` (E/A), `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de efecto; proyección Documentos/Task Planner.
- **GAP:** `CommercialKit`; activo sin derecho queda fuera; siguiente familia como propuesta sin iniciar D03.
- **Handoffs/UX/bitácora:** evaluación D02 y corte LAIA con cursor; decisiones humanas pendientes explícitas.

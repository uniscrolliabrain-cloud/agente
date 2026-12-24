# Ana — descomposición técnica granular D14

Ventana D14 (08:00–16:50), ocho sprints originales. Fuente [DIA-14 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-14.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-14.md` y dirección D14 (una empresa en marcha; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio; L, M, N, O, P, Q y R son referencias ficticias.

## A-14-1 · 08:00–08:50 · Mantener generación de demanda
- **Objetivo:** iniciativas en curso con fuente, audiencia, oferta, versión y estado real.
- **Cadena:** 1) `[L E]` Marketing, WebStudio, RAG, `ContinuityCampaign`, `EditorialPlan` y `BuildPlan` (condicionales); `[D A]` campañas y conversaciones vigentes siguen activas; pieza requiere derecho, versión y permiso; distingue hipótesis de resultado real; sin acceso deja la pieza en `blocked[]`; 2) `[C A] llm_generate` `demand-activity@v1` → `DemandActivity{activityRef, asOf, initiatives[{initiativeRef, sourceRefs[], audience, offer, version, state, evidenceRefs[], nextDecision?}], blocked[], unknowns[]}`; 3) `[P E] save_artifact` iniciativas; sin fabricar actividad ni métricas.
- **SOPs nativos:** `auditar-web-lead` (E/A) lectura pública; `primer-contacto` (E) no se ejecuta; `revisar-pipeline` (E) patrón.
- **Capacidades:** RAG (E), `files.ts` (E), `vm.audit-web` (E) referencia offline, `webstudio.artifact.inspect` (A) solo artefacto aprobado.
- **GAP:** `DemandActivity`; pieza sin derecho; campaña sin estado; oferta desactualizada.
- **Handoffs/UX/bitácora:** a Carla, Marcos y LAIA; Documentos con versión; LAIA registra demanda activa sin interrumpir.

## A-14-2 · 09:00–09:50 · Reconstruir actividad de quincena
- **Objetivo:** cronología real de la actividad de marketing de los 14 días.
- **Cadena:** 1) `[L E]` PG, Files, `/api/analytics/overview`, `CampaignRecord` y `PublicationRecord` (condicionales); `[D A]` agrupa por campaña, canal y fecha; separa publicado de preparado y de borrador; métricas sin fuente quedan fuera; O–R no cuentan como clientes; 2) `[C A] llm_generate` `marketing-rebuild@v1` → `MarketingRebuild{rebuildRef, windowRef, items[{ref, campaignRef, channel, at, state, sourceRefs[], evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` cronología + `[P A]` handoff a Juan y LAIA; sin inventar interacción.
- **SOPs nativos:** `resumen-negocio` (E) formato; `revisar-pipeline` (E) patrón.
- **Capacidades:** PG (E), `files.ts` (E), `/api/analytics/overview` (E), `save_artifact` (E).
- **GAP:** `MarketingRebuild`; borrador como publicado; métrica sin fuente; fecha duplicada.
- **Handoffs/UX/bitácora:** a Juan, LAIA y Marcos; Documentos con cronología; LAIA registra actividad verificada.

## A-14-3 · 10:00–10:50 · Medir oportunidades y costes atribuibles
- **Objetivo:** indicadores con denominadores explícitos de oportunidades y costes atribuibles.
- **Cadena:** 1) `[L E]` PG, `AcquisitionCost`, `OpportunityRecord` y `CampaignRecord` (condicionales); `[D A]` aritmética exacta en decimal con moneda; oportunidad atribuida exige canal, ventana y fuente; coste observado separado de supuesto; coste sin permiso de canal no se presume cero; 2) `[C A] llm_generate` `attributable-measure@v1` → `AttributableMeasure{measureRef, asOf, currency, metrics[{metricRef, label, numerator, denominator, value, basis, evidenceRefs[]}], attributionLimits[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` indicadores + `[P A]` handoff a Antonio, Carla y LAIA; sin inflar atribución.
- **SOPs nativos:** `resumen-negocio` (E/A) formato; `conciliacion-mensual` (E) exactitud.
- **Capacidades:** PG (E), `code_run`/`code_await` (E) cálculo reproducible, `marketing_segment_audience` (A) solo con permiso y aprobación, `files.ts` (E).
- **GAP:** `AttributableMeasure`; atribución sin denominador; coste supuesto como observado; oportunidad como cliente.
- **Handoffs/UX/bitácora:** a Antonio, Carla, LAIA y fundador; Documentos con supuestos; LAIA separa coste de oportunidad.

## A-14-4 · 11:00–11:50 · Evaluar mensajes y activos por evidencia
- **Objetivo:** aprendizajes y dudas sustentados sobre mensajes y activos por evidencia.
- **Cadena:** 1) `[L E]` Marketing, RAG, `AssetVersion`, `EvidenceClaim` y `MarketingRebuild` (condicionales); `[D A]` por mensaje o activo: versión, audiencia, evidencia y límite; un resultado sin prueba queda como hipótesis; piezas con derecho dudoso no se reutilizan; 2) `[C A] llm_generate` `asset-evaluation@v1` → `AssetEvaluation{evaluationRef, asOf, items[{assetRef, version, message, evidenceRefs[], result, hypothesis, limits[], rightsStatus}], learnings[], doubts[], unknowns[]}`; 3) `[P E] save_artifact` evaluación + `[P A]` handoff a Carla, Juan y LAIA; sin publicar ni reescribir activos.
- **SOPs nativos:** `resumen-negocio` (E) formato; `revisar-pipeline` (E) patrón.
- **Capacidades:** RAG (E), `files.ts` (E), `webstudio.artifact.inspect` (A) solo artefacto aprobado, `branding.compile-design-tokens` (A) referencia.
- **GAP:** `AssetEvaluation`; resultado sin evidencia; activo sin derecho; hipótesis como aprendizaje.
- **Handoffs/UX/bitácora:** a Carla, Juan, LAIA y fundador; Documentos con versión; LAIA registra aprendizaje condicionado.

## A-14-5 · 12:00–12:50 · Reconstruir contribuciones del equipo
- **Objetivo:** relaciones acreditadas entre aportes del equipo y resultados.
- **Cadena:** 1) `[L E]` PG, tareas nativas, handoffs y `CollaborationReview` de Pedro (condicionales); `[D A]` por aporte: emisor, referencia, activo, estado y criterio; un handoff planificado no es entregado; contribución sin evidencia queda en `unknowns[]`; 2) `[C A] llm_generate` `team-contributions@v1` → `TeamContributions{contributionsRef, asOf, items[{from, ref, artifactRef?, status, resultRef?, evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a LAIA, Alfonso y responsables; sin evaluar personas con supuestos.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), tareas nativas (E), `files.ts` (E).
- **GAP:** `TeamContributions`; aporte supuesto; relación sin fuente; doble conteo de contribución.
- **Handoffs/UX/bitácora:** a LAIA, Alfonso y Carla; Documentos con estado; LAIA registra contribuciones comprobables.

## A-14-6 · 13:00–13:50 · Consolidar patrimonio creativo con Juan
- **Objetivo:** recursos versionados y patrimonio creativo consolidado con Juan.
- **Cadena:** 1) `[L E]` Files, RAG, `AssetEvaluation`, `TeamContributions` y `DocVersion` (condicionales); `[D A]` cada recurso exige original, versión, derecho y fuente; excluye datos personales innecesarios; separa recurso vigente de histórico y de propuesta; no activa nada; 2) `[C A] llm_generate` `creative-patrimony@v1` → `CreativePatrimony{patrimonyRef, cards[{cardRef, topic, version, factRefs[], sourceRefs[], rightsStatus}], assets[{assetRef, version, status, evidenceRefs[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y LAIA; sin publicar ni modificar originales.
- **SOPs nativos:** `plan-implementacion-piloto` (E) no aplica; `auditar-web-lead` (E) no aplica.
- **Capacidades:** `files.ts` (E), RAG (E), `save_artifact` (E).
- **GAP:** `CreativePatrimony`; versión sin original; derecho desconocido; propuesta como recurso vigente.
- **Handoffs/UX/bitácora:** a Juan, LAIA y Carla; Documentos con versión; LAIA registra patrimonio candidato.

## A-14-7 · 15:00–15:50 · Presentar balance al fundador y LAIA
- **Objetivo:** informe verificable del área con hechos, límites y decisiones abiertas.
- **Cadena:** 1) `[L E]` `DemandActivity`, `MarketingRebuild`, `AttributableMeasure`, `AssetEvaluation`, `TeamContributions` y `CreativePatrimony` (condicionales); `[D A]` resume solo lo registrado; separa resultado verificado, hipótesis y pendiente; oportunidad atribuida no es venta; coste supuesto visible; 2) `[C A] llm_generate` `marketing-balance@v1` → `MarketingBalance{balanceRef, windowRef, facts[], verifiedResults[], hypotheses[], pending[], openDecisions[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, LAIA y Alfonso; sin declarar éxito no verificado.
- **SOPs nativos:** `resumen-negocio` (E/A) narrativa sobre cifras calculadas; `revisar-pipeline` (E) patrón.
- **Capacidades:** `save_artifact` (E), PG (E), `files.ts` (E).
- **GAP:** `MarketingBalance`; hipótesis como resultado; coste oculto; pendiente omitido.
- **Handoffs/UX/bitácora:** a fundador, LAIA y Alfonso; Documentos con versión; `decisionNeeded` explícito.

## A-14-8 · 16:00–16:50 · Preparar siguiente ola sin cerrar operación
- **Objetivo:** horizonte abierto con la siguiente ola de demanda sin cerrar campañas ni conversaciones.
- **Cadena:** 1) `[L E]` Marketing, PG, RAG, `MarketingBalance`, `ContinuityCampaign` y `OpportunityRecord` (condicionales); `[D A]` campañas vigentes no se interrumpen; O, P, Q y R en cartera conservan siguiente paso; piezas nuevas con derecho y permiso verificados; separa compromiso firme de ambición; 2) `[C A] llm_generate` `next-wave-plan@v1` → `NextWavePlan{planRef, windowRef, openInitiatives[{ref, state, nextStep}], newPieces[{pieceRef, purpose, rightsStatus, approvalRequired:true}], targets[{targetRef, label, basis}], decisionNeeded, unknowns[]}` con `label` = ambición cuando no hay base; 3) `[P E] save_artifact` + `[P A]` handoff a fundador, Alfonso, Carla y LAIA; sin publicar ni gastar.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `plan-implementacion-piloto` (E) no aplica.
- **Capacidades:** RAG (E), `files.ts` (E), `marketing_segment_audience` (A) solo referencia, `save_artifact` (E).
- **GAP:** `NextWavePlan`; campaña cerrada por calendario; pieza sin derecho; ambición como compromiso.
- **Handoffs/UX/bitácora:** a fundador, Alfonso, Carla y LAIA; Documentos con estado; `decisionNeeded` explícito.

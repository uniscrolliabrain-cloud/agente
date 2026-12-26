# LAIA — descomposición técnica granular D11

Ventana D11 (08:00–16:50), ocho sprints originales. Fuente [DIA-11 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT08-LAIA/DIA-11.md), storytelling `agntiapro-tenant@fc55e715.../08-LAIA/DIA-11.md` y dirección D11 (reputación y continuidad; escenario ficticio). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–O son hipótesis narrativas, no clientes reales; A2 es una ampliación ficticia. LAIA consulta en solo lectura y no crea dependencia obligatoria.

## L-11-1 · 08:00–08:50 · Leer evidencias de calidad
- **Objetivo:** resultados verificables leyendo evidencias de calidad de Pedro y Files.
- **Cadena:** 1) `[L E]` Files/PG, `EvidencePack`, `DeliveryStatus` y `TestEvidence` (condicionales); `[D A]` agrupa y deduplica por encargo y revisión; separa prueba con recibo de resultado declarado; 2) `[C A] llm_generate` `quality-digest@v1` → `QualityDigest{digestRef, period, items[{itemRef, engagementRef, evidenceRef, state, limits[]}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` resultados verificables; sin inventar actividad.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), PG (E), `clientes.case.read` (E, binding).
- **GAP:** `QualityDigest`; prueba parcial como completa; evidencia sin recibo; revisión sin fecha.
- **Handoffs/UX/bitácora:** a Pedro, Alfonso y Marcos; Documentos con estado; bitácora cada 10 min con `cutRef` y `factRefs[]` (N/A).

## L-11-2 · 09:00–09:50 · Contrastar permisos de casos
- **Objetivo:** derechos de uso contrastados entre Juan y PG.
- **Cadena:** 1) `[L E]` Juan, PG, `PermissionScope`, `PublicationPermission` y `ReferenceConsent` (condicionales); `[D A]` cruza permiso declarado por Marcos con registro de Juan y evidencia; permiso no registrado equivale a denegado para publicación; marca caducidad; 2) `[C A] llm_generate` `rights-status@v1` → `RightsStatus{rightsRef, items[{caseRef, permissionRef?, status:\"vigente\"|\"limitado\"|\"denegado\"|\"no_registrado\", channels[], expiresAt?}], conflicts[], unknowns[]}`; 3) `[P E] save_artifact` derechos; sin autoridad jurídica.
- **SOPs nativos:** `verificar-base-contacto` (E/A) patrón de contraste; `primer-contacto` (E) no se ejecuta.
- **Capacidades:** PG (E), RAG (E), `ask_user` (E); no concede permisos.
- **GAP:** `RightsStatus`; permiso genérico; caducidad no registrada; contradicción entre fuentes.
- **Handoffs/UX/bitácora:** a Juan, Ana, Carla y Alfonso; Documentos con estado; LAIA registra permiso no registrado como bloqueo.

## L-11-3 · 10:00–10:50 · Relacionar comunicación y reputación
- **Objetivo:** activos permitidos relacionando comunicación y reputación entre Ana y Carla.
- **Cadena:** 1) `[L E]` Ana, Carla, `ContentFamily`, `VariantSet`, `PublicationChecklist` y `RightsStatus` (condicionales); `[D A]` relaciona cada pieza con su permiso y su estado aprobado/preparado/publicado; pieza sin permiso vigente no es activo permitido; 2) `[C A] llm_generate` `allowed-assets@v1` → `AllowedAssetsMap{mapRef, pieces[{pieceRef, familyRef, channel, permissionRef?, status, allowed:boolean, limits[]}], blocked[], unknowns[]}`; 3) `[P E] save_artifact` activos permitidos; sin publicar.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` (E) no aplica.
- **Capacidades:** PG (E), `files.ts` (E), `redes-package.ts` (E) solo lectura de estado.
- **GAP:** `AllowedAssetsMap`; pieza publicada sin registro; permiso por canal incompleto; variante final sin `redesC8`.
- **Handoffs/UX/bitácora:** a Ana, Carla, Juan y Alfonso; Documentos con estado; LAIA marca activos bloqueados.

## L-11-4 · 11:00–11:50 · Relacionar confianza y oportunidades
- **Objetivo:** señales no causales relacionando confianza y oportunidades con Marcos y PG.
- **Cadena:** 1) `[L E]` Marcos, PG, `OpportunityRecord`, `IntakeItem`, `AttributionReport` y `EvidencePack` (condicionales); `[D A]` cruza por periodo y canal; marca coincidencias temporales como señal no causal; denominadores explícitos; sin dato personal fuera de ámbito; 2) `[C A] llm_generate` `trust-signals@v1` → `TrustSignals{signalsRef, period, links[{assetRef?, caseRef?, signalRef, opportunityRefs[], causal:false, uncertainty}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` señales no causales; sin atribución de venta.
- **SOPs nativos:** `revisar-pipeline` (E/A) agregado; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `/api/analytics/overview` (E), `query_business` (E).
- **GAP:** `TrustSignals`; correlación como causa; cohorte sin definir; nexo no registrado.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Alfonso; Documentos con periodo; LAIA registra señal no causal.

## L-11-5 · 12:00–12:50 · Contrastar efectos económicos
- **Objetivo:** atribución condicionada contrastando efectos económicos con Antonio y PG.
- **Cadena:** 1) `[L E]` Antonio, PG, `LiquidityState`, `PipelineIndicators`, `ReworkMeasure`, `ContentEconomics` y `MarginSnapshot` (condicionales); `[D A]` verifica que cada cifra tenga moneda, base y fuente; separa observado de supuesto; no atribuye contribución causal a contenidos o relaciones; 2) `[C A] llm_generate` `economic-contrast@v1` → `EconomicContrast{contrastRef, period, lines[{lineRef, observed, assumed, currency, sourceRef, uncertainty}], contradictions[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` atribución condicionada; sin decisión de recursos.
- **SOPs nativos:** `conciliacion-mensual` (E/A) patrón de exactitud; `resumen-negocio` (E) formato.
- **Capacidades:** PG (E), `files.ts` (E); lectura sin cálculo financiero propio.
- **GAP:** `EconomicContrast`; supuesto como observado; moneda ambigua; margen sin base de coste.
- **Handoffs/UX/bitácora:** a Antonio, Alfonso y fundador; Documentos con supuestos; LAIA separa observado, supuesto e hipótesis.

## L-11-6 · 13:00–13:50 · Detectar sobrecarga y compromisos contradictorios
- **Objetivo:** conflictos concretos detectando sobrecarga y compromisos contradictorios.
- **Cadena:** 1) `[L E]` tareas nativas y runtime (E) solo lectura de estado, `DeliveryStatus`, `AcceptanceRecord` y compromisos por encargo (A2, I, K, L, M, N, P, Q, J) (condicionales); `[D A]` cruza carga asignada, plazos y compromisos; detecta doble asignación, entrega comprometida sin prueba y contradicción entre promesas; sin supervisar personas; 2) `[C A] llm_generate` `conflict-report@v1` → `ConflictReport{reportRef, conflicts[{conflictRef, kind, refs[], severity, ownerSuggestion, decisionNeeded}], overloadedQueues[], unknowns[]}`; 3) `[P E] save_artifact` conflictos concretos + `[P A]` handoff a Alfonso y responsables; sin reasignar.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; ninguno reasigna tareas.
- **Capacidades:** tareas nativas (E), runtime (E solo lectura), PG (E).
- **GAP:** `ConflictReport`; carga real no registrada; plazo supuesto; conflicto sin responsable.
- **Handoffs/UX/bitácora:** a Alfonso, Pedro, Marcos y Antonio; `decisionNeeded` explícito; LAIA no compromete recursos.

## L-11-7 · 15:00–15:50 · Proponer correcciones y prácticas
- **Objetivo:** alternativas proponiendo correcciones y prácticas con Juan y Pedro.
- **Cadena:** 1) `[L E]` Juan, Pedro, `PracticeCandidate`, `PracticeStatus`, `NarrativeSOP`, `ConflictReport` y `QualityDigest` (condicionales); `[D A]` vincula cada corrección con un conflicto o defecto concreto y con evidencia; práctica con uso real; no activa SOP ni diseña software; 2) `[C A] llm_generate` `improvement-options@v1` → `ImprovementOptions{optionsRef, items[{optionRef, problemRef, proposal, evidenceRefs[], ownerSuggestion, reversible, practicesRef?}], rejected[], unknowns[]}`; 3) `[P E] save_artifact` alternativas + `[P A]` handoff a Juan, Pedro y Alfonso; sin ejecutar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) patrón; ninguno se activa.
- **Capacidades:** PG (E), RAG (E), `files.ts` (E).
- **GAP:** `ImprovementOptions`; corrección sin defecto; práctica sin recibo; alternativa que crea dependencia de LAIA.
- **Handoffs/UX/bitácora:** a Juan, Pedro, Antonio y Alfonso; Documentos con versión; LAIA no sustituye criterio profesional.

## L-11-8 · 16:00–16:50 · Presentar riesgos y continuidad
- **Objetivo:** decisiones para el fundador presentando riesgos y continuidad.
- **Cadena:** 1) `[L E]` `ConflictReport`, `RightsStatus`, `AllowedAssetsMap`, `EconomicContrast`, `TrustSignals` y `ImprovementOptions` (condicionales); `[D A]` prioriza riesgos por evidencia y reversibilidad; separa riesgo observado de hipótesis; sin decisión atribuida; 2) `[C A] llm_generate` `direction-options@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}` y `ContinuityRisk{riskRef, itemRef, kind, severity, evidenceRefs[], mitigation, decisionNeeded}`; 3) `[P E] save_artifact` decisiones + `[P A]` handoff a fundador y Alfonso; decisión humana con registro.
- **SOPs nativos:** `resumen-negocio` (E) formato; `verificar-base-contacto` (E) no aplica.
- **Capacidades:** `files.ts` (E), `save_artifact` (E), Kernel/aprobaciones nativas (E) solo registro de decisión real.
- **GAP:** `DecisionOption`, `ContinuityRisk`; riesgo sin evidencia; decisión sin `humanDecisionRef`; continuidad supuesta.
- **Handoffs/UX/bitácora:** a fundador, Alfonso y responsables; `decisionNeeded` explícito; LAIA no decide ni activa nada.

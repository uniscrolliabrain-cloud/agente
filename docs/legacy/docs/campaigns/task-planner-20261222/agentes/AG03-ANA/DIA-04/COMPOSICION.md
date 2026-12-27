# Ana — descomposición técnica granular D04

Ventana D04 (08:00–16:50), ocho sprints originales. Fuente [DIA-04 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-04.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-04.md` y dirección D04. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, campañas y proveedores.

## A-04-1 · Consultar pruebas y aceptación de Pedro
- **Objetivo:** evidencia disponible de pruebas y aceptación de Pedro, sin asumir conformidad.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `DeliverableReadiness`, `AcceptancePack` y `AcceptanceRecord` (condicionales); `[D A]` marca pruebas con evidencia y estado de aceptación `pending/accepted`; 2) `[C A] llm_generate` `evidence-available@v1` → `EvidenceAvailable{engagementRef, revision, criteriaMet[], evidenceRefs[], pendingRefs[], limitations[], unknowns[]}`; 3) `[P E] save_artifact` evidencia disponible; prueba no es aceptación; aceptación explícita de Marcos/cliente.
- **SOPs nativos:** `plan-implementacion-piloto` (E) criterios; `revisar-pipeline` (E) patrón.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; `webstudio.artifact.inspect` (E/A) solo artefacto aprobado.
- **GAP:** `EvidenceAvailable`; aceptación parcial; dato privado; no publicar demostraciones sin permiso.
- **Handoffs/UX/bitácora:** a Carla y Marcos; evidencia con versión; LAIA separa prueba de aceptación.

## A-04-2 · Verificar derechos y permiso de uso
- **Objetivo:** registro de autorización de uso de casos, marcas y pruebas.
- **Cadena:** 1) `[L E]` `BrandResource`, `RightsChecklist` y consentimiento (condicionales); `[D A]` comprueba titularidad, consentimiento, vigencia, canal y revocación; sin consentimiento vigente ⇒ uso prohibido; 2) `[C A] llm_generate` `usage-rights@v1` → `UsageRights{assetRef, caseRef?, scopeOfUse[], channels[], consentRefs[], restrictions[], expiry?, reviewRef?, status:"authorized"|"pending"|"denied"}`; 3) `[P E] save_artifact` registro de autorización; Juan verifica base y Alfonso aprueba si hay duda.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporta evaluación candidata; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin autoridad jurídica propia.
- **GAP:** `UsageRights`; permiso verbal sin evidencia; revocación; dato de cliente identificable.
- **Handoffs/UX/bitácora:** a Juan, Carla y Marcos; estado por activo; LAIA registra permiso solo con fuente.

## A-04-3 · Crear ejemplo general sin datos privados
- **Objetivo:** demo sintética etiquetada que ilustre la solución sin datos privados.
- **Cadena:** 1) `[D A]` datos sintéticos etiquetados y activos autorizados; 2) `[C A] llm_generate` `synthetic-example@v1` → `SyntheticExample{exampleRef, scenarioRef, syntheticDataRefs[], scenes[], claimsAllowed[], claimRefs[], landingRef?, status:"draft"|"blocked"}`; 3) `[K A] motion.behavior.compile`, `video_preview` 1.1.0, `vm.propuesta` como familias candidatas (recibo, `reviewRequired`, at-most-once); 4) `[P E] save_artifact` demo sintética etiquetada; sin datos privados ni afirmación de resultado real.
- **SOPs nativos:** `auditar-web-lead` no; `plan-implementacion-piloto` (E) contexto.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.propuesta` (A), `branding.compile-design-tokens` (A).
- **GAP:** `SyntheticExample`; proveedor no asumido; claim prohibido; derechos de marca.
- **Handoffs/UX/bitácora:** a Carla y Marcos; Documentos con etiqueta sintética; sin publicación.

## A-04-4 · Explicar recorrido reserva y presupuesto
- **Objetivo:** piezas educativas que expliquen el recorrido de reserva y presupuesto con precisión.
- **Cadena:** 1) `[L E] recall_memory`/RAG de `OfferKnowledgeCard`, `DemoEvidence` y `FaqCandidate` (condicionales); `[D A]` valida afirmaciones contra fuentes; 2) `[C A] llm_generate` `educational-piece@v1` → `EducationalPiece{pieceRef, topic, sourceRefs[], text, claimsRefs[], audienceRef, format, status:"draft"|"blocked"}`; 3) `[K A] branding.compile-design-tokens` para identidad; 4) `[P E] save_artifact` piezas educativas; lo no verificado se omite o se pregunta a Pedro/Juan.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `resumen-negocio` no.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `vm.social-post-prepare` (E/A), RAG (E).
- **GAP:** `EducationalPiece`; precisión técnica requiere Pedro; fuente vencida; sin prometer resultado.
- **Handoffs/UX/bitácora:** a Carla y Juan; Documentos con versión; revisión antes de publicar.

## A-04-5 · Adaptar argumentos a sectores semejantes
- **Objetivo:** variantes por necesidad para sectores semejantes con prueba permitida.
- **Cadena:** 1) `[L E]` `SegmentBrief`, `ProblemSynthesis` y `UsageRights` (condicionales); `[D A]` verifica que la prueba sea general y no dato de cliente; adaptación no fragmenta marca; 2) `[C A] llm_generate` `sector-arguments@v1` → `SectorArgument{variantRef, sectorRef, needRef, argument, proofRefs[], claimRefs[], exclusions[], unknowns[]}`; 3) `[D A]` valida claims con fuente; `[P E] save_artifact` variantes; sin generalizar un caso privado sin permiso.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) referencia; `primer-contacto` no.
- **Capacidades:** `marketing_segment_audience` 1.1.0 (A condicional), `branding.compile-design-tokens` (E/A), RAG (E).
- **GAP:** `SectorArgument`; prueba no autorizada; sector incompatible; sin cifras inventadas.
- **Handoffs/UX/bitácora:** a Carla y Marcos; variantes revisables; LAIA no convierte argumento en hecho.

## A-04-6 · Preparar formatos con Carla
- **Objetivo:** kit de distribución con formatos por canal y derechos.
- **Cadena:** 1) `[L E]` `ChannelBrief`, piezas de Ana y activos de Carla (condicionales); `[D A]` cruza formato, canal, duración y derechos; 2) `[C A] llm_generate` `distribution-kit@v1` → `DistributionKit{kitRef, assetsRefs[{assetRef, version, format, channel, rightsRef, claimRefs[], status}], gaps[], pendingReview[]}`; 3) `[K E/A] vm.social-post-prepare`/`vm.gmb-post-prepare` verifican límites; `redes-package.ts` (E) manifiesto de preparación con hashes y `approvalId`; 4) `[P E] save_artifact` kit de distribución; ninguna variante `scheduled` sin aprobación.
- **SOPs nativos:** `primer-contacto` no; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `redes-package.ts` (E/A), `branding.compile-design-tokens` (A).
- **GAP:** `DistributionKit`; cuenta no conectada; derecho ausente; aprobación por versión/canal; sin publicar.
- **Handoffs/UX/bitácora:** a Carla y Alfonso; kit con estado y responsable; LAIA no confunde preparación con publicación.

## A-04-7 · Vincular materiales a dudas de Marcos
- **Objetivo:** recursos por oportunidad vinculados a dudas comerciales reales.
- **Cadena:** 1) `[L E]` `ObjectionMatrix`, hilos/dudas de Marcos y `save_artifact` (condicionales); `[D A]` empareja duda con material vigente y con derechos; 2) `[C A] llm_generate` `resource-for-doubt@v1` → `ResourceLink{doubtRef, opportunityRef?, resourceRefs[{assetRef, version, fitReason}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` recursos por oportunidad; si falta material, propone creación sin inventar prueba.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo, `marketing_segment_audience` (A).
- **GAP:** `ResourceLink`; material caducado; derecho ausente; versión incorrecta.
- **Handoffs/UX/bitácora:** a Marcos y Carla; Documentos con enlace y versión; LAIA registra handoff.

## A-04-8 · Medir señales de confianza sin inventar impacto
- **Objetivo:** hipótesis revisadas sobre señales de confianza, sin afirmar impacto o ventas.
- **Cadena:** 1) `[L E]` eventos reales de canal, `TrustSignal`, `UsageRights` y `AcceptanceRecord` (condicionales); `[D A]` calcula agregados solo con denominador, periodo y cobertura; si faltan ⇒ `unknown`; 2) `[C A] llm_generate` `trust-review@v1` → `TrustReview{period, signalsRefs[], counts?, unknowns[], hypotheses[{hypothesisRef, evidenceRefs[], confidence}], nextCheck?}`; 3) `[P E] save_artifact` hipótesis revisadas; correlación no es causa; sin cifras de impacto inventadas.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** RAG (E); ninguna de analítica nueva; `files.ts` (E).
- **GAP:** `TrustReview`; denominador cero; atribución insuficiente; evaluación D04 y corte LAIA con cursor; propuesta D05 sin iniciar.
- **Handoffs/UX/bitácora:** a Marcos, Carla y Juan; plan con fuentes y desconocidos.

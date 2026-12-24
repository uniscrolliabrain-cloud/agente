# Ana — descomposición técnica granular D10

Ventana D10 (08:00–16:50), ocho sprints originales. Fuente [DIA-10 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT04-ANA/DIA-10.md), storytelling `agntiapro-tenant@fc55e715.../04-ANA/DIA-10.md` y dirección D10. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, campañas, publicaciones y proveedores. A–O son hipótesis narrativas; A2 es una propuesta de ampliación ficticia.

## A-10-1 · Consultar necesidades y entregas de clientes
- **Objetivo:** mapa autorizado de necesidades y entregas de clientes existentes, sin datos fuera de permiso.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `ClientMap`, `DeliveryPackage`, `AcceptanceRecord`, `DeliveredReview` y permisos de uso (condicionales); `[D A]` incluye solo información autorizada por el cliente; retira datos personales y notas internas; separa aceptado de entregado; 2) `[C A] llm_generate` `authorized-client-map@v1` → `AuthorizedClientMap{asOf, clients[{clientRef, engagements[{engagementRef, delivered:boolean, accepted:boolean, needRefs[], authorizedInfoRefs[], gaps[]}], permissionRefs[], limits[]}], unknowns[]}`; 3) `[P E] save_artifact` mapa autorizado; sin permiso no entra.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `revisar-pipeline` (E) formato.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding); sin CRM universal.
- **GAP:** `AuthorizedClientMap`; permiso genérico; dato sin minimizar; entrega sin aceptación.
- **Handoffs/UX/bitácora:** a Carla, Marcos y Juan; Documentos con permiso; LAIA separa entregado de aceptado.

## A-10-2 · Preparar orientación de uso
- **Objetivo:** guías de aprovechamiento que ayuden al cliente a usar lo entregado.
- **Cadena:** 1) `[L E]` `AuthorizedClientMap`, `UsageGuide`, `TechnicalBrief`, `IntegralDemo` y `BrandResource` (condicionales); `[D A]` convierte guía técnica en orientación comprensible; comprueba claims y derechos; no amplía alcance ni promete resultados; 2) `[C A] llm_generate` `usage-orientation@v1` → `UsageOrientation{items[{itemRef, engagementRef, version, audienceRef, format:"guia"|"video"|"infografia", contentRef, claimRefs[], evidenceRefs[], limits[], status:"draft"|"blocked"}], unknowns[]}`; 3) `[K A] video_preview` 1.1.0, `branding.compile-design-tokens`, `vm.propuesta` (A); `[P E] save_artifact` guías de aprovechamiento; sin publicar ni enviar.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) manual breve; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `video_preview` 1.1.0 (A), `branding.compile-design-tokens` (E/A), `files.ts` (E).
- **GAP:** `UsageOrientation`; promesa de resultado; dato de cliente sin permiso; guía sin revisión de Pedro.
- **Handoffs/UX/bitácora:** a Carla, Pedro y Juan; Documentos con versión; LAIA registra guía, no publicación.

## A-10-3 · Explicar mejoras complementarias sin ampliar contrato
- **Objetivo:** material para Marcos que explique mejoras complementarias sin ampliar el contrato vigente (A2).
- **Cadena:** 1) `[L E]` `AuthorizedClientMap`, `ExpansionOpportunity`, `OfferKnowledgeCard`, `ScopeLimit` y `AdditionalOffer` (condicionales); `[D A]` separa lo incluido en contrato de la mejora complementaria (p. ej. reserva por enlace); toda mejora se presenta como nuevo alcance con su propio encargo; 2) `[C A] llm_generate` `complementary-material@v1` → `ComplementaryMaterial{clientRef, materialRef, version, improvementRef, includedInContractRefs[], newScopeNotes, claimRefs[], evidenceRefs[], limits[], status:"draft"|"blocked", approvalNeeded}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos y Antonio; sin precio ni envío.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `vm.propuesta` (A), `files.ts` (E), `sales.quote.calculate` (A) solo referencia con snapshot.
- **GAP:** `ComplementaryMaterial`; mejora presentada como incluida; precio sin snapshot; claim sin prueba.
- **Handoffs/UX/bitácora:** a Marcos, Antonio y Juan; Documentos con versión; Chat explica por qué es alcance nuevo.

## A-10-4 · Generalizar aprendizajes de Pedro
- **Objetivo:** demos sin datos privados que generalicen aprendizajes de Pedro.
- **Cadena:** 1) `[L E]` `DeliveredReview`, `TestSuiteCandidate`, `ComponentPattern`, `SectorDemo` y `UsageRights` (condicionales); `[D A]` extrae patrón reutilizable, sustituye datos reales por sintéticos, retira secretos y URLs privadas; comprueba derecho de reutilización; 2) `[C A] llm_generate` `generalized-demo@v1` → `GeneralizedDemo{demoRef, version, patternRef, syntheticData:true, cases[{caseRef, scenario, expectedBehavior, outputRef, limits[]}], evidenceRefs[], privacyChecks[], rightsRefs[], status:"draft"|"blocked"}`; 3) `[K A] video_preview` 1.1.0, `webstudio.artifact.inspect` sobre artefacto aprobado; IAMotion (N/A) no asumido; 4) `[P E] save_artifact` demos sin datos privados; sin publicar.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `auditar-web-lead` (E/A) si aplica.
- **Capacidades:** `video_preview` 1.1.0 (A), `webstudio.artifact.inspect` (E/A), `code_run` (E) solo ensayo, `files.ts` (E).
- **GAP:** `GeneralizedDemo`; IAMotion sin contrato observado; dato privado filtrado; demo tomada como producto.
- **Handoffs/UX/bitácora:** a Pedro, Carla y Juan; Documentos con versión; LAIA registra demo.

## A-10-5 · Preparar comunicación respetuosa con Carla
- **Objetivo:** borradores pertinentes de comunicación respetuosa con Carla (seguimiento de formulario C, uso, sin presión).
- **Cadena:** 1) `[L E]` `AuthorizedClientMap`, `UsageOrientation`, `SatisfactionRequest`, `ConsentRecord` y `InboundItem` (condicionales); `[D A]` verifica canal, permiso, baja y pertinencia; excluye mensajes masivos; sin incentivo ni presión; 2) `[C A] llm_generate` `respectful-draft@v1` → `RespectfulDraft{items[{draftRef, clientRef?, engagementRef?, purpose, channel, text, optOutNote, claimRefs[], consentRefs[], status:"draft"|"blocked"}], unknowns[]}`; 3) `[A A]` `prepare_email` y `vm.whatsapp-reply-prepare` solo borrador; envío separado con recibo; fuera de disponibilidad se prepara para el momento permitido; `[P E] save_artifact` borradores pertinentes.
- **SOPs nativos:** `follow-up-3-dias` (E/A) elegibilidad; `primer-contacto` (E/A) si canal y permiso; `verificar-base-contacto` (E/A).
- **Capacidades:** `prepare_email` (E), `vm.whatsapp-reply-prepare` (E), Gmail (E condicional), `files.ts` (E).
- **GAP:** `RespectfulDraft`; contacto sin base; mensaje con incentivo; canal no permitido.
- **Handoffs/UX/bitácora:** a Carla y LAIA; bandeja con borrador; LAIA solo registra envío confirmado.

## A-10-6 · Evaluar economía de continuidad con Antonio
- **Objetivo:** escenarios económicos de continuidad (mantenimiento, ampliación A2) con Antonio.
- **Cadena:** 1) `[L E]` `MaintenanceEconomics`, `MinimalEconomics`, `ExpandedEconomics`, `LiquidityScenario` y `AcquisitionOptions` (condicionales); `[D A]` compara escenarios con supuestos explícitos y moneda; la aritmética es de Antonio; separa precio autorizado de hipotético; 2) `[C A] llm_generate` `continuity-economics@v1` → `ContinuityEconomics{scenarios[{scenarioRef, kind:"mantenimiento"|"ampliacion"|"sin_continuidad", cost?, currency?, priceAssumed?, contribution?, assumptions[], evidenceRefs[], risks[], unknowns[]}], comparisonBasis, limits[]}`; 3) `[P E] save_artifact` escenarios etiquetados no realizados.
- **SOPs nativos:** `resumen-negocio` (E) formato; `revisar-pipeline` (E/A) patrón.
- **Capacidades:** `files.ts` (E), `sales.quote.calculate` (A) solo referencia; sin gasto.
- **GAP:** `ContinuityEconomics`; precio sin aprobar; coste de soporte no medido; continuidad como ingreso garantizado.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Alfonso; Documentos con supuestos; decisión humana explícita.

## A-10-7 · Verificar permiso para recomendación o caso
- **Objetivo:** derechos documentados verificando permiso para recomendación o caso identificable con Juan.
- **Cadena:** 1) `[L E]` `ReferencePermissionRequest`, `ConsentRecord`, `UsageRights`, `PublicationRights` y respuestas del cliente (condicionales); `[D A]` comprueba consentimiento vigente por cliente, tipo (nombre, logo, testimonio, caso), canal y versión; negativa o revocación ⇒ `denied`; permiso verbal ⇒ `pending`; 2) `[C A] llm_generate` `case-permission@v1` → `CasePermission{assetRef, caseRef?, clientRef, scope[], channels[], consentRefs[], restrictions[], expiry?, status:"autorizado"|"pendiente"|"denegado", reviewRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a Juan y Carla; sin publicar ni usar referencias no autorizadas.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporte; `primer-contacto` no.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin autoridad jurídica propia.
- **GAP:** `CasePermission`; permiso genérico; logo de cliente; revocación; versión del caso no aprobada.
- **Handoffs/UX/bitácora:** a Juan, Carla y Alfonso; Documentos por activo; LAIA registra permiso solo con fuente.

## A-10-8 · Mantener captación externa
- **Objetivo:** activos nuevos para captación externa (M, N y nuevos segmentos) sin descuidar clientes actuales.
- **Cadena:** 1) `[L E]` `CampaignState`, `CampaignFamily`, `SegmentRefresh`, `DiscoveryMessage` y `ContinuityRisk` (condicionales); `[D A]` reutiliza solo activos aprobados y derechos vigentes; verifica ventana y capacidad; 2) `[C A] llm_generate` `new-business-assets@v1` → `NewBusinessAssets{items[{assetRef, version, familyRef, segmentRefs[], claimRefs[], rightsRefs[], approvalRef?, publishReceiptRef?, state:"borrador"|"aprobado"|"publicado"|"bloqueado", limits[]}], gaps[]}`; 3) `[K A] branding.compile-design-tokens`, `vm.social-post-prepare`, `vm.gmb-post-prepare`, `webstudio.artifact.inspect` sobre artefacto aprobado; 4) `[P E] save_artifact` activos nuevos; sin publicar sin aprobación y recibo.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `verificar-base-contacto` (E/A) aporte.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `redes-package.ts` (E).
- **GAP:** `NewBusinessAssets`; activo sin aprobar; captación desplaza clientes; evaluación D10 y corte LAIA; propuesta D11 sin iniciar.
- **Handoffs/UX/bitácora:** a Carla, Marcos, LAIA y Alfonso; Documentos con estado y recibo; bitácora reproducible.

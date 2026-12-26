# Alfonso — descomposición técnica granular de perspectivas D09

Ventana D09 (08:00–16:50), ocho perspectivas de dirección `D09-V01…V08`; no son sprints propios. Fuente [dirección D09](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-09.md) (producción y ventas en paralelo; escenario ficticio) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso prepara opciones para el fundador; no autoriza ni registra capacidades. `NOT_RUN` runtime, aprobaciones y proveedores. A–O son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio.

## D09-V01 · 08:00–08:50 · Apertura: producción y ventas en paralelo
- **Perspectiva:** con H pagando anticipo y G aceptando y pagando saldo en el escenario, fijar foco semanal: landing autorizada de H, demo privada para K, cierre de I, negociación de K y L, apertura de N y O, contenido sobre problemas reales sin revelar información privada.
- **Cadena:** 1) `[L E]` `save_artifact`, `AdvanceCondition`, `AcceptanceStatus`, `CollectionState` y `EngagementEligibility` (condicionales); `[D A]` separa pago previsto/acreditado, aceptación, demo, propuesta y aprobación de contenido; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` cabecera de dirección; `[A none]` ninguna aprobación simulada.
- **Piezas:** Kernel/aprobaciones nativas (E) para registrar decisión real; `verificar-base-contacto` (E/A) no aplica a accesos.
- **GAP:** `DirectionBrief`; anticipo no acreditado; saldo sin recibo; escenario tomado como hecho.
- **Handoffs/UX/bitácora:** a fundador, Pedro y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D09-V02 · 09:00–09:50 · Texto de H, demo privada para K y contenido sobre problemas reales
- **Perspectiva:** qué texto de H puede verse en público sin filtrar datos del cliente; qué demuestra la demo privada de K; el contenido de problemas reales debe ser legítimo y anónimo.
- **Cadena:** 1) `[L E]` `ConsentRecord`, `UsageRights`, `LandingTest`, `SectorDemo`, `DemoAccuracy`, `ProblemContent` y `EvidenceRegister` (condicionales); `[D A]` exige permiso de publicación por activo, datos ficticios en demo y ausencia de datos privados en contenido; sin prueba ⇒ no se publica; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` revisión con huecos; demo y contenido aprobado no equivalen a publicado.
- **Piezas:** `plan-implementacion-piloto` (E/A) criterios; Kernel/aprobaciones (E) para aprobación de texto/alcance.
- **GAP:** `OfferReview`, `ScopeLimit`; dato privado en ejemplo; claim sin prueba; publicación sin aprobación.
- **Handoffs/UX/bitácora:** a Pedro, Ana y Carla; revisión trazable sin declarar publicado.

## D09-V03 · 10:00–10:50 · Capacidad para H, I, K, L, N y O sin abandonar reparaciones
- **Perspectiva:** qué cabe produciendo y vendiendo en paralelo; no dejar reparaciones sencillas ni entregas activas (G, H, I) por ventas complejas.
- **Cadena:** 1) `[L E]` `TechnicalOptions`, `ProductionCapacity`, `ContinuityStatus`, `DemandPriorities` y `CapacityConstraints` (condicionales); `[D A]` cruza compromisos, capacidad medida y ventas complejas; separa comprobado de propuesto; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot y aprobación; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; capacidad no medida; cuello de botella sin evidencia; complejidad subestimada.
- **Handoffs/UX/bitácora:** petición a Pedro, Antonio y LAIA; a fundador; opciones explícitas sin decisión atribuida.

## D09-V04 · 11:00–11:50 · Aprobación de texto y alcance de H; condiciones de K y L
- **Perspectiva:** Alfonso aprueba el texto y alcance de H con el cliente; Pedro presenta una primera versión privada; K acepta una intervención de reservas y recibe condiciones; L (consultas perdidas) pide prueba de alertas; Marcos abre N y O.
- **Cadena:** 1) `[L E]` `ScopeLimit`, `ReviewOptions`, `OfferDraft`/`ModularOffer`, `CommercialTerms`, `BookingTemplate` y `ConsentRecord` (condicionales); `[D A]` cruza oferta con alcance y evidencia; lo dudoso ⇒ `pending`; aceptación K no es anticipo; prueba L no es venta cerrada; 2) `[C A] llm_generate` `offer-boundary-review@v1` → `OfferBoundaryReview{offerRef, engagementRef, inScope:boolean|"unknown", rationaleRefs[], costRefs[], evidenceRefs[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` revisión y matriz oferta–evidencia; Alfonso prepara opciones; el fundador decide.
- **Piezas:** `verificar-base-contacto` (E/A) propuesta; `primer-contacto` (E) no se ejecuta; `plan-implementacion-piloto` (E) alcance.
- **GAP:** `OfferBoundaryReview`; aprobación de texto sin registro; prueba L tomada como compromiso; condiciones K sin versión.
- **Handoffs/UX/bitácora:** a Marcos, Pedro, Juan y Antonio; revisión trazable sin autorización simulada.

## D09-V05 · 12:00–12:50 · Límites de H, demo integral, prueba de alertas L y permisos de I
- **Perspectiva:** H con texto y alcance aprobados; demo integral privada con datos sintéticos; prueba de alertas de L acotada; I con condiciones confirmadas y acceso pendiente; separar aceptación, publicación y cobro.
- **Cadena:** 1) `[L E]` `ScopeLimit`, `IntegralDemo`, `LandingTest`, `InterventionPermission`, `AccessBlockers` y `AcceptancePlan` (condicionales); `[D A]` verifica alcance, datos sintéticos, permisos por sistema y separación de estados; I sin acceso no ejecuta intervención; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit` enriquecido con `prerequisitesRefs[]`, `stopCriteria[]`, `decisionRef?`; 3) `[P E] save_artifact` límites visibles en expediente y propuesta; Chat explica por qué.
- **Piezas:** `plan-implementacion-piloto` (E/A) accesos delegados; `clientes.case.open` (E) solo con aprobación y recibo; `vm.audit-web` (E) solo lectura.
- **GAP:** `ScopeLimit`; demo con dato real; acceso de I sin delegación mínima; cobro sin recibo.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Juan; ningún efecto ejecutado; decisión humana enlazada si existe.

## D09-V06 · 13:00–13:50 · Condiciones de I, anticipo I, saldo G y economía por opción
- **Perspectiva:** I confirma condiciones y acceso pendiente; Antonio prepara solicitud de anticipo I; G saldo y H anticipo en el escenario; comparar margen y sensibilidad de la opción mínima y la ampliada, sin prometer retorno.
- **Cadena:** 1) `[L E]` `CollectionFollowup`, `CommercialTerms`, `MinimalEconomics`, `ExpandedEconomics`, `MarginSensitivity`, `ValueClaims` y `AdvanceCondition` (condicionales); `[D A]` valida estados y moneda sin aritmética LLM; la aritmética es de Antonio; precio hipotético marcado; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 3) `[P E] save_artifact` condiciones y estado con fuente.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot; `vm.factura` (E) borrador sandbox; `recordar-pago-vencido` (E/A) solo borrador elegible.
- **GAP:** `CommercialTerms`; acceso pendiente de I confundido con impago; retorno prometido; margen sobre precio no aprobado.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Pedro; a fundador para aprobación; `approvalRef` vacío hasta registro en kernel.

## D09-V07 · 15:00–15:50 · Revisión de landing H, criterios de entrega y adaptación a nuevos segmentos
- **Perspectiva:** H revisa su landing; I confirma condiciones y acceso pendiente; Juan prepara criterios de entrega de H y expedientes I/K; Ana y Carla adaptan piezas a nuevos segmentos; Marcos sigue conversaciones con J y M.
- **Cadena:** 1) `[L E]` `DeliveryProofs`, `AcceptanceStatus`, `DeliveryPackage`, `UsageGuide`, `SectorVariant`, `LanguageVariant` y `OfferBoundaryReview` (condicionales); `[D A]` enlaza afirmación con hecho; revisión de H ≠ aceptación; adaptación de pieza ≠ publicada; J sigue exploratorio; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` brief para el fundador con opciones y desconocidos.
- **Piezas:** `revisar-pipeline` (E/A) solo narra cifras calculadas; `redes-package.ts` (E) manifiesto; `HighImpactBrief` comparte esquema con LAIA.
- **GAP:** `HighImpactBrief`; revisión tomada como aceptación; crítica de entrega sin criterios; acuerdo con J supuesto.
- **Handoffs/UX/bitácora:** a fundador, Marcos, Pedro y Juan; brief honesto con decisiones pendientes; sin simular respuestas ni aceptación.

## D09-V08 · 16:00–16:50 · Cierre: producción y ventas en paralelo sin abandonar seguimiento
- **Perspectiva:** consolidar hechos verificables; el escenario cierra con G en revisión/aceptación pagada, H con landing en revisión, I con condiciones y acceso pendiente, K aceptado, L con prueba de alertas, N y O abiertos, J y M en conversación, y seguimiento de A–E mantenido.
- **Cadena:** 1) `[L E]` `save_artifact`, `AcceptanceStatus`, `CollectionState`, `AdvanceCondition`, `DeliveryPackage` y recibos del día; `[D A]` agregador determinista por referencia y revisión, sin doble conteo; separa aceptado, cobrado, facturado, previsto, propuesto y exploratorio; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` resumen; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` verifica que objetivos y escenarios A–O no aparecen como resultados.
- **Piezas:** `revisar-pipeline` (E/A) narrativa de cifras calculadas; Kernel/aprobaciones (E) para decisiones reales; `plan-implementacion-piloto` (E) plan no es entrega.
- **GAP:** `DailyDirectionSummary`, `LogCut`; cobro sin movimiento acreditado; landing aprobada sin recibo de publicación; hecho sin fuente; corte vacío; evaluación D09 y revisión humana antes de D10.
- **Handoffs/UX/bitácora:** a fundador y LAIA; resumen reproducible; estado de cierre listo para revisión humana.

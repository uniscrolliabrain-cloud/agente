# Alfonso — descomposición técnica granular de perspectivas D08

Ventana D08 (08:00–16:50), ocho perspectivas de dirección `D08-V01…V08`; no son sprints propios. Fuente [dirección D08](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-08.md) (segunda ola, más capacidad; escenario ficticio) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso prepara opciones para el fundador; no autoriza ni registra capacidades. `NOT_RUN` runtime, aprobaciones y proveedores. A–M son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio.

## D08-V01 · 08:00–08:50 · Apertura: segunda ola en marcha sin abandonar lo anterior
- **Perspectiva:** con G abonando anticipo, Pedro iniciando G y presentando F para aceptación, fijar foco: cerrar H (landing delimitada), negociar I (seguimiento de presupuestos), diagnosticar K y L, atender demo de M y lanzar solo materiales aprobados de ofertas eficaces.
- **Cadena:** 1) `[L E]` `save_artifact`, `AdvanceCondition`, `EngagementEligibility`, `AcceptanceStatus` y `ReviewOptions` (condicionales); `[D A]` separa pago previsto/acreditado, aceptación, demo, propuesta y aprobación de publicación; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` cabecera de dirección; `[A none]` ninguna aprobación simulada.
- **Piezas:** Kernel/aprobaciones nativas (E) para registrar decisión real; `verificar-base-contacto` (E/A) no aplica a accesos.
- **GAP:** `DirectionBrief`; anticipo no acreditado; aprobación de material confundida con publicado; escenario tomado como hecho.
- **Handoffs/UX/bitácora:** a fundador, Pedro y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D08-V02 · 09:00–09:50 · Criterios de entrega de F, landing H delimitada y diagnósticos K/L
- **Perspectiva:** qué evidencia permite aceptar F y cerrar H como landing delimitada (un solo objetivo, alcance acotado); qué demuestra el diagnóstico de K y L y la demo de M; separar demo, entrega y aceptación.
- **Cadena:** 1) `[L E]` `DeliveryPackage`, `TestReceipt`, `AdaptationTests`, `LandingTest`, `SegmentAudit` y `SectorDemo` (condicionales); `[D A]` exige recibo, baseline, pruebas de recepción y alcance explícito; diagnóstico no es hecho extrapolado; demo no es producto; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` revisión con huecos; demo y diagnóstico no son aceptación.
- **Piezas:** `plan-implementacion-piloto` (E/A) criterios y reversión; Kernel/aprobaciones (E) para decisiones de alcance.
- **GAP:** `OfferReview`, `ScopeLimit`; "delimitada" sin definición; prueba parcial; alcance ilimitado.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Juan; revisión trazable sin declarar tarea terminada.

## D08-V03 · 10:00–10:50 · Capacidad para la segunda ola y protección de entregas
- **Perspectiva:** qué cabe en H, I, K, L, M y seguimiento A–E sin sobreventa ni abandono de clientes anteriores; qué capacidad falta y qué alternativa es reversible.
- **Cadena:** 1) `[L E]` `ProductionCapacity`, `DemonstratedCapacity`, `CapacityConstraints`, `CurrentState` y `ContinuityRisk` (condicionales); `[D A]` cruza compromisos, capacidad medida y exploraciones; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot y aprobación; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; capacidad no medida; cuello de botella sin evidencia; tiempo de seguimiento no reservado.
- **Handoffs/UX/bitácora:** petición a Pedro, Antonio y LAIA; a fundador; opciones explícitas sin decisión atribuida.

## D08-V04 · 11:00–11:50 · Propuesta H, capacidad de entrega y seguimiento de presupuestos I
- **Perspectiva:** Alfonso revisa la propuesta H y la capacidad de entrega; F acepta y paga saldo; H acepta y recibe solicitud de anticipo; Marcos conversa con J sin asumir acuerdo; I recibe propuesta y M espera demo.
- **Cadena:** 1) `[L E]` `OfferDraft`, `EngagementEligibility`, `CommercialTerms`, `PartnershipReview` y `CapacityConstraints` (condicionales); `[D A]` cruza propuesta H con capacidad real y condiciones; lo dudoso ⇒ `pending`; aceptación de H no es anticipo acreditado; J sigue exploratorio; 2) `[C A] llm_generate` `proposal-review@v1` → `ProposalReview{proposalRef, engagementRef, termsRefs[], capacityRefs[], conditions[], openQuestions[], evidenceRefs[], reversibleSteps[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` revisión y matriz oferta–evidencia; Alfonso prepara opciones; el fundador decide.
- **Piezas:** `verificar-base-contacto` (E/A) propuesta; `primer-contacto` (E) no se ejecuta; `plan-implementacion-piloto` (E) alcance.
- **GAP:** `ProposalReview`; H vendido sin capacidad; comisión de J no pactada; anticipo H solicitado tomado como cobrado.
- **Handoffs/UX/bitácora:** a Marcos, Pedro, Antonio y Juan; revisión etiquetada sin acuerdo ni autorización simulada.

## D08-V05 · 12:00–12:50 · Límites de landing H, demo M y seguimiento de presupuestos I
- **Perspectiva:** landing H con un solo objetivo y sin prometer producto; demo de M con datos sintéticos; I como seguimiento de presupuestos con autorización; separar aceptación, publicación y cobro.
- **Cadena:** 1) `[L E]` `ScopeLimit`, `LandingTest`, `SectorDemo`, `InterventionPermission`, `DeliveryPackage` y `AcceptancePlan` (condicionales); `[D A]` comprueba alcance, datos sintéticos, permisos y separación de estados; publicación sin aprobación ⇒ bloqueada; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit` enriquecido con `prerequisitesRefs[]`, `stopCriteria[]`, `decisionRef?`; 3) `[P E] save_artifact` límites visibles en expediente y propuesta; Chat explica por qué.
- **Piezas:** `plan-implementacion-piloto` (E/A) criterios; `clientes.case.open` (E) solo con aprobación y recibo; `vm.audit-web` (E) solo lectura.
- **GAP:** `ScopeLimit`; landing ilimitada; demo con dato real; seguimiento sin base de contacto; cobro sin recibo.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y Juan; ningún efecto ejecutado; decisión humana enlazada si existe.

## D08-V06 · 13:00–13:50 · Condiciones H, conciliación G y coste de F
- **Perspectiva:** G conciliado; condiciones H preparadas; F aceptado y saldo pagado en el escenario; anticipo H solicitado; comparar gasto incremental y opción orgánica con límites de liquidez.
- **Cadena:** 1) `[L E]` `CollectionState`, `AccreditedLiquidity`, `ProjectedLiquidity`, `IncrementalSpend`, `AcquisitionOptions` y `CommercialTerms` (condicionales); `[D A]` valida estados y moneda sin aritmética LLM; la aritmética es de Antonio; separa aprobado, propuesto y condicionado; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 3) `[P E] save_artifact` condiciones y estado con fuente.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot; `vm.factura` (E) borrador sandbox; `recordar-pago-vencido` (E/A) solo borrador elegible.
- **GAP:** `CommercialTerms`; pago no acreditado; liquidez insuficiente; gasto orgánico sin coste de tiempo; aprobación no registrada.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Pedro; a fundador para aprobación; `approvalRef` vacío hasta registro en kernel.

## D08-V07 · 15:00–15:50 · Revisión de G, propuesta I, reservas K y contacto móvil de G
- **Perspectiva:** G revisa su resultado; I recibe propuesta y K solicita presupuesto de reservas; Pedro verifica contacto móvil de G; Juan conserva evidencia y guías; Ana y Carla responden a interacciones y generan nuevos materiales.
- **Cadena:** 1) `[L E]` `DeliveryProofs`, `AcceptanceStatus`, `DeliveryPackage`, `UsageGuide`, `OfferDraft`, `CampaignState` y `InboundItem` (condicionales); `[D A]` enlaza afirmación con hecho; revisión de G ≠ aceptación; presupuesto solicitado ≠ cobro; materiales nuevos no están publicados; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` brief para el fundador con opciones y desconocidos.
- **Piezas:** `revisar-pipeline` (E/A) solo narra cifras calculadas; `redes-package.ts` (E) manifiesto; `HighImpactBrief` comparte esquema con LAIA.
- **GAP:** `HighImpactBrief`; prueba o verificación tomada como aceptación; presupuesto K sin versión; publicación sin recibo.
- **Handoffs/UX/bitácora:** a fundador, Marcos, Pedro y Juan; brief honesto con decisiones pendientes; sin simular respuestas ni aceptación.

## D08-V08 · 16:00–16:50 · Cierre: segunda ola en marcha y seguimiento A–E intacto
- **Perspectiva:** consolidar hechos verificables; el escenario cierra con F activo, G en revisión, H aceptado, I con propuesta, K y L diagnosticados, M en demo, J abierto y seguimiento de A–E mantenido, no con toda la cartera cerrada.
- **Cadena:** 1) `[L E]` `save_artifact`, `AcceptanceStatus`, `CollectionState`, `AdvanceCondition`, `DeliveryPackage` y recibos del día; `[D A]` agregador determinista por referencia y revisión, sin doble conteo; separa aceptado, cobrado, facturado, previsto, propuesto y exploratorio; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` resumen; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` verifica que objetivos y escenarios A–M no aparecen como resultados.
- **Piezas:** `revisar-pipeline` (E/A) narrativa de cifras calculadas; Kernel/aprobaciones (E) para decisiones reales; `plan-implementacion-piloto` (E) plan no es entrega.
- **GAP:** `DailyDirectionSummary`, `LogCut`; cobro sin movimiento acreditado; aceptación sin evidencia; hecho sin fuente; corte vacío; evaluación D08 y revisión humana antes de D09.
- **Handoffs/UX/bitácora:** a fundador y LAIA; resumen reproducible; estado de cierre listo para revisión humana.

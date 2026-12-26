# Alfonso — descomposición técnica granular de perspectivas D03

Ventana D03 (08:00–16:50), ocho perspectivas de dirección `D03-V01…V08`; no son sprints propios. Fuente [dirección D03](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-03.md) (primer dinero en caja; escenario ficticio) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso prepara opciones para el fundador; no autoriza ni registra capacidades. `NOT_RUN` runtime, aprobaciones y proveedores. A–G son hipótesis narrativas, no clientes reales.

## D03-V01 · 08:00–08:50 · Apertura: anticipos de A y B, inicio y accesos
- **Perspectiva:** con anticipos de A y B en el escenario, fijar prioridades, inicio y accesos autorizados sin confundir abono con permiso técnico.
- **Cadena:** 1) `[L E]` `save_artifact` y `AdvanceCondition`/`EngagementEligibility` (condicionales); `[D A]` separa anticipo acreditado, aceptación, autorización y acceso; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` cabecera de dirección; `[A none]` ninguna aprobación simulada.
- **Piezas:** Kernel/aprobaciones nativas (E) para registrar decisión real; `verificar-base-contacto` (E/A) no aplica a accesos técnicos.
- **GAP:** `DirectionBrief`; anticipo no acreditado; acceso delegado sin evidencia; escenario tomado como hecho.
- **Handoffs/UX/bitácora:** a fundador, Pedro y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D03-V02 · 09:00–09:50 · Criterios de inicio y de prueba de citas de A
- **Perspectiva:** qué evidencia demuestra que la intervención de citas de A puede iniciar y probarse; sin confundir plan con resultado.
- **Cadena:** 1) `[L E]` `ImplementationPlan`, `BaselineSnapshot`, `DemoEvidence` y `AcceptancePlan` (condicionales); `[D A]` exige baseline con digest, plan aprobado, accesos delegados y criterios observables; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` revisión con huecos; sin baseline o acceso queda `pending`.
- **Piezas:** `plan-implementacion-piloto` (E/A) plan y reversión; Kernel/aprobaciones (E) para autorización de inicio.
- **GAP:** `OfferReview`, `ScopeLimit`; baseline ausente; acceso sin delegación; autorización amplia sin revisión.
- **Handoffs/UX/bitácora:** a Pedro y Juan; revisión trazable sin iniciar por relato.

## D03-V03 · 10:00–10:50 · Capacidad para A, B, C y D
- **Perspectiva:** si producción de A y preparación de B caben junto a negociaciones C/D y demanda de Ana/Carla; sin comprometer recursos no confirmados.
- **Cadena:** 1) `[L E]` `ProductionMap`, `EffortEstimate`, `CashForecast` y `ResourceConflict` (condicionales); `[D A]` relaciona capacidad, compromisos y costes sin recalcular; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo referencia; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; coste desconocido ⇒ `unknowns`; cuello de botella sin medición; sin gasto comprometido.
- **Handoffs/UX/bitácora:** petición a Antonio/Pedro/LAIA; a fundador; opciones explícitas sin decisión atribuida.

## D03-V04 · 11:00–11:50 · Alcance de C, dudas de D y límites de E/F
- **Perspectiva:** C acepta reparación y pide datos de pago; D plantea duda de disponibilidad; E y F tienen días festivos limitados. Revisar qué se puede prometer y qué no.
- **Cadena:** 1) `[L E]` `CommercialSignal`, `OfferDraft` actualizado, `ObjectionResponse` y `ChannelDecision` (condicionales); `[D A]` cruza oferta, canal, permiso y evidencia; dudoso ⇒ `pending` y verificación a Juan; 2) `[C A] llm_generate` `channel-decision@v1` → `ChannelDecision{channelRef, offerRef, audienceRef, policyRefs[], evidenceRefs[], risks[], decisionNeeded, decisionRef?}`; 3) `[P E] save_artifact` matriz oferta–canal–evidencia–decisión; datos de pago no se inventan.
- **Piezas:** `verificar-base-contacto` (E/A) propuesta no autoridad; `primer-contacto` (E) no se ejecuta; `vm.factura` (E) solo borrador.
- **GAP:** `ChannelDecision`; festivos/limitaciones no verificados; disponibilidad sin fuente; claim no sostenido.
- **Handoffs/UX/bitácora:** a Juan, Carla, Marcos y Antonio; revisión trazable sin contacto ni autorización simulada.

## D03-V05 · 12:00–12:50 · Límites de intervención, accesos y datos de pago
- **Perspectiva:** qué entra y queda fuera de A/B/C; accesos mínimos, datos necesarios y separación entre aceptación, acceso y cobro.
- **Cadena:** 1) `[L E]` `ScopeLimit`, `AccessRequirements` y `DocumentChecklist` (condicionales); `[D A]` comprueba permiso, baseline, reversión y datos faltantes; secretos solo en store autorizado; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit` enriquecido con `prerequisitesRefs[]`, `stopCriteria[]`, `decisionRef?`; 3) `[P E] save_artifact` límites visibles en expediente y propuesta; Chat explica por qué.
- **Piezas:** `plan-implementacion-piloto` (E/A) accesos delegados; `clientes.case.open` (E) solo con aprobación y recibo.
- **GAP:** `ScopeLimit`; secreto en ficha ⇒ rechazo; acceso ≠ aceptación; exclusión ausente.
- **Handoffs/UX/bitácora:** a Juan, Pedro y Marcos; ningún efecto ejecutado; decisión humana enlazada si existe.

## D03-V06 · 13:00–13:50 · Caja, compromisos y coste real
- **Perspectiva:** revisar la actualización de caja, compromisos y coste; separar cobros confirmados, pendientes y discrepancias.
- **Cadena:** 1) `[L E]` `CashForecast`, `EconomicSnapshot`, `LedgerReconciliation` y `CommercialTerms` (condicionales); `[D A]` valida estados y moneda sin aritmética LLM; la aritmética es de Antonio; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 3) `[P E] save_artifact` condiciones y estado con fuente.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot; `vm.factura` (E) borrador sandbox; `recordar-pago-vencido` (E/A) solo borrador elegible.
- **GAP:** `CommercialTerms`; pago no acreditado; discrepancia; ni cobro ni aprobación simulada.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Pedro; a fundador para aprobación; `approvalRef` vacío hasta registro en kernel.

## D03-V07 · 15:00–15:50 · Cierre de C, apertura de G y demos reutilizables
- **Perspectiva:** Marcos prepara cierre de C y abre G (contacto móvil mejorable); Ana y Carla aprovechan demos no identificables; revisar expectativas dentro de alcance.
- **Cadena:** 1) `[L E]` `ObjectionResponse`, `ResourceMatch`, `CommercialSignal` y `DemoEvidence` (condicionales); `[D A]` enlaza afirmación con hecho; demo no identificable debe retirar datos del cliente; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` brief para el fundador con opciones y desconocidos.
- **Piezas:** `revisar-pipeline` (E/A) solo narra cifras calculadas; `redes-package.ts` (E) manifiesto de materiales; `HighImpactBrief` comparte esquema con LAIA.
- **GAP:** `HighImpactBrief`; promesa fuera de alcance; dato identificable en demo; coste ausente; decisión ya revocada.
- **Handoffs/UX/bitácora:** a fundador, Ana, Carla y LAIA; brief honesto con decisiones pendientes; sin simular conversaciones ni aceptación.

## D03-V08 · 16:00–16:50 · Cierre: anticipos cobrados, producción activa y nuevas propuestas
- **Perspectiva:** consolidar hechos verificables; el escenario cierra con anticipos cobrados de A y B, producción activa y nuevas propuestas, no con trabajos entregados.
- **Cadena:** 1) `[L E]` `save_artifact`, `AdvanceCondition`, `AcceptanceRecord` y recibos del día; `[D A]` agregador determinista por referencia y revisión, sin doble conteo; separa cobrado, facturado, previsto y propuesta; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` resumen; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` verifica que objetivos y escenarios A–G no aparecen como resultados.
- **Piezas:** `revisar-pipeline` (E/A) narrativa de cifras calculadas; Kernel/aprobaciones (E) para decisiones reales; `plan-implementacion-piloto` (E) plan no es entrega.
- **GAP:** `DailyDirectionSummary`, `LogCut`; cobro sin movimiento acreditado; hecho sin fuente; corte vacío; evaluación D03 y revisión humana antes de D04.
- **Handoffs/UX/bitácora:** a fundador y LAIA; resumen reproducible; estado de cierre listo para revisión humana.

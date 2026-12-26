# Alfonso — descomposición técnica granular de perspectivas D02

Ventana D02 (08:00–16:50), ocho perspectivas de dirección `D02-V01…V08`; no son sprints propios. Fuente [dirección D02](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-02.md) (negociaciones simultáneas; escenario ficticio) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso prepara opciones para el fundador; no autoriza ni registra capacidades. `NOT_RUN` runtime, aprobaciones y proveedores. A–F son hipótesis narrativas, no clientes reales.

## D02-V01 · 08:00–08:50 · Apertura: negociaciones simultáneas y límites
- **Perspectiva:** con A, B, C y nuevas señales E/F en juego, fijar prioridades, capacidad y límites del día sin confundir conversación con cierre.
- **Cadena:** 1) `[L E]` `save_artifact` y `NegotiationView`/briefs de profesionales (condicionales); `[D A]` extrae `factRefs`, separa objetivo, escenario y hecho; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; 3) `[P E] save_artifact` cabecera de dirección; `[A none]` ninguna aprobación.
- **Piezas:** Kernel/aprobaciones nativas (E) solo para registrar decisión futura; `revisar-pipeline` (E) no sustituye el brief.
- **GAP:** `DirectionBrief`; prioridad sin evidencia; capacidad no medida; escenario tomado como hecho.
- **Handoffs/UX/bitácora:** a fundador y LAIA; `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D02-V02 · 09:00–09:50 · Criterios de revisión de demos de cita, presupuesto y formulario
- **Perspectiva:** qué evidencia demuestra que A, B y C funcionan; distinguir demo, prueba y entrega.
- **Cadena:** 1) `[L E]` `DemoEvidence`/`DemoSpec` de Pedro, `WebEvidence` y `OfferReview` (condicionales); `[D A]` comprueba recibo por caso, versión y límites; caso sin recibo queda pendiente; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` revisión con huecos; demo no es entrega.
- **Piezas:** `plan-implementacion-piloto` (E) requisitos de entrega; `webstudio.audit.html` (A) solo artefacto aprobado.
- **GAP:** `OfferReview`, `ScopeLimit`; demo sin recibo; alcance ilimitado; requisito ausente.
- **Handoffs/UX/bitácora:** a Pedro (subsanar) y Marcos (promesa); sin viabilidad por relato.

## D02-V03 · 10:00–10:50 · Capacidad, precio y alternativas simultáneas
- **Perspectiva:** si las negociaciones simultáneas caben en capacidad y foco; comparar opciones sin calcular márgenes por cuenta propia.
- **Cadena:** 1) `[L E]` `PriceScenario`/`CostBases` de Antonio, `EffortEstimate` de Pedro y `DecisionDossier` (condicionales); `[D A]` relaciona compromisos, capacidad y sensibilidad sin recalcular; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo referencia de cálculo autorizado; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; coste desconocido ⇒ `unknowns`; alternativa irreversible marcada; sin gasto comprometido.
- **Handoffs/UX/bitácora:** petición a Antonio/Pedro; a fundador; opciones explícitas sin decisión atribuida.

## D02-V04 · 11:00–11:50 · Propuestas A y B, condiciones de cierre y nuevas señales
- **Perspectiva:** revisar propuestas A y B, conformidad con alcance en el escenario, condiciones y anticipo; revisar canales y encaje de C, D, E y F sin inventar respuestas.
- **Cadena:** 1) `[L E]` `OfferDraft`, `CommercialTerms`, `CommercialSignal` y `ChannelDecision` previos (condicionales); `[D A]` cruza oferta, canal, permiso y evidencia; dudoso ⇒ `pending` y verificación a Juan; 2) `[C A] llm_generate` `channel-decision@v1` → `ChannelDecision{channelRef, offerRef, audienceRef, policyRefs[], evidenceRefs[], risks[], decisionNeeded, decisionRef?}` y `OfferReview` actualizado; 3) `[P E] save_artifact` matriz oferta–canal–evidencia–decisión; A–F son hipótesis.
- **Piezas:** `verificar-base-contacto` (E/A) propuesta no autoridad; `primer-contacto` (E) no se ejecuta; `redes-package.ts` (E) preparación sin publicación.
- **GAP:** `ChannelDecision`; conformidad supuesta sin evidencia; canal sin permiso; claim no sostenido.
- **Handoffs/UX/bitácora:** a Juan, Carla y Marcos; revisión trazable sin contacto ni autorización simulada.

## D02-V05 · 12:00–12:50 · Límites de alcance, exclusiones y datos requeridos
- **Perspectiva:** qué entra y queda fuera de A/B/C; qué datos, accesos y condiciones mínimas se necesitan; separar aceptación de acceso.
- **Cadena:** 1) `[L E]` `ScopeRequirements` de Juan, `ScopeLimit` de Pedro y `DocumentationRequirement` (condicionales); `[D A]` comprueba permiso, baseline, reversión y datos faltantes; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit` enriquecido con `prerequisitesRefs[]`, `stopCriteria[]`, `decisionRef?`; 3) `[P E] save_artifact` límites visibles en expediente y propuesta; Chat explica por qué.
- **Piezas:** `plan-implementacion-piloto` (E) accesos delegados y reversión; `clientes.case.open` (E) solo con aprobación y recibo.
- **GAP:** `ScopeLimit`; exclusión ausente; permiso no confirmado; acceso no equivale a aceptación.
- **Handoffs/UX/bitácora:** a Juan, Pedro y Marcos; ningún efecto ejecutado; decisión humana enlazada si existe.

## D02-V06 · 13:00–13:50 · Condiciones económicas, 50/50 y anticipo
- **Perspectiva:** revisar condiciones 50/50 (anticipo y saldo) con evidencia de Antonio; qué falta antes de aceptación.
- **Cadena:** 1) `[L E]` `PaymentTerms`, `AdvanceDocument`, `PreAcceptanceReview` y `TermsCheck` (condicionales); `[D A]` valida porcentajes (suman 100), moneda, hitos e impuestos pendientes; la aritmética es de Antonio; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 3) `[P E] save_artifact` condiciones candidatas con estado y fuente.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot; `vm.factura` (E) borrador sandbox con aprobación; `recordar-pago-vencido` (E) no se ejecuta.
- **GAP:** `CommercialTerms`; caja no confirmada; condición sin contrato; ni cobro ni aprobación simulada.
- **Handoffs/UX/bitácora:** a Antonio, Juan y Marcos; a fundador para aprobación; `approvalRef` vacío hasta registro en kernel.

## D02-V07 · 15:00–15:50 · Objeciones, expectativas y materiales reutilizables
- **Perspectiva:** contrastar objeciones y expectativas de C, D, E y F con evidencia y alcance posible; revisar materiales reutilizables sin acceder a sistemas de clientes.
- **Cadena:** 1) `[L E]` `ObjectionResponse`, `TechnicalResponse`, `ResourceMatch` y `CommercialSignal` (condicionales); `[D A]` enlaza afirmación con hecho; expectativa sin evidencia se marca; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` brief para el fundador con opciones y desconocidos.
- **Piezas:** `revisar-pipeline` (E/A) solo narra cifras calculadas; `redes-package.ts` (E) manifiesto de materiales; `HighImpactBrief` comparte esquema con LAIA.
- **GAP:** `HighImpactBrief`; promesa fuera de alcance; coste ausente; decisión ya revocada; prohibido acceso a sistemas de clientes.
- **Handoffs/UX/bitácora:** a fundador y LAIA; brief honesto con decisiones pendientes; sin simular conversaciones ni aceptación.

## D02-V08 · 16:00–16:50 · Cierre: aceptaciones previstas y conversaciones abiertas
- **Perspectiva:** consolidar hechos verificables del día; el escenario prevé dos aceptaciones y cuatro conversaciones, no dos trabajos terminados.
- **Cadena:** 1) `[L E]` `save_artifact`, `AcceptanceRecord` y recibos del día; `[D A]` agregador determinista por referencia y revisión, sin doble conteo; separa aceptación confirmada de prevista y de conversación; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` resumen; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` verifica que objetivos y escenarios A–F no aparecen como resultados.
- **Piezas:** `revisar-pipeline` (E/A) narrativa de cifras calculadas; Kernel/aprobaciones (E) para decisiones reales; `plan-implementacion-piloto` (E) recordatorio de que plan no es entrega.
- **GAP:** `DailyDirectionSummary`, `LogCut`; aceptación prevista no confirmada; hecho sin fuente; corte vacío; evaluación D02 y revisión humana antes de D03.
- **Handoffs/UX/bitácora:** a fundador y LAIA; resumen reproducible; estado de cierre listo para revisión humana.

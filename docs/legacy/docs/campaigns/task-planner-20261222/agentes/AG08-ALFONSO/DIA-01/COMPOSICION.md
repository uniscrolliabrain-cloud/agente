# Alfonso — descomposición técnica granular de perspectivas D01

Ventana D01 (08:00–16:50), ocho perspectivas de dirección `D01-V01…V08`; no son sprints propios. Fuente [dirección D01](https://github.com/uniscrolliabrain-cloud/agntiapro-tenant/blob/fc55e715d0f11f070132b95a6c4eba41114456f4/OPERACION-14-DIAS/00-DIRECCION-GENERAL/DIA-01.md) y artefactos condicionales de los siete profesionales. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Alfonso no registra capacidades ni autoriza: prepara opciones para el fundador. `NOT_RUN` runtime, aprobaciones y proveedores.

## D01-V01 · 08:00–08:50 · Mercado abierto y prioridades del día
- **Perspectiva:** brief de apertura con necesidades, prioridades propuestas, límites y decisiones que requieren respuesta humana.
- **Cadena:** 1) `[L E]` `save_artifact` de profesionales y dirección (condicionales); `[D A]` extrae `factRefs` y separa objetivo de hecho; 2) `[C A] llm_generate` `direction-brief@v1` → `DirectionBrief{briefRef, windowRef, asOf, priorities[], factRefs[], optionsRefs[], openDecisions[], decisionNeeded, humanDecisionRef?}`; valida refs; 3) `[P E] save_artifact` cabecera de dirección con fuentes y cobertura; `[A none]` ninguna aprobación.
- **Piezas:** Kernel/aprobaciones nativas (E) solo para registrar decisión futura; `revisar-pipeline` (E) no sustituye el brief.
- **GAP:** `DirectionBrief`; prioridad sin evidencia; recurso no confirmado; brief parcial.
- **Handoffs/UX/bitácora:** a fundador y LAIA; estado `decisionNeeded` explícito; `humanDecisionRef` vacío hasta aprobación registrada.

## D01-V02 · 09:00–09:50 · Criterios de revisión de demos y alcance
- **Perspectiva:** qué evidencia basta para revisar una demo, qué no se puede prometer y qué alcance decide el fundador.
- **Cadena:** 1) `[L E]` `demoRef`, `DemoEvidence` y `DemoBrief` de Pedro/Marcos (condicionales); `[D A]` comprueba recibo, versión y límites; 2) `[C A] llm_generate` `offer-review@v1` → `OfferReview{offerRef, revision, evidenceRefs[], feasibilityRef?, costRefs[], riskRefs[], conditions[], recommendation, decisionRef?}` y `ScopeLimit{scopeRef, included[], excluded[], assumptions[], prerequisitesRefs[], stopCriteria[], decisionRef?}`; 3) `[P E] save_artifact` ficha de revisión con huecos; demo sin recibo queda pendiente.
- **Piezas:** `plan-implementacion-piloto` (E) como requisitos de entrega; `sales.quote.calculate` (A) sin snapshot, bloqueado.
- **GAP:** `OfferReview`, `ScopeLimit`; alcance ilimitado o requisito ausente se rechaza; dos versiones no se mezclan.
- **Handoffs/UX/bitácora:** a Pedro (subsanar evidencia) y Marcos (promesa comercial); sin viabilidad ni autorización por relato.

## D01-V03 · 10:00–10:50 · Capacidad, foco y límites de inversión
- **Perspectiva:** si las líneas de trabajo caben en capacidad y foco; dependencias, cuellos de botella y prioridades.
- **Cadena:** 1) `[L E]` `EffortEstimate` de Pedro y `EconomicSnapshot`/`EconomicConstraint` de Antonio (condicionales); `[D A]` compara capacidad y compromisos sin calcular margen; 2) `[C A] llm_generate` `decision-option@v1` → `DecisionOption{optionRef, summary, consequences[], costRefs[], riskRefs[], evidenceRefs[], reversible, unknowns[]}`; 3) `[P E] save_artifact` alternativas comparables con fuente y decisión requerida.
- **Piezas:** `sales.quote.calculate` (A) solo referencia; `economic-constraint` es de LAIA (condicional).
- **GAP:** `DecisionOption`; capacidad no medida o coste desconocido → `unknowns`; alternativa irreversible marcada; sin gasto comprometido.
- **Handoffs/UX/bitácora:** petición a Antonio/Pedro; a fundador; opciones explícitas sin decisión atribuida.

## D01-V04 · 11:00–11:50 · Ofertas, canales y confianza con interlocutores
- **Perspectiva:** revisar ofertas y canales y cómo se presentan a interlocutores ficticios A–D; consentimiento y límites.
- **Cadena:** 1) `[L E]` `OfferDraft`/`MessageSpec`/`ChannelBrief`/`CommercialSignal` (condicionales); `[D A]` cruza oferta, canal, permiso y evidencia; `unknown` o dudoso queda `pending` y se pide a Juan; 2) `[C A] llm_generate` `channel-decision@v1` → `ChannelDecision{channelRef, offerRef, audienceRef, policyRefs[], evidenceRefs[], risks[], decisionNeeded, decisionRef?}`; 3) `[P E] save_artifact` matriz oferta–canal–evidencia–decisión.
- **Piezas:** `verificar-base-contacto` (E/A) aporta evaluación candidata, no autoridad jurídica; `primer-contacto` (E) no se ejecuta; `redes-package.ts` (E) preparación sin publicación.
- **GAP:** `ChannelDecision`; canal sin permiso u oposición prevalece; claim no sostenido se rechaza; A–D son hipótesis.
- **Handoffs/UX/bitácora:** a Juan y a Carla; revisión trazable sin contacto ni autorización simulada.

## D01-V05 · 12:00–12:50 · Límites de intervención y excepciones
- **Perspectiva:** qué entra en alcance, qué queda fuera, condiciones mínimas y excepciones que requieren decisión humana.
- **Cadena:** 1) `[L E]` `ScopeLimit` de Pedro/Marcos y `WebEvidence` (condicionales); `[D A]` comprueba permisos, baseline y reversión propuestos; 2) `[C A] llm_generate` `scope-limit@v1` → `ScopeLimit` enriquecido con `prerequisitesRefs[]`, `stopCriteria[]`, `decisionRef?`; 3) `[P E] save_artifact` límites visibles en expediente y propuesta; Chat explica por qué.
- **Piezas:** `plan-implementacion-piloto` (E) referencia de plan; `webstudio.audit.html` (A) solo artefacto aprobado.
- **GAP:** `ScopeLimit`; exclusión ausente; permiso no confirmado; criterio de parada ambiguo; entrega sin aceptación no se confunde con encargo.
- **Handoffs/UX/bitácora:** a Pedro y Marcos; ningún efecto ejecutado; decisión humana enlazada si existe.

## D01-V06 · 13:00–13:50 · Condiciones económicas y anticipo
- **Perspectiva:** revisar condiciones propuestas (50% anticipado y 50% al aceptar entrega en escenario) con evidencia de Antonio.
- **Cadena:** 1) `[L E]` `PaymentTerms` y `EconomicSnapshot`/`PriceScenario` de Antonio (condicionales); `[D A]` valida porcentajes (suman 100), moneda y condiciones; la aritmética es de Antonio, no del LLM; 2) `[C A] llm_generate` `commercial-terms@v1` → `CommercialTerms{termsRef, offerRef, currency, anticipationPct, balancePct, conditions[], approvalRef?}`; 3) `[P E] save_artifact` condiciones candidatas con estado y fuente.
- **Piezas:** `sales.quote.calculate` (A) solo con snapshot; `vm.factura` (E) borrador sandbox con aprobación, no emisión; `recordar-pago-vencido` (E) no se ejecuta.
- **GAP:** `CommercialTerms`; caja no confirmada; condición sin contrato; impuestos pendientes; ni cobro ni aprobación simulada.
- **Handoffs/UX/bitácora:** a Antonio y Marcos; a fundador para aprobación; `approvalRef` vacío hasta registro en kernel.

## D01-V07 · 15:00–15:50 · Expectativas tras conversaciones de diagnóstico
- **Perspectiva:** contrastar expectativas surgidas en conversaciones con evidencia, alcance posible y riesgos.
- **Cadena:** 1) `[L E]` `ContactDraft`/`MeetingProposal`/`OfferReview`/`DemoEvidence` (condicionales); `[D A]` enlaza afirmación con hecho; expectativa sin evidencia se marca; 2) `[C A] llm_generate` `high-impact-brief@v1` → `HighImpactBrief{briefRef, decisionNeeded, factsRefs[], options[{optionRef, consequences, costRefs[], riskRefs[], evidenceRefs[]}], recommendation?, humanDecisionRef?}`; 3) `[P E] save_artifact` brief para el fundador con opciones y desconocidos.
- **Piezas:** `revisar-pipeline` (E/A) solo para narrar cifras calculadas; `resolver` de LAIA `HighImpactBrief` (A) comparte esquema.
- **GAP:** `HighImpactBrief`; promesa fuera de alcance; coste ausente; decisión ya revocada; recomendación no es autorización.
- **Handoffs/UX/bitácora:** a fundador, anticipando `L-01-8`; brief honesto con decisiones pendientes; sin simular conversaciones ni aceptación.

## D01-V08 · 16:00–16:50 · Cierre del día y siguiente decisión
- **Perspectiva:** consolidar hechos verificables de los siete profesionales, bloqueos, decisiones pendientes y opciones para D02.
- **Cadena:** 1) `[L E]` `save_artifact` y recibos del día; `[D A]` agregador determinista por referencia y revisión, sin doble conteo; 2) `[C A] llm_generate` `daily-direction-summary@v1` → `DailyDirectionSummary{dayRef, factsRefs[], progress[], blockers[], pendingDecisions[], optionsNext[], unknowns[], logCutRef?}`; 3) `[P E] save_artifact` resumen; `[P A]` `LogCut` (N/A) con `cursorBefore/After`, `factRefs[]`, `empty`; 4) `[A none]` verifica que objetivos y escenarios A–D no aparecen como resultados.
- **Piezas:** `revisar-pipeline` (E/A) para narrativa de cifras calculadas; Kernel/aprobaciones (E) para registrar decisiones reales; bitácora 10 min con scheduler/runtime existente (N/A), no automatizada.
- **GAP:** `DailyDirectionSummary`, `LogCut`; hecho sin fuente; corte vacío; evaluación D01 y revisión humana antes de D02; sin aprobación ficticia.
- **Handoffs/UX/bitácora:** a fundador y LAIA; resumen reproducible; estado de cierre listo para revisión humana.

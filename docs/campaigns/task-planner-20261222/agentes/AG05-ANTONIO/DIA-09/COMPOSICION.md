# Antonio — descomposición técnica granular D09

Ventana D09 (08:00–16:50), ocho sprints originales. Fuente [DIA-09 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT06-ANTONIO/DIA-09.md), storytelling `agntiapro-tenant@fc55e715.../06-ANTONIO/DIA-09.md` y dirección D09. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, banca, asesoría y proveedores. Importes en decimal exacto o unidades menores y moneda explícita. H, I, K, L son hipótesis narrativas.

## ANT-09-1 · Leer alternativas de alcance
- **Objetivo:** opciones económicas a partir de las alternativas de alcance (mínima y ampliada) de Pedro y Marcos.
- **Cadena:** 1) `[L E] query_business`/`files.ts` sobre `MinimalIntervention`, `ExpandedJourney`, `OptionEconomics`, `TechnicalBrief` y `ModularOffer` (condicionales); `[D A]` relaciona cada opción con alcance, esfuerzo estimado, costes y requisitos; opción sin datos ⇒ incompleta, no se completa con supuestos; 2) `[C A] llm_generate` `scope-options@v1` → `ScopeOptions{clientRef?, options[{optionRef, scopeRef, effortEstimate?, costRefs[], requirements[], evidenceRefs[], unknowns[]}], gaps[]}`; 3) `[P E] save_artifact` opciones; sin cerrar cifras sin datos.
- **SOPs nativos:** `plan-implementacion-piloto` (E) alcance; `revisar-pipeline` (E) patrón.
- **Capacidades:** `files.ts` (E), `sales.quote.calculate` (A) solo referencia; sin cálculo propio de precio.
- **GAP:** `ScopeOptions`; esfuerzo no medido; requisito sin fuente; opción duplicada.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y LAIA; Documentos con versión; LAIA registra opciones, no aprobación.

## ANT-09-2 · Estimar coste y riesgo de intervención mínima
- **Objetivo:** escenario mínimo con coste y riesgo de la intervención mínima.
- **Cadena:** 1) `[L E]` `ScopeOptions`, `MinimalIntervention`, `UnitCost`, `CostBases` y recibos reales (condicionales); `[D A]` calcula coste directo e incremental con aritmética exacta y moneda; riesgo cualitativo con base; lo no medido ⇒ `unknown`; 2) `[C A] llm_generate` `minimal-economics@v1` → `MinimalEconomics{optionRef, directCost?, incrementalCost?, currency?, effortEstimate?, riskFactors[{riskRef, description, basisRefs[], mitigation}], maintenanceNotes?, assumptions[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` escenario mínimo etiquetado no realizado.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `plan-implementacion-piloto` (E) alcance y rollback.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `MinimalEconomics`; esfuerzo no medido; coste de soporte ausente; riesgo sin base.
- **Handoffs/UX/bitácora:** a Pedro, Marcos y LAIA; Documentos con supuestos; coste ≠ precio.

## ANT-09-3 · Estimar coste y riesgo de solución ampliada
- **Objetivo:** escenario ampliado con coste y riesgo de la solución ampliada (módulos y dependencias).
- **Cadena:** 1) `[L E]` `ScopeOptions`, `ExpandedJourney`, `MinimalEconomics`, `UnitCost` y recibos de módulos comparables (condicionales); `[D A]` suma módulos con aritmética exacta y moneda, incluye mantenimiento y dependencias (accesos, licencias), marca lo no comprobado; 2) `[C A] llm_generate` `expanded-economics@v1` → `ExpandedEconomics{optionRef, modules[{moduleRef, cost?, currency?, status}], totalCost?, maintenanceCost?, currency?, riskFactors[{riskRef, description, basisRefs[], mitigation}], assumptions[], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` escenario ampliado etiquetado; sin compromiso ni ampliación de contrato.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `files.ts` (E), `vm.facturacion` (E) auxiliar; sin licencias ni gasto real.
- **GAP:** `ExpandedEconomics`; módulo sin coste; dependencia de acceso; contrato vigente afectado.
- **Handoffs/UX/bitácora:** a Pedro, Marcos, Juan y Alfonso; Documentos con supuestos; decisión humana explícita.

## ANT-09-4 · Calcular margen y sensibilidad por opción
- **Objetivo:** comparativa de margen y sensibilidad por opción (mínima vs ampliada) con cálculo determinista.
- **Cadena:** 1) `[L E]` `MinimalEconomics`, `ExpandedEconomics`, `PriceScenario`, `ServiceContribution` y condiciones comerciales propuestas (condicionales); `[D A]` calcula margen = precio autorizado − coste directo y análisis de sensibilidad por ±variación asumida con aritmética exacta y moneda; precios no aprobados se marcan hipótesis; 2) `[C A] llm_generate` `margin-sensitivity@v1` → `MarginSensitivity{comparisonRef, options[{optionRef, priceAssumed?, cost?, margin?, marginPct?, currency?, basis, sensitivity[{variable, delta, marginResult}]}], assumptions[], limits[], unknowns[]}`; 3) `[P E] save_artifact` comparativa; margen con precio hipotético se etiqueta.
- **SOPs nativos:** `conciliacion-mensual` (E/A) aritmética; `resumen-negocio` (E) formato.
- **Capacidades:** `sales.quote.calculate` (A) solo con snapshot y aprobación; `files.ts` (E), `vm.facturacion` (E) auxiliar.
- **GAP:** `MarginSensitivity`; precio sin aprobar; sensibilidad con supuestos; coste indirecto sin criterio.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Alfonso; Documentos con método; decisión de precio es del fundador/Marcos con aprobación.

## ANT-09-5 · Contrastar valor sin prometer retorno
- **Objetivo:** argumentos verificables contrastando valor de las opciones sin prometer retorno.
- **Cadena:** 1) `[L E]` `ValueHypothesis`, `DecisionMap`, `EvidenceRegister` y `EvaluationResource` (condicionales); `[D A]` valida que cualquier cifra de valor derive de línea base documentada; sin línea base ⇒ cualitativo; prohibido prometer ROI/retorno; 2) `[C A] llm_generate` `value-claims@v1` → `ValueClaims{claims[{claimRef, optionRef, kind:"cualitativo"|"cuantificado", statement, baselineRefs[], evidenceRefs[], quantificationBasis?, limits[], verified:boolean}], removedClaims[{claim, reason}], unknowns[]}`; 3) `[P E] save_artifact` argumentos verificables; sin retorno garantizado.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), RAG (E) descriptivo; sin analítica nueva.
- **GAP:** `ValueClaims`; línea base ausente; claim sin prueba; retorno prometido.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Juan; Documentos con evidencia; LAIA no consolida claim sin verificar.

## ANT-09-6 · Revisar exclusiones y condiciones con Juan
- **Objetivo:** documentación de exclusiones y condiciones revisadas con Juan (H, I, K).
- **Cadena:** 1) `[L E]` `ModularOffer`, `ScopeLimit`, `CommercialTerms`, `AgreementOptions` y `DocumentQueue` (condicionales); `[D A]` comprueba coherencia entre exclusiones, condiciones comerciales y documentos; condición sin fuente o exclusión ausente se marca; 2) `[C A] llm_generate` `terms-exclusions@v1` → `TermsExclusions{items[{itemRef, engagementRef, exclusionRefs[], conditionsRefs[], coherencia:"ok"|"discrepancia", finding, evidenceRefs[], nextStep}], gaps[], unknowns[]}`; 3) `[P E] save_artifact` + handoff a Juan y Marcos; sin aprobar condiciones.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `conciliacion-mensual` (E/A) aritmética si hay importes.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); `vm.factura` (E) borrador sandbox.
- **GAP:** `TermsExclusions`; exclusión sin documentar; condición verbal; revisión jurídica pendiente.
- **Handoffs/UX/bitácora:** a Juan, Marcos y Alfonso; Documentos con estado; LAIA registra discrepancia.

## ANT-09-7 · Mantener cobros y gastos por encargo
- **Objetivo:** seguimiento separando aceptaciones y cobros (H anticipo, G saldo, solicitud anticipo I, K condiciones, A–F seguimiento).
- **Cadena:** 1) `[L E]` `CollectionState`, `LedgerReconciliation`, `AdvanceCondition`, `CostCoverage` y movimientos (condicionales); `[D A]` separa por encargo: aceptado, solicitado, facturado, acreditado y gasto; concilia por id estable; aceptación no es cobro; I con condiciones confirmadas y acceso pendiente no es elegible para anticipo acreditado; 2) `[S E/A] conciliacion-mensual` con aritmética exacta; `[S E/A] recordar-pago-vencido` solo borrador tras deuda verificada; 3) `[C A] llm_generate` `collection-followup@v1` → `CollectionFollowup{asOf, engagements[{engagementRef, obligations[{kind, state, amount?, currency?, dueOn?, evidenceRefs[]}], discrepancy?, unknowns[]}], totals?}`; 4) `[P E] save_artifact` seguimiento.
- **SOPs nativos:** `conciliacion-mensual` (E/A), `recordar-pago-vencido` (E/A).
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E), `vm.factura` (E) borrador sandbox; sin pasarela asumida.
- **GAP:** `CollectionFollowup`; pago no acreditado; acceso pendiente tomado como bloqueo de cobro; movimiento duplicado.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y LAIA; Documentos con estado; hecho registrado solo con recibo.

## ANT-09-8 · Entregar recomendación empresarial a Marcos
- **Objetivo:** alternativas no aprobadas con una recomendación empresarial razonada para Marcos.
- **Cadena:** 1) `[L E]` `ScopeOptions`, `MinimalEconomics`, `ExpandedEconomics`, `MarginSensitivity`, `ValueClaims`, `TermsExclusions` y `CollectionFollowup` del día; `[D A]` agrupa por opción y comprueba supuestos y cobertura; separa real, hipotético y no aprobado; 2) `[C A] llm_generate` `business-recommendation@v1` → `BusinessRecommendation{recommendationRef, clientRef?, options[{optionRef, economicsRefs[], conditions[], risks[], evidenceRefs[], reversible, approvalNeeded}], recommendedOptionRef?, rationaleRefs[], limits[], unknowns[], reviewRef?}`; 3) `[P E] save_artifact` + `[P A]` handoff a Marcos, Alfonso y LAIA; alternativas no aprobadas.
- **SOPs nativos:** `resumen-negocio` (E) formato; `preparar-propuesta-piloto` (E) borrador.
- **Capacidades:** `files.ts` (E); sin efecto financiero.
- **GAP:** `BusinessRecommendation`; opción sin coste; recomendación tomada como aprobación; evaluación D09 y corte LAIA; propuesta D10 sin iniciar.
- **Handoffs/UX/bitácora:** a Marcos, Alfonso y LAIA; Documentos con fuentes y desconocidos; decisión humana explícita.

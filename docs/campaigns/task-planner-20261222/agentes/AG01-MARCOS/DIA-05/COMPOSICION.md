# Marcos — descomposición técnica granular D05

Ventana D05 (08:00–16:50), ocho sprints originales. Fuente [DIA-05 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-05.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-05.md` y dirección D05 (la cartera empieza a crecer). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–I son hipótesis narrativas, no clientes reales.

## M-05-1 · Analizar conversiones
- **Objetivo:** comparar etapas y tiempos con datos reales; embudo medido.
- **Cadena:** 1) `[L E] query_business`/eventos y `save_artifact` de propuestas y `AcceptanceRecord` (condicionales); `[D A]` calcula embudo por etapa confirmada, periodo, denominador y cobertura; si falta denominador ⇒ `unknown`; 2) `[C A] llm_generate` `funnel-measure@v1` → `FunnelMeasure{periodRef, stages[{stage, count, basisRefs[], unknowns[]}], conversionRates?, coverage, evidenceRefs[]}`; 3) `[S E/A] revisar-pipeline` (`query_business→llm_generate→save_artifact`) solo narra cifras calculadas; 4) `[P E] save_artifact` embudo medido.
- **SOPs nativos:** `revisar-pipeline` (E/A), `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de efecto; `files.ts` (E); `sales.quote.calculate` (A) no es venta.
- **GAP:** `FunnelMeasure`; objetivo narrativo tomado como resultado; doble conteo; tasa sin denominador.
- **Handoffs/UX/bitácora:** a Ana, Antonio y LAIA; Analítica con fuente y cobertura; LAIA no confunde hipótesis con venta.

## M-05-2 · Buscar similares
- **Objetivo:** seleccionar empresas con señales análogas sin asumir necesidades; lote segmentado.
- **Cadena:** 1) `[L E] query_business`/cartera y fuentes territoriales autorizadas (condicionales); `[D A]` agrupa por identidad/territorio y rasgos observados (sector, tamaño declarado, presencia web), deduplica por sucursal; 2) `[C A] llm_generate` `similar-batch@v1` → `CandidateBatch{queryRef, retrievedAt, candidateRefs[], duplicateGroups[], unknowns[], acceptedRefs[], blockedRefs[], similarityRationaleRefs[]}`; 3) `[P E] save_artifact` lote segmentado; similitud no es necesidad comprobada; Places (E) solo como fuente con límites query 3–500, limit 1–20, timeout 15 s.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `investigar-leads` no busca.
- **Capacidades:** Google Places (E), territoriales (N), `Clientes` (E) lectura.
- **GAP:** `CandidateBatch`; fuente territorial no instalada; identidad de sucursal; presupuesto de créditos.
- **Handoffs/UX/bitácora:** a Ana (patrones) y Antonio (presupuesto); cartera/candidatos; aceptación de ficha es operación autorizada.

## M-05-3 · Cualificar nuevos lotes
- **Objetivo:** normalizar y contrastar fichas en paralelo; fichas verificadas.
- **Cadena:** 1) `[L E]` `investigar-leads` vía `service.execute` sobre fichas aceptadas (hasta 50 `leadRefs`) → `LEAD_FICHA_V1` (score/fit por rating, reviews, web, teléfono, tokens; `value/verified/source`, `missing`, `nextStep`); 2) `[C A] llm_generate` `opportunity-hypothesis@v1` → `OpportunityHypothesis{leadRef, reviewArtifactRef, needSignals[{sourceRef, observation}], fitRationale, unknowns[], nextAction, priorityBand}`; sin score de ingresos; 3) `[D A]` valida refs y marca discrepancia score/necesidad; lotes como tareas nativas independientes con clave idempotente, checkpoint y resultado parcial; 4) `[P E] save_artifact` fichas verificadas revisables.
- **SOPs nativos:** `investigar-leads` (E, worker único; no llamar Places aquí).
- **Capacidades:** ninguna adicional; Places prohibido para persona/email.
- **GAP:** `OpportunityHypothesis`; fichas aceptadas ausentes ⇒ `waiting_input`; lease/timeout por tarea; resultado parcial.
- **Handoffs/UX/bitácora:** a Pedro (diagnóstico); Task Planner lotes; LAIA no convierte hipótesis en hecho.

## M-05-4 · Diseñar paquetes
- **Objetivo:** consultar reutilización técnica y margen; ofertas candidatas.
- **Cadena:** 1) `[L E] recall_memory` catálogo/patrones, `FeasibilityNote` de Pedro y `PriceScenario`/`CostBases` de Antonio (condicionales); `[D A]` valida servicio, alcance estándar, margen autorizado y reutilización sin datos privados; 2) `[C A] llm_generate` `package-draft@v1` → `PackageOffer{packageRef, serviceRef, scopeTemplate, exclusions[], reuseRefs[], feasibilityRef?, priceSnapshotRef?, quoteResultRef?, unknowns[], decisionNeeded[]}`; 3) `[K A] sales.quote.calculate` 1.0.0 solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; 4) `[P E] save_artifact` ofertas candidatas; sin snapshot ⇒ sin cifra o `blocked`.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `sales.quote.calculate` (A), `branding.compile-design-tokens` (A) no necesario.
- **GAP:** `PackageOffer`; precio/margen solo de Antonio; patrón sin permiso de reutilización; no copiar configuración privada.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y Alfonso; Documentos con versión; Chat explica límites.

## M-05-5 · Personalizar propuestas
- **Objetivo:** adaptar alcance sin copiar datos de otros clientes; propuestas individuales.
- **Cadena:** 1) `[L E]` `PackageOffer`, `OpportunityHypothesis`, `DiscoveryScript` y `DemoEvidence` (condicionales); `[D A]` valida que cada referencia sea del propio lead y que no se copien datos privados de otros clientes; 2) `[S E/A] preparar-propuesta-piloto` (`recall_memory→llm_generate→save_artifact→prepare_email`) adaptado a `OfferDraft` versión `offer@v(n)`; 3) `[D A]` revalida `feasibilityRef` y `priceSnapshotRef`; 4) `[P E] save_artifact` propuesta individual; `[A E]` `prepare_email` no envía.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A), `plan-implementacion-piloto` (E) anexo.
- **Capacidades:** `sales.quote.calculate` (A) con snapshot, `vm.propuesta` (A) borrador sandbox.
- **GAP:** `OfferDraft`; dato de otro cliente en propuesta ⇒ rechazo; revisión caducada; propuesta no es contrato.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y Alfonso; propuesta versionada; LAIA registra versión.

## M-05-6 · Activar demanda compartida
- **Objetivo:** entregar patrones anonimizados a Ana y Carla; brief comercial.
- **Cadena:** 1) `[L E]` `FunnelMeasure`, `OpportunityHypothesis`, `GeneralPattern` y `UsageRights` (condicionales); `[D A]` retira datos identificables del cliente y comprueba permiso de uso; 2) `[C A] llm_generate` `shared-demand-brief@v1` → `SharedDemandBrief{briefRef, audienceRef, problemRefs[], anonymizedSignals[], sourceRefs[], exclusions[], unknowns[], approvalNeeded}`; 3) `[P E] save_artifact` + `[P A]` handoff a Ana y Carla por tareas nativas; sin publicar ni activar campaña.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) claims; `primer-contacto` no.
- **Capacidades:** `marketing_segment_audience` 1.1.0 (A condicional), `vm.social-post-prepare` (E) variantes; RAG (E) descriptivo.
- **GAP:** `SharedDemandBrief`; patrón no autorizado; dato privado; canal sin permiso.
- **Handoffs/UX/bitácora:** a Ana, Carla y Juan; Brief revisable; LAIA relaciona referencias, no copia datos.

## M-05-7 · Gestionar negociaciones
- **Objetivo:** priorizar respuestas y preparar alternativas; siguientes pasos.
- **Cadena:** 1) `[L E] read_mail_thread`/hilos (Gmail/WhatsApp condicionales) y `ObjectionResponse`/`OfferDraft` (condicionales); `[D A]` deduplica por hilo, comprueba baja y actividad reciente; 2) `[C A] llm_generate` `negotiation-triage@v1` → `NegotiationTriage{threadRef, leadRef, state, objectionsRefs[], evidenceRefs[], nextStep, alternativeRef?, unknowns[]}`; 3) `[P E] save_artifact` siguientes pasos; si oposición ⇒ excluir; 4) `[A A]` borradores (`primer-contacto`/`follow-up-3-dias`) y envío separado con recibo único.
- **SOPs nativos:** `follow-up-3-dias` (E/A), `primer-contacto` (E/A), `preparar-propuesta-piloto` (E/A), `verificar-base-contacto` (E/A).
- **Capacidades:** conectores (E condicionales), `vm.whatsapp-reply-prepare` (E borrador).
- **GAP:** `NegotiationTriage`; negativa precedente; respuesta incierta no se repite; sin promesas fuera de alcance.
- **Handoffs/UX/bitácora:** a Pedro/Antonio según alternativa; bandeja con estado; LAIA solo registra recibo.

## M-05-8 · Revisar capacidad
- **Objetivo:** cruzar cartera con disponibilidad productiva; prioridades sin sobreventa.
- **Cadena:** 1) `[L E] query_business`/cartera y `ProductionMap`/`ReleasedCapacity` de LAIA y Calendar (condicionales); `[D A]` compara compromisos activos, esfuerzo estimado y disponibilidad; si falta medición ⇒ `unknown`; 2) `[C A] llm_generate` `capacity-review@v1` → `CapacityReview{asOf, commitments[], availableNotes[], overcommitRisks[], prioritiesProposed[], blockers[], unknowns[]}`; 3) `[P E] save_artifact` prioridades sin sobreventa; no reasigna ni cancela.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `plan-implementacion-piloto` (E) esfuerzo.
- **Capacidades:** tareas/runtime nativos (E), Calendar (E condicional); `sales.quote.calculate` (A) no es capacidad.
- **GAP:** `CapacityReview`; capacidad no medida; compromiso sin fecha; prioridad propuesta no es decisión.
- **Handoffs/UX/bitácora:** a LAIA, Pedro y Alfonso; Task Planner estado real; evaluación D05 y corte LAIA con cursor; propuesta D06 sin iniciar.

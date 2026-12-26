# Marcos — descomposición técnica granular D06

Ventana D06 (08:00–16:50), ocho sprints originales. Fuente [DIA-06 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-06.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-06.md` y dirección D06 (continuidad y nuevas ofertas). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–J son hipótesis narrativas, no clientes reales; J es un interlocutor ficticio.

## M-06-1 · Mapear aliados
- **Objetivo:** buscar profesionales y empresas complementarias; mapa con fuentes.
- **Cadena:** 1) `[L E] query_business`/cartera y lectura web pública autorizada (condicionales); `[D A]` normaliza identidad, territorio, servicio y fuente por candidato; deduplica por dominio/teléfono; 2) `[C A] llm_generate` `ally-map@v1` → `AllyMap{queryRef, retrievedAt, candidates[{allyRef, name, kind, territory, services[], sourceRefs[], unknowns[]}], excluded[], sourceLimits[]}`; 3) `[P E] save_artifact` mapa con fuentes; similitud no es acuerdo ni autorización de contacto; Places (E) con límites query 3–500, limit 1–20, timeout 15 s.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `auditar-web-lead` no busca.
- **Capacidades:** Google Places (E condicional), `files.ts` (E); sin scrapers nuevos.
- **GAP:** `AllyMap`; fuente no conectada; identidad de empresa; presupuesto de créditos.
- **Handoffs/UX/bitácora:** a Ana y Carla (relaciones); cartera/candidatos; aceptación de ficha es operación autorizada.

## M-06-2 · Evaluar complementariedad
- **Objetivo:** hipótesis de colaboración al contrastar servicios y conflictos de interés.
- **Cadena:** 1) `[L E] recall_memory`/RAG y `AllyMap`, `OfferKnowledgeCard` (condicionales); `[D A]` compara servicios, solapes, clientes en común potenciales y conflictos declarados; sin afirmar nada no documentado; 2) `[C A] llm_generate` `complementarity@v1` → `ComplementarityHypothesis{allyRef, overlaps[], gaps[], conflictRisks[{kind, evidenceRefs[]}], fitHypothesis, unknowns[], verificationNeeded[]}`; 3) `[P E] save_artifact` hipótesis de colaboración; el conflicto no declarado es `unknown`.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) referencia; `revisar-pipeline` no.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E); sin firma ni verificación legal automática.
- **GAP:** `ComplementarityHypothesis`; conflicto no declarado; servicio fuera de cartera; dato de tercero.
- **Handoffs/UX/bitácora:** a Alfonso y Juan (requisitos); Documentos con fuentes; LAIA separa hipótesis de acuerdo.

## M-06-3 · Diseñar intercambio de valor
- **Objetivo:** modelos candidatos de intercambio de valor consultando margen y capacidad con Antonio y Pedro.
- **Cadena:** 1) `[L E]` `ServiceContribution`, `UnitCost`, `CapacityObserved`, `ComponentPattern` y `UsageRights` (condicionales); `[D A]` valida margen autorizado, capacidad medida y derechos; 2) `[C A] llm_generate` `value-exchange@v1` → `ValueExchangeModel{modelRef, allyRef, structure, contributions[], economicsRefs[], capacityRefs[], assumptions[], risks[], decisionNeeded, unknowns[]}`; 3) `[K A] sales.quote.calculate` solo con `requestRef`, `revision`, `snapshotDigest` y aprobación; si falta ⇒ `blocked` sin cifra; 4) `[P E] save_artifact` modelos candidatos; sin compromiso ni comisión simulada.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `plan-implementacion-piloto` (E) alcance.
- **Capacidades:** `sales.quote.calculate` (A), `files.ts` (E); tareas/runtime nativos (E).
- **GAP:** `ValueExchangeModel`; margen no confirmado; capacidad no medida; comisión sin contrato.
- **Handoffs/UX/bitácora:** a Antonio, Pedro y Alfonso; Documentos con versión; aprobación humana antes de compromiso.

## M-06-4 · Preparar acercamiento
- **Objetivo:** borradores individuales verificando canal y redactando propuesta.
- **Cadena:** 1) `[L E]` `AllyMap`, `ComplementarityHypothesis`, `ValueExchangeModel` y `ContactEligibility` (condicionales); `[D A]` verifica canal disponible, permiso, oposición y ausencia de promesas; 2) `[S E/A] verificar-base-contacto` (`llm_generate→save_artifact`) como aporte interpretativo sobre base de contacto (no autoridad jurídica) y `primer-contacto` (`recall_memory→llm_generate→save_artifact→prepare_email`) adaptado a interlocutor profesional; 3) `[P E] save_artifact` + `[A E]` `prepare_email` borradores; no envía; envío es paso separado con recibo único; fuera de disponibilidad se prepara para el momento permitido.
- **SOPs nativos:** `verificar-base-contacto` (E/A), `primer-contacto` (E/A), `preparar-propuesta-piloto` (E/A).
- **Capacidades:** `prepare_email` (E), `files.ts` (E); Gmail (E condicional).
- **GAP:** `ContactEligibility`; canal no verificado; base de contacto dudosa; envío no ejecutado aquí.
- **Handoffs/UX/bitácora:** a Juan y Alfonso; bandeja con borrador; LAIA solo registra borrador, no envío.

## M-06-5 · Agendar exploraciones
- **Objetivo:** propuestas de reunión tras consultar agenda.
- **Cadena:** 1) `[L E]` `/api/agenda`/Calendar (E condicional) y `MeetingProposal` previo; `[D A]` comprueba disponibilidad declarada, zona `Atlantic/Canary`, duración y conflictos; no reserva; 2) `[C A] llm_generate` `exploration-slot@v1` → `ExplorationSlots{allyRef, slots[{start, end, timezone, basisRef, conflicts[]}], alternatives[], unknowns[]}`; 3) `[S E/A] agendar-discovery-call` (`prepare_event→save_artifact`) como propuesta; `[P E] save_artifact` propuestas de reunión; `[A E]` `prepare_event` no confirma asistencia.
- **SOPs nativos:** `agendar-discovery-call` (E/A).
- **Capacidades:** Calendar (E condicional), `prepare_event` (E); sin envío automático de invitaciones.
- **GAP:** `ExplorationSlots`; calendario no conectado ⇒ `blocked`; fecha sin verificar; confirmación de asistencia.
- **Handoffs/UX/bitácora:** a LAIA y Alfonso; Agenda con propuesta; recibo solo si hay confirmación real.

## M-06-6 · Evaluar acuerdos
- **Objetivo:** alternativas documentadas con condiciones y compromisos elevados al fundador.
- **Cadena:** 1) `[L E]` `ValueExchangeModel`, `MeetingOutcome`, `UsageRights` y requisitos de Juan (condicionales); `[D A]` separa exploración, condiciones propuestas y compromiso; 2) `[C A] llm_generate` `agreement-options@v1` → `AgreementOptions{allyRef, options[{optionRef, conditions[], economicsRefs[], rightsRefs[], risks[], reversible, decisionNeeded}], evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` + `[P A]` handoff a Alfonso y fundador con `humanDecisionRef?`; nada se firma ni se factura.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) borrador; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E), Kernel/aprobaciones (E) referencia; sin firma electrónica.
- **GAP:** `AgreementOptions`; condición sin fuente; exclusividad; compromiso sin aprobación; `humanDecisionRef` vacío.
- **Handoffs/UX/bitácora:** a Alfonso y Juan; Documentos con estado; LAIA registra propuesta, no acuerdo.

## M-06-7 · Mantener ventas directas
- **Objetivo:** cartera activa atendiendo oportunidades y nuevos lotes (G, H e información de I) sin desplazar el foco directo.
- **Cadena:** 1) `[L E]` `MatureOpportunity`, `OfferDraft` y fichas aceptadas (condicionales); `[D A]` prioriza por actividad reciente, evidencia y capacidad; separa lotes en curso; 2) `[S E] investigar-leads` vía `service.execute` sobre hasta 50 `leadRefs` aceptadas → `LEAD_FICHA_V1`; `[S E/A] revisar-pipeline` (`query_business→llm_generate→save_artifact`) con agregado determinista; 3) `[C A] llm_generate` `portfolio-step@v1` → `PortfolioStep{portfolioRef, opportunities[{opportunityRef, state, nextStep, evidenceRefs[], unknowns[]}], batches[{batchRef, done, partial, waiting}], unknowns[]}`; 4) `[P E] save_artifact` cartera activa; lotes como tareas nativas con idempotencia y checkpoint.
- **SOPs nativos:** `investigar-leads` (E), `revisar-pipeline` (E/A), `follow-up-3-dias` (E/A) borrador.
- **Capacidades:** tareas/runtime nativos (E), `files.ts` (E), Google Places (E) solo vía `investigar-leads` no.
- **GAP:** `PortfolioStep`; lote incompleto; ficha caducada; prospección J sin compromiso.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y LAIA; Task Planner cartera; LAIA conecta sin cuello de botella.

## M-06-8 · Consolidar canales
- **Objetivo:** mapa de atribución con origen y calidad de oportunidades.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de origen declarado, `AllyMap`, `FunnelMeasure` y `Batch` (condicionales); `[D A]` asigna origen solo con evidencia, deduplica oportunidades y separa canal propio, aliado y referido; 2) `[C A] llm_generate` `channel-attribution@v1` → `ChannelAttribution{periodRef, channels[{channelRef, opportunities, qualified?, accepted?, sourceRefs[], attribution:"comprobada"|"parcial"|"insuficiente"}], unknowns[]}`; 3) `[P E] save_artifact` mapa de atribución; sin atribuir ventas sin evidencia.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cálculos; `resumen-negocio` (E) formato.
- **Capacidades:** `files.ts` (E); sin analítica nueva; Antonio valida coste.
- **GAP:** `ChannelAttribution`; origen no declarado; doble atribución; evaluación D06 y revisión humana antes de D07.
- **Handoffs/UX/bitácora:** a Ana, Antonio y LAIA; Documentos con fuentes y cobertura; corte LAIA con cursor.

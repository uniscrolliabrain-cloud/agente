# Carla — descomposición técnica granular D03

Ventana D03 (08:00–16:50), ocho sprints originales. Fuente [DIA-03 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-03.md), storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-03.md` y dirección D03. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, redes y proveedores.

## C-03-1 · Leer oportunidades maduras de Marcos
- **Objetivo:** leer oportunidades maduras de Marcos y detectar necesidades de apoyo.
- **Cadena:** 1) `[L E] query_business`/`save_artifact` de `MatureOpportunity` y `SalesSupportItem` (condicionales); `[D A]` identifica necesidades de canal/confianza sin duplicar; 2) `[C A] llm_generate` `support-needs@v1` → `SupportNeeds{leadRef, offerRef, channelNeeds[], trustSignals[], gaps[], unknowns[]}`; 3) `[P E] save_artifact` necesidades de apoyo; oportunidad madura no es venta.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `primer-contacto` no.
- **Capacidades:** RAG (E); conectores (E condicionales).
- **GAP:** `SupportNeeds`; sin datos personales innecesarios; sin contacto no autorizado.
- **Handoffs/UX/bitácora:** a Ana y Marcos; estado por necesidad; LAIA no inventa interés.

## C-03-2 · Preparar respuestas a dudas de compra
- **Objetivo:** recursos específicos que respondan dudas de compra con evidencia.
- **Cadena:** 1) `[L E]` `QuestionMap`, `ConversationClass` y conocimiento autorizado (Juan/RAG); `[D A]` valida que cada respuesta tiene fuente y no promete; 2) `[C A] llm_generate` `purchase-faq-draft@v1` → `PurchaseAnswer{threadRef, doubt, sourceRefs[], draft, ctaLowCommitment, unknowns[], status:"draft"|"blocked"}`; 3) `[S E/A] vm.whatsapp-reply-prepare` si el canal es WhatsApp (salida `category/draft/note`); 4) `[P E] save_artifact` recurso; duda técnica ⇒ handoff a Pedro; reembolso/política ⇒ no inventar.
- **SOPs nativos:** `verificar-base-contacto` (E/A) si hay duda de permiso; `primer-contacto` no.
- **Capacidades:** RAG (E), `vm.whatsapp-reply-prepare` (E), conectores (E condicionales).
- **GAP:** `PurchaseAnswer`; falta de fuente; promesa de resultado; sin envío.
- **Handoffs/UX/bitácora:** a Ana, Pedro y Juan; estado borrador/bloqueado; LAIA solo registra recibo confirmado.

## C-03-3 · Facilitar conversaciones autorizadas
- **Objetivo:** recibos o borradores de conversaciones autorizadas con canal y permiso vigentes.
- **Cadena:** 1) `[L E]` `ConversationDraft`, hilo y exclusión vigente; `[D A]` comprueba permiso, oposición y límite por destinatario; 2) `[S E/A] vm.whatsapp-reply-prepare` o `primer-contacto` según canal → borrador `ConversationDraft{threadRef, channel, category, draft, policyRefs[], permissionCheckRef, status:"draft"|"blocked"}`; 3) `[A A]` envío es operación separada bajo runtime/conector con recibo único; incertidumbre no se repite; 4) `[P E] save_artifact` recibos o borradores.
- **SOPs nativos:** `primer-contacto` (E/A), `verificar-base-contacto` (E/A), `follow-up-3-dias` (E/A).
- **Capacidades:** conectores WhatsApp/Gmail (E condicionales: scope, identidad, recibo), `vm.whatsapp-reply-prepare` (E).
- **GAP:** `CommunityReceipt`/`ConversationDraft`; reconciliación post-despacho; negativa prevalece.
- **Handoffs/UX/bitácora:** a Marcos/Juan; bandeja con estado y motivo; LAIA no confunde borrador con enviado.

## C-03-4 · Clasificar señales de confianza e incertidumbre
- **Objetivo:** notas con evidencia sobre señales de confianza e incertidumbre en la conversación.
- **Cadena:** 1) `[L E]` hilos/eventos permitidos y `PublicSignal` (condicionales); `[D A]` normaliza fuente y evita perfilado sensible; 2) `[C A] llm_generate` `trust-signal@v1` → `TrustSignal{signalKey, threadRef?, sourceRef, observedAt, kind, evidenceRef, interpretation:"hecho"|"hipotesis", unknowns[]}`; 3) `[P E] save_artifact` notas; señal pública no es consentimiento; no declarar intención de compra.
- **SOPs nativos:** `revisar-pipeline` (E) patrón; `verificar-base-contacto` (E/A) referencia.
- **Capacidades:** RAG (E) descriptivo, `files.ts` (E).
- **GAP:** `TrustSignal`; cita sin enlace; dato privado innecesario; fuente caída.
- **Handoffs/UX/bitácora:** a Ana y Marcos; nota con enlace y estado; LAIA separa hecho de hipótesis.

## C-03-5 · Producir series sobre problemas concretos
- **Objetivo:** activos privados en serie sobre problemas concretos, con derechos y claims.
- **Cadena:** 1) `[L E]` `SegmentBrief`, `ProblemSynthesis` y `demoRef` (condicionales); `[D A]` comprueba derechos, claims y duración; 2) `[C A] llm_generate` `series-brief@v1` → `SeriesBrief{seriesKey, problemRef, audienceRef, variants[{variantRef, format, durationLimit, textRef, mediaRefs[], limits, status}], rightsRefs[], claimRefs[], approvalState}`; 3) `[K A] video_preview` 1.1.0 / `motion.behavior.compile` / `vm.social-post-prepare` / `vm.gmb-post-prepare` como familias candidatas (recibo, `reviewRequired`); 4) `[P E] save_artifact` activos privados.
- **SOPs nativos:** `auditar-web-lead` no; `preparar-propuesta-piloto` (E) claims.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `vm.social-post-prepare` (E), `vm.gmb-post-prepare` (E), `branding.compile-design-tokens` (A).
- **GAP:** `SeriesBrief`; activo sin derecho; etiqueta sintética; sin publicación; aprobación de uso por Alfonso.
- **Handoffs/UX/bitácora:** a Ana y Pedro; Documentos con versión; LAIA registra artefactos, no publicación.

## C-03-6 · Explorar comunidades nuevas
- **Objetivo:** mapa ampliado de comunidades nuevas con reglas y fuentes.
- **Cadena:** 1) `[L E]` lectura de fuentes públicas autorizadas; `[D A]` deduplica por identidad de fuente, valida enlace y reglas; 2) `[C A] llm_generate` `community-map@v1` → `CommunityMap{communityKey, sourceRef, channel, rulesRef, audienceHints[], observedAt, unknowns[]}`; 3) `[P E] save_artifact` mapa ampliado; sin perfilado sensible ni pertenencia asumida.
- **SOPs nativos:** `auditar-web-lead` (E/A) lectura pública si aplica; `primer-contacto` no.
- **Capacidades:** RAG (E); conectores sociales (E condicionales no asumidos).
- **GAP:** `CommunityMap`; regla no disponible; fuente privada; sin contacto.
- **Handoffs/UX/bitácora:** a Ana y Marcos como contexto; mapa con enlaces y estado de acceso.

## C-03-7 · Contrastar interés con Ana y Marcos
- **Objetivo:** oportunidades contextualizadas: contrastar interés con Ana y Marcos sin confundirlo con cobro.
- **Cadena:** 1) `[L E]` `CommercialSignal`, `SalesSupportItem` y estado de hilo (condicionales); `[D A]` cruza por contacto/origen y comprueba permiso vigente; 2) `[C A] llm_generate` `interest-context@v1` → `InterestContext{signalRef, leadHint?, offerRef?, evidenceRefs[], permissionStatus, recommendedHandoff, unknowns[]}`; 3) `[P E] save_artifact` + handoff a Marcos (comercial) y Ana (mensaje); permiso dudoso ⇒ Juan primero.
- **SOPs nativos:** `verificar-base-contacto` (E/A); `primer-contacto` no.
- **Capacidades:** ninguna de efecto; `revisar-pipeline` (E) patrón.
- **GAP:** `InterestContext`; señal duplicada; oposición; no prometer cierre ni cobro.
- **Handoffs/UX/bitácora:** a Marcos, Ana y Juan; estado `pendiente`/`revisada`; LAIA registra handoff.

## C-03-8 · Revisar contribución a cobros con Antonio
- **Objetivo:** atribución comprobable o desconocida de la contribución a cobros; sin atribuirse ventas por coincidencia.
- **Cadena:** 1) `[L E]` `EconomicSnapshot`/`AdvanceStatus` de Antonio, eventos de canal y `AttributionReview` (condicionales); `[D A]` calcula contribución solo con gasto/eventos atribuibles y denominador documentado; si falta ⇒ `unknown`; 2) `[C A] llm_generate` `contribution-review@v1` → `ContributionReview{period, cobrosRefs[], attributedEventsRefs[], state:"comprobada"|"parcial"|"desconocida", unknowns[]}`; 3) `[P E] save_artifact` revisión; Antonio confirma caja; sin declarar retorno.
- **SOPs nativos:** `revisar-pipeline` (E/A) solo narrativa sobre cifras calculadas; `resumen-negocio` (E) formato.
- **Capacidades:** ninguna de efecto; RAG (E) no es prueba; `files.ts` (E).
- **GAP:** `ContributionReview`; atribución insuficiente; evaluación D03 y corte LAIA con cursor y sin spam.
- **Handoffs/UX/bitácora:** a Antonio, Marcos y Ana; estado de atribución visible; propuesta D04 sin iniciar.

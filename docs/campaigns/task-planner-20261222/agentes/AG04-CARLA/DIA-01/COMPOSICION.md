# Carla — descomposición técnica granular D01

Ventana D01 (08:00–16:50), ocho sprints originales. Fuente [DIA-01 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT05-CARLA/DIA-01.md) y storytelling `agntiapro-tenant@fc55e715.../05-CARLA/DIA-01.md`. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, redes y proveedores.

## C-01-1 · Mapear comunidades empresariales de Tenerife
- **Objetivo:** mapa de comunidades con enlaces, sector, reglas, tamaño declarado y fuentes autorizadas.
- **Cadena:** 1) `[L E]` lectura de fuentes autorizadas/enlaces; `[D A]` deduplica por identidad de fuente y comprueba vigencia de enlace; 2) `[C A] llm_generate` `community-map@v1` → `CommunityMap{communityKey, sourceRef, channel, rulesRef, audienceHints[], observedAt, unknowns[]}`; 3) `[P E] save_artifact` mapa; 4) `[A N]` ninguna pertenencia, contacto ni conector asumido.
- **SOPs nativos:** `auditar-web-lead` (E/A) solo para lectura pública si aplica; no para comunidades.
- **Capacidades:** ninguna concreta; RAG (E) descriptivo; conectores sociales (E condicional no asumidos).
- **GAP:** `CommunityMap`; sin perfilado sensible ni datos privados innecesarios; fuente caída/regla ausente.
- **Handoffs/UX/bitácora:** a Ana (segmento) y a Marcos solo como contexto, nunca permiso; mapa con estado de acceso.

## C-01-2 · Escuchar conversaciones públicas por sector
- **Objetivo:** señales públicas con fuente, fecha, canal y contexto; sin convertir queja o interés en consentimiento.
- **Cadena:** 1) `[L E] read_web`/fuente pública autorizada por sector; tareas nativas independientes por fuente con presupuesto y dedupe; 2) `[C A] llm_generate` `public-signal@v1` → `PublicSignal{signalKey, channel, sourceRef, observedAt, excerptRef, context, hypotheses[], permissionStatus:"public_signal"|"permitted"|"opposed"|"unknown", dedupeKey}`; 3) `[D A]` valida enlace vigente, rechaza dato privado y oposición explícita prevalece; 4) `[P E] save_artifact` bandeja de señales.
- **SOPs nativos:** `auditar-web-lead` (E/A) para lectura pública; `primer-contacto` no.
- **Capacidades:** ninguna de escucha instalada; RAG no autoriza contacto.
- **GAP:** `PublicSignal`; fuente api/social no asumida; lote parcial y cita sin enlace.
- **Handoffs/UX/bitácora:** a Ana patrón agregado, a Marcos solo con `permissionStatus` `unknown`; bandeja con enlace y contexto; nunca intención de compra declarada.

## C-01-3 · Revisar perfiles propios y coherencia de marca
- **Objetivo:** inventario de mejoras en perfiles propios frente a identidad, tokens y oferta vigente; sin publicar.
- **Cadena:** 1) `[L E]` perfil propio autorizado + `[K A] branding.compile-design-tokens` (marca aprobada) y `vm.audit-web`/`redes-package.ts` (E) como familias candidatas; 2) `[D A]` comprobación determinista de texto, enlaces y campos frente a tokens/marca; 3) `[C A] llm_generate` `profile-audit@v1` → `ProfileAudit{profileRef, version, observedAt, brandRef, consistencyFindings[], missingRefs[], proposedFixes[], unknowns[]}`; 4) `[P E] save_artifact` inventario.
- **SOPs nativos:** `auditar-web-lead` (E/A) si la lectura pública es de web propia; `revisar-pipeline` no.
- **Capacidades:** `branding.compile-design-tokens` (A), `vm.audit-web` (E), `redes-package.ts` (E, preparación con hashes/`approvalId`; variante final `redesC8`).
- **GAP:** perfil no autorizado o cuenta no conectada queda `unknown`; marca caducada; sin modificación de perfil.
- **Handoffs/UX/bitácora:** a Ana (mensaje) y Pedro (arreglo técnico); inventario privado con evidencia y estado de revisión.

## C-01-4 · Adaptar estrategia de Ana a canales
- **Objetivo:** adaptar brief por audiencia/canal con límites de formato, reglas y claims permitidos; sin pieza final inventada.
- **Cadena:** 1) `[L E] recall_memory` brief de Ana y claims permitidos (condicionales); si falta, brief condicional etiquetado + preguntas; 2) `[D A]` valida claim con fuente, CTA sin efectos no autorizados, límites de canal; 3) `[C A] llm_generate` `channel-brief@v1` → `ChannelBrief{briefRef, channel, audienceRef, offerRef, claimRefs[], assetRefs[], policyRefs[], approvalNeeded, unknowns[]}`; 4) `[S E/A] vm.social-post-prepare` variantes con `max_chars`/`fits`; `[P E] save_artifact`.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) como patrón de borrador; `primer-contacto` no.
- **Capacidades:** `vm.social-post-prepare` (E/A), `marketing_segment_audience` (A), `redes-package.ts` (E/A).
- **GAP:** `ChannelBrief`; canal no autorizado; sin publicación; aprobación de canal por Alfonso.
- **Handoffs/UX/bitácora:** a Ana (revisión) y Alfonso (canal); brief por canal revisable; `save_artifact`.

## C-01-5 · Convertir demos de Pedro en vídeos breves
- **Objetivo:** vídeo breve privado con antes/después sintético, subtítulos, duración y CTA de bajo compromiso.
- **Cadena:** 1) `[L E]` `demoRef` acreditado y activos autorizados; sin recibo, dependencia; 2) `[C A] llm_generate` `clip-spec@v1` → `ClipSpec{clipRef, demoRef, version, targetChannel, durationLimit, scenes[], captionsRef?, rightsRefs[], claimRefs[], approvalState}`; 3) `[K A] video_preview` 1.1.0 / `motion.behavior.compile` / `branding.compile-design-tokens` como familias candidatas (at-most-once en preview, sin publicación); 4) `[D A]` valida derechos, claims y duración; `[P E] save_artifact` clip privado + recibo.
- **SOPs nativos:** `plan-implementacion-piloto` no; `auditar-web-lead` no.
- **Capacidades:** `video_preview` 1.1.0 (A), `motion.behavior.compile` (A), `branding.compile-design-tokens` (A).
- **GAP:** `ClipSpec`; generador no asumido; datos sintéticos etiquetados; sin publicación.
- **Handoffs/UX/bitácora:** a Ana y Pedro; aprobación de uso por Alfonso; clip privado con versión y fuente.

## C-01-6 · Preparar carruseles y respuestas útiles
- **Objetivo:** familias multiformato de carruseles, piezas cortas y respuestas a preguntas frecuentes; sin envío.
- **Cadena:** 1) `[L E] recall_memory` brief, marca, fuente y audiencia; 2) `[C A] llm_generate` `content-family@v1` → `ContentFamily{familyKey, briefRef, variants:[{variantRef, format, textRef, mediaRefs[], limits, status}], reviewRefs[]}`; 3) `[D A]` deduplica variantes, valida longitud, claim y derechos; 4) `[S E/A] vm.social-post-prepare`, `vm.gmb-post-prepare` (texto+foto opcional, empaquetado), `vm.whatsapp-reply-prepare` (tono formal/cercano, `category`, `draft`); `branding.compile-design-tokens` (A); `[P E] save_artifact`.
- **SOPs nativos:** `primer-contacto` no; `verificar-base-contacto` no aplica a piezas.
- **Capacidades:** `vm.social-post-prepare`, `vm.gmb-post-prepare`, `vm.whatsapp-reply-prepare` (E, salida `reviewRequired`, nunca envían).
- **GAP:** `ContentFamily`; media sin derecho; pregunta duplicada; respuesta con promesa se bloquea.
- **Handoffs/UX/bitácora:** a Juan si la pregunta es recurrente, a Ana revisión; estados `borrador`/`revisión`/`aprobado` (este último solo humano).

## C-01-7 · Transferir señales comerciales a Marcos
- **Objetivo:** convertir señales públicas o conversaciones permitidas en fichas comerciales con fuente e incertidumbre.
- **Cadena:** 1) `[L E]` `PublicSignal`/conversación permitida y estado de permiso vigente; 2) `[D A]` deduplica por identidad de fuente y separa `public_signal` de permiso comercial; 3) `[C A] llm_generate` `commercial-signal@v1` → `CommercialSignal{signalRef, leadHint?, sourceRef, topic, observedAt, permissionStatus, unknowns[], recommendedHandoff}`; el LLM interpreta y propone, no crea consentimiento; 4) `[P E] save_artifact` bandeja de derivaciones.
- **SOPs nativos:** `verificar-base-contacto` (E/A) por handoff a Juan si hay duda; `primer-contacto` no se ejecuta aquí.
- **Capacidades:** ninguna de contacto; RAG no es prueba de permiso.
- **GAP:** `CommercialSignal`; oposición vigente excluye; señal no es oportunidad cualificada ni venta.
- **Handoffs/UX/bitácora:** a Marcos y a Juan; estados `pendiente`/`revisada`/`descartada`; sin contacto automático.

## C-01-8 · Preparar cola de publicación y nuevas exploraciones
- **Objetivo:** cola revisable con versión, canal, cuenta, aprobación requerida y fecha propuesta; sin programar ni publicar.
- **Cadena:** 1) `[L E]` activos, borradores y permisos del día (`save_artifact`, `PublicSignal`, `ContentFamily`); 2) `[D A]` manifiesto de preparación con hashes de payload, rights, policy y slot + `approvalId` (`redes-package.ts`); si falta derecho o aprobación → `blocked`, nunca `scheduled`; 3) `[A A]` aprobación específica de versión/canal; publicación es otra operación; `[P A] CommunityReceipt{requestRef, providerRef?, confirmed, receiptRef?, uncertain, observedAt, limitations[]}`; 4) `[P E] save_artifact` cola por estado y responsable.
- **SOPs nativos:** `resumen-negocio` no; `revisar-pipeline` no.
- **Capacidades:** `redes-package.ts` (E/A, `redesC8` para variante final), `vm.gmb-post-prepare`/`vm.social-post-prepare` (E, borradores).
- **GAP:** `PublishRequest` y `CommunityReceipt`; cuenta no conectada; publicación incierta no se repite a ciegas; nuevas exploraciones con presupuesto y límites.
- **Handoffs/UX/bitácora:** a Alfonso para aprobación; cola con estados; evaluación D01 y corte LAIA con cursor y sin spam.

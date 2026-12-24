# Marcos — descomposición técnica granular D03

Ventana D03 (08:00–16:50), ocho sprints originales. Fuente [DIA-03 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT02-MARCOS/DIA-03.md), storytelling `agntiapro-tenant@fc55e715.../02-MARCOS/DIA-03.md` y dirección D03 (primer dinero en caja). Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime y proveedores. A–G son hipótesis narrativas, no clientes reales.

## M-03-1 · Detectar intención madura
- **Objetivo:** leer propuestas y respuestas; separar interés de aceptación; oportunidades maduras.
- **Cadena:** 1) `[L E] query_business`/`read_mail_thread` (Gmail/WhatsApp condicionales) y `save_artifact` de propuestas; `[D A]` relaciona por `leadRef`/`offerRef`/revisión y comprueba elegibilidad; 2) `[C A] llm_generate` `mature-intent@v1` → `MatureOpportunity{leadRef, offerRef, revision, signals[{kind, evidenceRef}], state:"interes"|"duda"|"aceptacion_propuesta"|"silencio", unknowns[]}`; 3) `[P E] save_artifact` oportunidades maduras; el LLM no declara aceptación: solo evidencia explícita o `AcceptanceRecord`.
- **SOPs nativos:** `revisar-pipeline` (E/A) patrón; `follow-up-3-dias` (E) solo si elegible; `primer-contacto` no.
- **Capacidades:** conectores (E condicionales), `vm.whatsapp-reply-prepare` (E borrador); `files.ts` (E).
- **GAP:** `MatureOpportunity`; aceptación explícita es de M-03-3; oposición vigente excluye.
- **Handoffs/UX/bitácora:** a Pedro y Antonio; cartera con estado y evidencia; LAIA no confunde interés con venta.

## M-03-2 · Aclarar alcance
- **Objetivo:** confirmar exclusiones y condiciones con Pedro; alcance revisado.
- **Cadena:** 1) `[L E]` `OfferDraft` versión y `ScopeRequirements` de Juan (condicionales); `[D A]` comprueba inclusión/exclusión con requisito y revisión; 2) `[C A] llm_generate` `scope-clarify@v1` → `ScopeRevision{offerRef, revision, includes[], excludes[], prerequisitesRefs[], openQuestions[], unknowns[]}`; 3) `[P A]` handoff a Pedro para confirmar viabilidad; `[P E] save_artifact` alcance revisado; cualquier cambio de alcance invalida la revisión anterior.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A) límites y accesos; `preparar-propuesta-piloto` (E) destino.
- **Capacidades:** RAG catálogo (E); `sales.quote.calculate` (A) solo si aporta snapshot aprobado.
- **GAP:** `ScopeRevision`; exclusión ausente; precio sin snapshot; no prometer acceso a sistemas de cliente.
- **Handoffs/UX/bitácora:** a Pedro y Antonio; propuesta versionada; Chat explica exclusiones.

## M-03-3 · Formalizar aceptación
- **Objetivo:** recuperar evidencia de aceptación explícita; aceptación vinculada.
- **Cadena:** 1) `[L E]` `read_mail_thread`/documentos firmados o mensaje explícito (`Files`, `import_pdf`/`inspect_pdf`, condicionales); `[D A]` verifica identidad del aceptante, fecha, `offerRef` y revisión; 2) `[C A] llm_generate` `acceptance-extract@v1` → `AcceptanceRecord{engagementRef, deliveryRef?, criteria[], evidenceRefs[], acceptedBy, acceptedAt, limitations[], receiptRef?}`; 3) `[P E] save_artifact` aceptación vinculada; si no hay evidencia explícita ⇒ `pending`, no ficticia.
- **SOPs nativos:** `preparar-propuesta-piloto` (E) origen; `plan-implementacion-piloto` (E) criterios.
- **Capacidades:** `files.ts` (E, hash/versión), `clientes.case.open` (E) solo con aprobación y recibo; sin firma simulada.
- **GAP:** `AcceptanceRecord`; correo ambiguo no es aceptación; revisión caducada; aceptación ≠ cobro ≠ acceso.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y Juan; expediente con evidencia y limitaciones.

## M-03-4 · Coordinar anticipo
- **Objetivo:** solicitar a Antonio documento y verificación del 50%; estado de anticipo comprobable.
- **Cadena:** 1) `[P A]` handoff a Antonio con `AcceptanceRecord` y `PaymentTerms`; `[L E]` `AdvanceDocument`/`vm.factura` de Antonio y `EconomicSnapshot` (condicionales); `[D A]` comprueba que el estado sea `cobrado/confirmado` solo con movimiento acreditado y conciliado; 2) `[C A] llm_generate` `advance-status@v1` → `AdvanceStatus{engagementRef, termsRef, dueAmount, currency, state:"propuesto"|"facturado"|"pendiente"|"acreditado"|"discrepancia"|"incierto", movementRef?, evidenceRefs[], unknowns[]}`; 3) `[P E] save_artifact` estado comprobable; Antonio confirma caja, no Marcos.
- **SOPs nativos:** `recordar-pago-vencido` (E/A) referencia; `conciliacion-mensual` (E) aritmética exacta de Antonio.
- **Capacidades:** `vm.factura` (E, borrador sandbox), `files.ts` (E); sin pasarela asumida.
- **GAP:** `AdvanceStatus`; pago parcial; movimiento duplicado; sin recibo bancario ⇒ `pendiente`/`incierto`.
- **Handoffs/UX/bitácora:** a Pedro (no iniciar sin anticipo) y LAIA; estado con fuente y moneda; LAIA registra hecho solo con recibo.

## M-03-5 · Desbloquear contratación
- **Objetivo:** resolver dudas documentales con Juan; expediente listo.
- **Cadena:** 1) `[L E]` `CommercialDossier`, `DocumentationRequirement` y `ScopeRequirements` (condicionales); `[D A]` marca requisitos cumplidos y bloqueos concretos; 2) `[C A] llm_generate` `dossier-readiness@v1` → `DossierReadiness{engagementRef, ready:boolean, blockers[{requirementRef, ownerRef, reasonRef}], pendingRefs[], unknowns[]}`; 3) `[P A]` handoff a Juan para documentación faltante; `[P E] save_artifact` estado del expediente; sin secretos en fichas.
- **SOPs nativos:** `verificar-base-contacto` (E/A) referencia; `plan-implementacion-piloto` (E) accesos delegados.
- **Capacidades:** `files.ts` (E), `clientes.case.read` (E, binding), RAG (E) descriptivo.
- **GAP:** `DossierReadiness`; datos/accesos delegados no son contraseñas; documentación incompleta bloquea.
- **Handoffs/UX/bitácora:** a Juan, Pedro y Antonio; expediente vivo con pendientes y responsables.

## M-03-6 · Transferir encargo
- **Objetivo:** entregar alcance y evidencia a Pedro cuando proceda; handoff trazable.
- **Cadena:** 1) `[L E]` `AcceptanceRecord`, `AdvanceStatus` acreditado, `ScopeRevision` y `DossierReadiness`; `[D A]` exige aceptación explícita + anticipo confirmado + autorización específica antes de transferir; 2) `[S E/A] plan-implementacion-piloto` como formato de encargo (`recall_memory→llm_generate→save_artifact`); 3) `[P A]` handoff a Pedro con `engagementRef`, revisión, alcance, exclusiones y evidencias; `[P E] save_artifact` handoff; si falta condición ⇒ `blocked`.
- **SOPs nativos:** `plan-implementacion-piloto` (E/A), `preparar-propuesta-piloto` (E) origen.
- **Capacidades:** tareas/runtime nativos (E); `files.ts` (E); sin ejecución técnica.
- **GAP:** `EngagementHandoff`; iniciar sin anticipo/aceptación prohibido; revisión caducada.
- **Handoffs/UX/bitácora:** a Pedro, Antonio y LAIA; Task Planner dependencia y estado; evidencia enlazada.

## M-03-7 · Reactivar oportunidades
- **Objetivo:** preparar alternativas para negociaciones bloqueadas; opciones revisables.
- **Cadena:** 1) `[L E]` hilos, `OfferDraft`, `ObjectionResponse` y estado de oposición (condicionales); `[D A]` comprueba elegibilidad y última actividad; 2) `[C A] llm_generate` `reactivation-options@v1` → `ReactivationOption{leadRef, reasonBlocked, optionRef, summary, scopeChange?, unknowns[], status:"draft"|"blocked"}`; 3) `[S E/A] preparar-propuesta-piloto` como borrador de alternativa versionada (`prepare_email` no envía); `[P E] save_artifact` opciones; si oposición ⇒ excluir, no reactivar.
- **SOPs nativos:** `preparar-propuesta-piloto` (E/A), `follow-up-3-dias` (E/A) si elegible, `primer-contacto` (E/A) solo con permiso.
- **Capacidades:** `sales.quote.calculate` (A) con snapshot; `files.ts` (E).
- **GAP:** `ReactivationOption`; bloqueo por documentación o precio; sin envío automático.
- **Handoffs/UX/bitácora:** a Pedro/Antonio/Juan según bloqueo; opciones revisables; LAIA no inventa respuesta.

## M-03-8 · Revisar caja y pipeline
- **Objetivo:** cruzar estados comerciales con cobros confirmados; balance sin ingresos ficticios.
- **Cadena:** 1) `[L E] query_business`/recibos y `EconomicSnapshot`/`AdvanceStatus` de Antonio (condicionales); 2) `[D A]` agregador determinista `DailySalesReport` por estado confirmado: oportunidades, aceptadas, anticipos acreditados, saldo pendiente; nunca sumar propuestas como ingresos; 3) `[S E/A] revisar-pipeline` (`query_business→llm_generate→save_artifact`) solo narra cifras calculadas; 4) `[P E] save_artifact` balance; si no hay hechos ⇒ sin novedades.
- **SOPs nativos:** `revisar-pipeline` (E/A), `resumen-negocio` (E) formato; `conciliacion-mensual` es de Antonio.
- **Capacidades:** ninguna de efecto; proyección Cartera/Analítica/Agenda; `sales.quote.calculate` (A) no es caja.
- **GAP:** `DailySalesReport`; doble conteo; pago no acreditado; evaluación D03 y sugerencia D04 sin iniciar.
- **Handoffs/UX/bitácora:** relato a Alfonso, patrones a Juan, peticiones a LAIA; corte de bitácora 10 min con cursor y `empty`.

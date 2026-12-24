# Juan — descomposición técnica granular D01

Ventana D01 (08:00–16:50), ocho sprints originales. Fuente [DIA-01 técnico](https://github.com/uniscrolliabrain-cloud/agente/blob/c5cb0e5b0662ebc193602074a44074907d3dd0eb/docs/campaigns/agntia-convergencia-operativa/MT07-JUAN/DIA-01.md) y storytelling `agntiapro-tenant@fc55e715.../07-JUAN/DIA-01.md`. Notación y estados en [ATOMOS-COMPOSICION](../../../CONTEXTO-COMPARTIDO/ATOMOS-COMPOSICION.md). Diseño, no ejecución; `NOT_RUN` runtime, Files, captura y proveedores.

## J-01-1 · Inventariar fuentes empresariales
- **Objetivo:** inventario de fuentes autorizadas (GitHub, Drive, Files/OPPO u otras) con ubicación, revisión, responsable, ámbito, última comprobación y huecos.
- **Cadena:** 1) `[L E]` resolución determinista de rutas en fuentes autorizadas y `Files` (`files.ts`); `[D A]` deduplica por ruta/revisión y valida existencia en el inventario; 2) `[C A] llm_generate` `source-inventory@v1` → `SourceInventory{sourceId, locationRef, kind, revision?, ownerRef, accessScope, lastCheckedAt, status, gaps[]}`; 3) `[P E] save_artifact` mapa; si falta acceso, registra ausencia; no sobrescribe originales.
- **SOPs nativos:** ninguno directo; `revisar-pipeline` no aplica.
- **Capacidades:** `files.ts` (E: importación durable, hash, `fsync`, rename, límites 10 MiB / media configurable).
- **GAP:** `SourceInventory`; conector Drive/GitHub/OPPO no asumido; ruta duplicada, sin permiso o revisión obsoleta.
- **Handoffs/UX/bitácora:** a LAIA (roadmap) y profesionales según utilidad; mapa con revisión, ubicación y estado; sin copiar datos privados innecesarios.

## J-01-2 · Recuperar ofertas vigentes
- **Objetivo:** ofertas, alcance, exclusiones, condiciones y vigencia desde fuentes autorizadas; sin precio inventado.
- **Cadena:** 1) `[L E] recall_memory`/RAG sobre fuentes admitidas + `read_workspace`/`Files`; `[D A]` resuelve versiones y vigencias, muestra contradicción si hay dos; 2) `[C A] llm_generate` `offer-knowledge-card@v1` → `OfferKnowledgeCard{offerRef, version, scope, exclusions[], sourceRefs[], validFrom?, validUntil?, ownerRef, status, unknowns[]}`; 3) `[P E] save_artifact` ficha pequeña que enlaza al original; precios solo si constan aprobados.
- **SOPs nativos:** `resumen-negocio` no; `preparar-propuesta-piloto` (E) consume esta ficha, no la produce.
- **Capacidades:** RAG (E, descriptivo), `files.ts` (E); `sales.quote.calculate` (A) no se invoca.
- **GAP:** `OfferKnowledgeCard`; oferta sin alcance/vigencia; fuente revocada; validación de fechas determinista.
- **Handoffs/UX/bitácora:** a Marcos (propuesta) y Ana (mensajes); Antonio valida economía; ficha con alcance y vigencia revisables.

## J-01-3 · Recuperar investigación territorial
- **Objetivo:** investigación territorial existente para Marcos con fuente, fecha, identidad y frescura; no es lead aceptado ni permiso.
- **Cadena:** 1) `[L E] recall_memory`/fuentes autorizadas; `[D A]` deduplica por identidad de fuente, no por dominio compartido; conserva alias y sucursal; 2) `[C A] llm_generate` `territory-evidence@v1` → `TerritoryEvidence{territoryRef, sourceRef, observedAt, identityKey, facts[], duplicates[], unknowns[], freshness}`; el LLM solo resume con citas; 3) `[P E] save_artifact` referencias para Marcos; dato de contacto requiere verificación de permisos aparte.
- **SOPs nativos:** `verificar-base-contacto` (E/A) tras handoff si hay contacto; `investigar-leads` no (solo fichas aceptadas).
- **Capacidades:** Places (E, límites), territoriales (N); `Clientes` (E) lectura.
- **GAP:** `TerritoryEvidence`; sucursal duplicada o dato caducado; contacto no autorizado no se convierte en lead.
- **Handoffs/UX/bitácora:** a Marcos y Pedro (problema técnico); referencias con enlace y cobertura; LAIA no confunde hipótesis con ficha.

## J-01-4 · Recuperar soluciones y procedimientos
- **Objetivo:** soluciones, guías, procedimientos y patrones para Pedro; separa SOP narrativo, blueprint y contrato ejecutable.
- **Cadena:** 1) `[L E]` GitHub/RAG con permisos; `[D A]` identifica versión, fuente y tipo; 2) `[C A] llm_generate` `procedure-reference@v1` → `ProcedureReference{procedureRef, sourceRef, version, kind:"sop_narrative"|"blueprint"|"candidate", ownerRef, inputs[], outputs[], authorityNotes[], unknowns[]}`; 3) `[P E] save_artifact` referencias por necesidad con estado y fuente; no activa SOP ni registra capacidad.
- **SOPs nativos:** ninguno se activa; catálogo `clientes/agntia/sops.ts` (E) consultado como fuente; `plan-implementacion-piloto` (E) referencia para Pedro.
- **Capacidades:** RAG (E), `files.ts` (E); academia/otros clientes (E) solo referencia.
- **GAP:** `ProcedureReference`; SOP sin versión o patrón sin fuente; definición que promete capacidad no instalada; copia de datos privados rechazada.
- **Handoffs/UX/bitácora:** a Pedro (viabilidad) y Alfonso (publicación/activación); referencias revisables separadas de implementación.

## J-01-5 · Recuperar marca y estrategias
- **Objetivo:** identidad, tokens, guías, estrategias y activos vigentes para Ana y Carla con derechos y canales.
- **Cadena:** 1) `[L E] recall_memory`/`Files` + `[K A] branding.compile-design-tokens` como contrato de referencia, no inventa paleta; 2) `[C A] llm_generate` `brand-resource@v1` → `BrandResource{resourceRef, version, brandRef, rightsRefs[], channels[], sourceRef, validUntil?, status}`; 3) `[D A]` valida derechos y vigencia; distingue marca aprobada de propuesta; 4) `[P E] save_artifact` recursos con versión y permisos.
- **SOPs nativos:** `auditar-web-lead` no; `primer-contacto` no.
- **Capacidades:** `branding.compile-design-tokens` (E/A), `files.ts` (E), RAG (E).
- **GAP:** `BrandResource`; activo sin derecho; token desactualizado; versión revocada; sin copias huérfanas.
- **Handoffs/UX/bitácora:** a Ana/Carla y Alfonso (decisiones de marca); recursos trazables con límites de uso.

## J-01-6 · Preparar expedientes comerciales
- **Objetivo:** expedientes por oportunidad o encargo con propuesta, aceptación, permisos, documentos, pruebas y pendientes.
- **Cadena:** 1) `[L E] query_business`/PG + `Files` + `save_artifact` de propuestas y recibos (condicionales); `[D A]` agrega referencias canónicas por `opportunityRef` y revisión, deduplica documentos y comprueba aceptación/permiso; 2) `[C A] llm_generate` `commercial-dossier@v1` → `CommercialDossier{opportunityRef, revision, sourceRefs[], offerRef?, permissionRefs[], documents[], evidenceRefs[], pendingRefs[], gaps[]}`; solo redacta estado; 3) `[P E] save_artifact` expediente vivo con enlaces; no copia secretos ni crea aceptación.
- **SOPs nativos:** `verificar-base-contacto` (E/A) aporta permiso candidato; `plan-implementacion-piloto` (E) aporta plan.
- **Capacidades:** `clientes.case.read` (E, binding autorizado), `files.ts` (E); `clientes.case.open` (E) solo con aprobación y recibo; no CRM universal.
- **GAP:** `CommercialDossier`; permiso faltante; aceptación no confirmada; secreto en ficha se rechaza.
- **Handoffs/UX/bitácora:** a Marcos, Pedro y Antonio; expediente con estados y enlaces; sin declarar cierres ni cobros.

## J-01-7 · Identificar necesidades económicas con Antonio
- **Objetivo:** documentos, obligaciones y evidencias económicas pendientes; sin impuestos, plazos ni compromisos inventados.
- **Cadena:** 1) `[L E] import_pdf`/`inspect_pdf` + `Files` + fuentes oficiales si existen; 2) `[C A] llm_generate` `obligation-item@v1` → `ObligationItem{obligationRef, jurisdictionRef, officialSourceRef, requirement, dueDate?, status, reviewRef?, unknowns[]}`; extrae y clasifica con citas; 3) `[D A]` valida fechas e importes; obligación requiere revisión profesional cuando corresponda; 4) `[P E] save_artifact` lista verificable.
- **SOPs nativos:** `recordar-pago-vencido` (E/A) referencia; `conciliacion-mensual` (E) de Antonio.
- **Capacidades:** `files.ts` (E), `inspect_pdf` (E); ninguna asesoría fiscal automática.
- **GAP:** `ObligationItem`; fuente oficial ausente o fecha ilegible; impuesto supuesto se rechaza.
- **Handoffs/UX/bitácora:** a Antonio y Alfonso; documentos pendientes con fuente y estado; sin asesoría ni obligación inventada.

## J-01-8 · Priorizar conocimiento con LAIA
- **Objetivo:** cola de conocimiento priorizada: fichas, huecos, duplicados, contradicciones, fuentes nuevas y propuestas de SOP empresarial.
- **Cadena:** 1) `[L E]` `save_artifact`, RAG y fuentes del día; 2) `[D A]` deduplica tarjetas y detecta contradicción/revocación; 3) `[C A] llm_generate` `knowledge-priority@v1` → `KnowledgePriority{cardRef, utilityForRefs[], evidenceRefs[], freshness, gaps[], proposal, reviewRef?}`; 4) `[P E] save_artifact` cola por utilidad; `[A A]` toda propuesta de aprendizaje o SOP narrativo queda pendiente de revisión y decisión de Alfonso.
- **SOPs nativos:** ninguno se activa; COG/RAG-001–025 (N, solo diseño documentado).
- **Capacidades:** RAG (E); no se registra capacidad ni se activa SOP.
- **GAP:** `KnowledgePriority`; tarjeta duplicada; propuesta sin evidencia; revocación; corte vacío no notifica.
- **Handoffs/UX/bitácora:** a LAIA y profesionales; cola con fuente y estado; evaluación D01 y corte LAIA con cursor y sin spam.

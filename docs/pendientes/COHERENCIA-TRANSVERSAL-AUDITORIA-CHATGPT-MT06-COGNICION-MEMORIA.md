# MT06 — Cognición, memoria profesional y recuperación de experiencias
## Auditoría transversal ChatGPT · macroturno 06

- Repositorio: `uniscrolliabrain-cloud/agente`
- Rama: `audit/chatgpt-coherencia-transversal-mt06-cognicion-memoria`
- Base: MT05 empresa/conocimiento
- Fecha: 2026-12-28
- Tipo: inspección estática de Cognition V2, FiveMemories, receipt-memory, longitudinal selector/proposal, context y tests.
- Código funcional/configuración/producción: no modificados.
- Tests: leídos, **NO ejecutados** por esta auditoría.

## 1. Diagnóstico ejecutivo

El sistema ya tiene un sustrato cognitivo longitudinal apreciable: journal de turnos, registros revisionados, evidencia, cinco tipos de memoria, proyección durable, revocación, contexto autorizado, snapshots y prompt envelope, recibos de tareas, memorias episódicas/procedurales, autobiografía de tarea, selector de skills y deltas longitudinales validados. Hay pruebas de aislamiento por actor, revocación y llegada de las cinco memorias al envelope Fast.

La brecha no es “crear memoria desde cero”. Es **maduración de recuerdos y comprensión longitudinal**: ligar tarjetas a anchors exactos, decidir qué nueva evidencia precisa/contradice/sustituye a qué recuerdo, publicar revisión nueva sin sobrescribir premisas humanas, y garantizar que contexto y Fast seleccionan solo la versión vigente. Un informe reciente de memoria empresarial (26-12-2026, código de referencia antesala `534bab77e`) señala cortes adicionales: duplicación de frase, decisiones/riesgos/oportunidades no convertidos en memoria semántica, separación entre fichas reales y cognición, y eventos de empresa que no llegan a la memoria profesional. Son hipótesis de informe/experimento previo; aquí se contrastan parcialmente con código y tests, no se declara revalidación exhaustiva de ese runtime.

## 2. Evidencias directas de código

### E01 — FiveMemories usa el registro revisionado y el Event Bus como fuente
Archivo: `apps/server/src/engine/cognition/v2/memory.ts` (blob SHA `ce5d99eb50cfe63ead35e054c4386914c38fc8ac`)

- Todas las memorias se publican como CognitiveRecord mediante DurableEventSink; el comentario dice que no se convierten en SOP ejecutable.
- Propuesta exige autorización vigente, evidencia tenant-bound y fuente no revocada.
- Idempotencia por ID de evento/digest; repetición no renueva grant ni reescribe historial.
- `fromEvent` acepta solo eventos reconocidos por receiptMemoryKinds y registra effectConfirmation = not_established.
- `remember` ancla el texto al evento de origen del usuario y la revocación de ese evento debe retirar el recuerdo.
- El registro se crea con revision 1; la maduración posterior debe usar el mecanismo revisionado existente, no insertar copias sueltas.

**Valoración:** memoria protegida por evidencia y scope. El tipo episódico/procedural no implica que el efecto empresarial esté confirmado.

### E02 — ReceiptMemoryProjector deriva de evento durable y tarea terminal
Archivo: `apps/server/src/engine/cognition/v2/receipt-memory.ts`

- Tiene consumer DurableProjector propio `receipt-memory-v1`.
- Congela watermark del consumer canónico antes de procesar, para no consumir propuestas nuevas antes de su proyección.
- Solo deriva de cards elegibles o records episodic/procedural; revisa revocación, identidad, tenant, actor y policyRevision.
- Verifica que la proyección canónica esté al día y que el record coincide por digest.
- Autobiografía agrupa episodios y SOP steps de una misma tarea terminal, no cualquier evento de igual string ID.

**Valoración:** consumidor real y conservador. La retrospectiva está deliberadamente acotada a la tarea; no acredita autobiografía general de chats, clientes, proyectos o decisiones.

### E03 — Longitudinal proposal valida binding server-owned
Archivo: `apps/server/src/engine/cognition/v2/longitudinal/proposal.ts` (blob SHA `b90315dfed9f24b26b5ba45c74cf1f966b630fb4`)

- Delta debe fijar expectedRevision, watermark, skillId/version y evidencia del job.
- Evidencia propuesta debe estar dentro de refs permitidas y tenant.
- Anchors están ligadas a scope exacto; duplicados se rechazan.
- Target debe ser anchor conocido y no superseded.
- Premisa user_stated solo permite disputa, no refine/supersede por modelo.
- candidateDeltaFromCard propone add y touch relation mediante ops acotadas; revision 0 expresa que no se leyó/mutó anchor.

**Valoración:** guard de propuesta potente. La función de validación no publica revisión; falta verificar el publisher/approval workflow que convierte delta validado en nueva revision, con CAS y receipts.

### E04 — Skill selector contiene 13 skills, pero no calibra pesos
Archivo: `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (blob SHA `2362c6c261da9316dd537ebdb872a607dee94e2b`)

- Catálogo tipado de skills para primeros principios, perspectivas, abstracción, concretización, contradicción, drift, causalidad, counterfactual, síntesis, estrategia, meta-review, feedback y six-frame.
- Triggers derivados de journal; outputs longitudinal_delta_v1.
- Pesos vacíos intencionalmente para no inventar tuning cromático.

**Valoración:** selección determinista y acotada, no prueba de calidad de razonamiento ni que todas las skills estén activadas en cada tenant.

### E05 — Fast recibe envelope validado, con snapshot y revocation
Archivo: `tests/core-09/five-memory-fast.test.ts` (blob SHA `ffbd69741829685104e9c54a023c858177c671a8`)

El test describe un escenario con tenant A, Alice/Bob y provider Fast simulado:
- Crea episodio, procedural, semantic, autobiographical y working memories desde producers existentes.
- Proyecta y prepara chat; verifica snapshot, prompt envelope y digest.
- Comprueba que cada ref/segment/sourceEventId está ligado.
- Comprueba aislamiento de Bob y revocación de fuente.
- Regla de una frase/un sitio: semantic copy de tarjeta se excluye para no duplicar contenido.

**Limitación:** test fuente leído, no ejecutado aquí; demuestra fixture/mock, no modelo/provider real ni dogfooding.

### E06 — Feedback de atención afecta relevancia, no autoridad
Archivo: `apps/server/src/engine/cognition/v2/context.ts`

- Scorer mezcla relevancia, urgencia, novedad, familia ontology y hits.
- Feedback legacy solo se liga a source id de receipt explícito en memorias episodic/procedural; no se interpreta texto arbitrario como task key.
- Multiplicador está acotado y no cambia permisos ni facts.
- Card semántica puede representar la propia card para no ocupar dos posiciones de contexto.

**Pendiente:** comprobar orden de selección, presupuesto real de contexto, si anchors importantes se excluyen antes del ranking y si todas las dimensiones de vigencia/contradicción se usan de forma efectiva.

## 3. Corte longitudinal detectado / contraste

### MT06-F01 — Memoria nace y se proyecta, pero el ciclo de revisión necesita publisher
El validador admite add/refine/dispute/supersede con anchors y expectedRevision; el puente card→delta es add-first y revision 0. No se ha encontrado en esta pasada un call path completo que, al corregir una tarjeta, elija anchor autorizado, genere delta, lo apruebe, publique revision N+1 y actualice contexto sin duplicar la frase.

**Estado:** validación y candidate bridge confirmados; maduración end-to-end pendiente de encontrar/certificar.

### MT06-F02 — La ontología admite dimensiones que pueden no llegar a señales runtime
El informe MEMORIA-EMPRESA de 26-12 afirma que urgency/freshness/business_impact quedan vacíos en provider y slow fija urgency/contradiction a cero. No se revalidó aquí cada campo en provider/slow; tratar como candidato de verificación, no como defecto confirmado por este informe.

**Cierre:** revisar provider output schema, Slow normalization, ontology mapper, storage, scorer, expiry/revocation y Fast prompt; fixture con una premisa vigente y una supersedida.

### MT06-F03 — Decisión/riesgo/oportunidad pueden quedar como card, no memoryKind semántico
ReceiptMemoryProjector filtra cards por familias observation/procedure/knowledge_gap/hypothesis/decision/risk/opportunity, pero los tipos episodic/procedural derivan de recibos y el semantic producer desde card requiere llamada separada. No asumir que todas las cards clasificadas pasan a memoria semántica longitudinal.

**Cierre:** verificar consumer/caller y criterio epistemic; nunca transformar automáticamente card propuesta en verdad confirmada.

### MT06-F04 — Experiencia autobiográfica está limitada a tareas
ReceiptMemoryProjector busca episodios/procedimientos de la misma task y crea autobiografía si hay al menos dos. No demuestra síntesis longitudinal de conversaciones, cliente, proyecto, cartera o empresa.

**Cierre:** definir agrupación por entidad/periodo/causal lineage usando IDs/revisions/evidence, no substring ni IDs coincidentes sin tipo.

### MT06-F05 — Fichas y eventos de empresa: integración cognitiva por comprobar
MEMORIA-EMPRESA indica que fichas nuevas contienen datos operativos reales, que las consultas actuales son por capability y que cambios pueden reemplazar valor sin conservar historial; también apunta que fichas no emiten evento/proyección cognitiva. En esta auditoría se examinó BusinessGraph, CompanyDefinition y cognition, pero no todos los executors de fichas ni su store/historial: **hallazgo de informe previo pendiente de revalidación**, no afirmación universal sobre HEAD.

**Cierre:** seguir cada executor de fichas, Store, historial/version, evento emitido, source receipt y consumer; proteger datos financieros/personales y no volcar ficha completa en prompt.

### MT06-F06 — Legacy memories y V2 pueden estar separados
El informe MEMORIA-EMPRESA apunta que `remember_fact` del agente Laia escribe colección `memories` sin rol y que Cognition V2 no lee esa colección. La pasada actual confirmó V2 `remember` anclado a human turn, pero no inspeccionó todas las rutas legacy de Laia/agents. Mantener como posible duplicidad/desconexión hasta mapear producers/readers.

**Cierre:** inventario de stores y consumers; una migración o bridge debe preservar IDs, source, revocation y scope, sin crear segundo sistema de memoria.

## 4. Hallazgos y estado

| ID | Hallazgo | Estado | Cierre |
|---|---|---|---|
| MT06-F01 | Cinco memorias V2 usan record/event/source revision y scope | Confirmado en código/test fuente | Ejecutar test y comprobar runtime deploy |
| MT06-F02 | Receipt-memory consumer durable existe | Confirmado en código | Test crash, cursor, reprocess, revocation |
| MT06-F03 | Autobiografía agrupa misma task terminal | Confirmado en código | Ampliación multi-chat/proyecto solo con diseño y pruebas |
| MT06-F04 | Longitudinal delta validator protege anchors y premisas humanas | Confirmado en código | Seguir publisher, CAS, approval y revision N+1 |
| MT06-F05 | Candidate bridge genera add, no maduración automática completa | Confirmado en función examinada | Encontrar publisher/caller y verificar revisión |
| MT06-F06 | Test five memories→Fast incluye aislamiento y revocation | Test existente, NOT_RUN aquí | Ejecutar y añadir fixtures con contradicción, revisión, expiry |
| MT06-F07 | Feedback modifica ranking con límites | Confirmado en context.ts | Medir relevancia/recall, no convertir feedback en autoridad |
| MT06-F08 | Futuro/contradicción/decision memory gaps | Informe 26-12, no revalidado por completo | Trazar provider→Slow→ontology→storage→context |
| MT06-F09 | Fichas operativas y memoria V2 pueden no estar integradas | Informe 26-12, inspección parcial | Auditar todos los ejecutores y event consumers |
| MT06-F10 | Legacy memories y V2 pueden ser dos stores desconectados | Informe 26-12, pendiente | Mapa producer/store/reader/revoke por cada memoria |
| MT06-F11 | Contexto puede duplicar card, semantic copy y delta | Test y informe previo indican regla anti-duplicación | Ejecutar exact envelope con longitudinal habilitado |
| MT06-F12 | Evidencia y revocación deben viajar hasta Fast | Código/test de envelope | Crash/replay, stale source, policyRevision y revocation durante retrieval |

## 5. Qué debería hacer el sistema terminado

- Entender una conversación sin convertir todo texto en memoria durable.
- Recuperar recuerdos de chats previos por entidad/tema/causalidad, no solo el chat actual.
- Comparar nueva evidencia con anchors existentes y distinguir precisa, contradice, sustituye o no relacionada.
- Mantener premisas humanas intactas; una discrepancia se presenta para aclaración.
- Publicar revisiones nuevas con CAS y evidencia, nunca sobrescritura silenciosa.
- Seleccionar una única versión vigente en Fast y explicar su fuente/revisión/epistemic status.
- Expirar/revocar derivados y snapshots al invalidarse fuente, receipt o policy.
- Aprender de experiencias empresariales solo con outcomes verificables; reported failure no prueba causa.
- Conectar fichas, contratos, pedidos, tareas y conversaciones a memoria mediante referencias minimizadas y autorizadas.
- Preservar el patrimonio cognitivo; no borrar ni sustituir legacy hasta mapear sus readers/writers y exportar provenance.

## 6. Próximo trabajo

- MT07: workers, composición, flags, activación y capacidad realmente montada.
- Crear matriz de ciclo de memoria: producer → event → projection → record revision → anchor → selector → snapshot → Fast → feedback → revocation.
- Ejecutar test five-memory, longitudinal provenance, feedback attention, legacy memory, projector/cursor y RAG scope.
- Diseñar fixture de “1.480€ → 1.650€” con chats separados, fuente, premisa humana, propuesta Slow, revisión humana, versionado y Fast final.
- No añadir memory DB ni graph paralelo: resolver relaciones, publisher y readers sobre Cognition V2 existente.

## 7. Fuentes revisadas

- `apps/server/src/engine/cognition/v2/memory.ts`
- `apps/server/src/engine/cognition/v2/receipt-memory.ts`
- `apps/server/src/engine/cognition/v2/longitudinal/proposal.ts`
- `apps/server/src/engine/cognition/v2/longitudinal/selector.ts`
- `apps/server/src/engine/cognition/v2/context.ts`
- `tests/core-09/five-memory-fast.test.ts`
- `tests/core-09/five-memory.test.ts`
- `tests/core-09/longitudinal-completed-provenance.test.ts`
- `docs/pendientes/ideas/MEMORIA-EMPRESA.md` (26-12-2026; snapshot antesala `534bab77e`, plan/experimento, no certificación HEAD)
- `docs/mapa/codigo/memoria.md` y `docs/mapa/codigo/pruebas.md`

## 8. Limitaciones

Inspección estática y lectura de tests. No se ejecutaron tests ni runtime/modelo, no se usó información real de empresa, ni se hizo dogfooding. El documento de 26-12 se incorpora como evidencia de auditoría previa y agenda de revalidación, no se declara automáticamente vigente. MT06 parcial, no certificación productiva.

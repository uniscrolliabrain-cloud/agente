# MT05 — Ficha empresarial, conocimiento y procedencia
## Auditoría transversal ChatGPT · macroturno 05

- Repositorio: `uniscrolliabrain-cloud/agente`
- Rama: `audit/chatgpt-coherencia-transversal-mt05-empresa-conocimiento`
- Base: MT04 Event Bus/replay
- Fecha: 2026-12-28
- Tipo: inspección estática de contratos de empresa, ontología, BusinessGraph y Cognition V2/RAG.
- Cambios funcionales/configuración/producción: ninguno.
- Tests y recorrido con datos sintéticos: **NO ejecutados**.

## 1. Diagnóstico ejecutivo

El repositorio mantiene separadas varias capas que no deben confundirse: definición editorial de empresa, catálogo de SOP/roles/versiones, ontología compilada, BusinessGraph de hechos empresariales y grafo cognitivo de registros/propuestas/evidencias. Hay contratos fuertes para pins de revisión/digest, tenant scope, validación de lotes, optimistic lock en entidad y procedencia en la proyección cognitiva. La definición de empresa declara expresamente autoridad none y no installable: es composición editorial, no runtime ni autorización.

La brecha transversal es probar la cadena completa: fuente real → revisión/digest → publicación aprobada → instalación/activación → entidad o ficha vigente → evento de cambio → proyección/índice/RAG → contexto autorizado de Fast/Laia. La presencia de schema o grafo no demuestra que esa cadena esté montada para cada tipo de ficha, ni que todas las respuestas recuperadas tengan evidencia vigente y revocable.

## 2. Evidencias directas

### E01 — CompanyDefinition es composición editorial con referencias pinneadas
Archivo: `packages/domain/src/company-definition.ts` (blob SHA `822d876e02e9bcc4388fdc2af1538542911ef5a0`)

- Fija tenantId, revision, profile, businessSchema, enterpriseDomain, organization y procesos.
- Los pins incluyen id, revision y SHA-256 digest.
- Procesos fijan responsable y referencias SOP; trigger/schedule también versionados.
- Resolver exige expectedTenantId y catálogo confiable; rechaza tenant ajeno, referencia ambigua, digest/revision sin resolver y responsable no perteneciente a organización.
- Devuelve orden determinista, `authority: none` y `installable: false`.
- El propio contrato indica que no carga registros, no verifica bytes ni autoriza efectos; caller debe construir catálogo desde instalación confiable.

**Valoración:** buen contrato para composición reproducible. Pendiente comprobar adaptador real que carga catálogo y valida digest de contenido, caller autorizado y publicación/instalación durable.

### E02 — Ontology instance validation es batch cerrado, no persistencia
Archivo: `packages/domain/src/ontology-instance-validation.ts` (blob SHA `dc7eba3c06048f8cac51cb8c880825bd1e81f212`)

- Exige tenant del bundle igual al batch.
- Cada entity/relation pertenece al tenant, usa kind declarado y tiene ID único.
- Relaciones solo conectan entidades presentes en el batch.
- Devuelve conteos y authority none.

**Valoración:** valida lote y consistencia referencial; no acredita identidad real, persistencia, procedencia de campos, autorización, ni publicación. No debe contarse como “empresa compilada” sin el flujo superior.

### E03 — BusinessGraph conserva fuente, actor y versión
Archivo: `apps/server/src/engine/business/graph.ts` (blob SHA `060b2f6857017874d89a07af78b3b16203d83a16`)

- Create valida contra schema empresarial del tenant y crea versión 1 con provenance source, actor, updatedAt y confidence opcional.
- Usa insertIfAbsent para evitar duplicado de ID.
- Emite entity.created.
- Update admite expected version; discrepancia produce 409 en lugar de pisar cambio.
- Resolver de duplicados por email/CIF/nombre normalizado es best-effort: si falla, la creación continúa.

**Riesgo:** el resolver best-effort no debe utilizarse como garantía de deduplicación o identidad. Un falso positivo/negativo requiere reconciliación humana o política conservadora. La emisión evento tras escritura debe comprobarse como transacción/causal outbox: no inferir atomicidad por llamada secuencial.

### E04 — Cognition V2 distingue propuesta de hecho verificado
Archivo: `apps/server/src/engine/cognition/v2/projector.ts` (blob SHA `58e57ab6a63bfdfb4fe827e434685e1e1c03ba2b`)

- record.proposed se valida y rechaza tenant/owner discrepante, epistemic verified_fact o runtimeOutcome.
- Evidencia cross-tenant se deniega.
- Registro y evidence edges se aplican dentro de una transacción.
- Slow terminal status se convierte en outcome desde receipt validado; no se trata como proposal.
- source.revoked propaga revocación en la proyección.

**Valoración:** separación epistémica bien diseñada. Falta certificar cada productor de verified_fact y cada receipt; el projector por sí solo no garantiza que una fuente externa sea verdadera, solo valida su contrato/origen.

### E05 — Cognition graph valida revisión, digest, evento y revocación
Archivo: `apps/server/src/engine/cognition/v2/graph.ts` (blob SHA `4cb0fae166e913342fc623d87e5daafad7bd3719`)

- Query exige autorización y profundidad limitada.
- Edge tiene source_event_id, sequence y digest; verifica su correspondencia con evento propuesto y registro origen.
- Comprueba tenant, revisions y relation canonical.
- Omite edge revocado o sin proof; revalida autorización y nodos antes de devolver.
- Límite de profundidad 3, 50 nodes y 250 scanned; resultado puede quedar truncated.
- Relación attends_to sin proof canónico se conserva como no verificada y no se presenta como edge confirmado.

**Valoración:** mecanismo de procedencia/revocación fuerte en camino consultado. Hay que comprobar todos los tipos de edge, límites reales SQL/latencia, typed refs y consumer de revocation en otros lectores.

### E06 — RAG preparado fija sourceVersion y publicación profesional
Archivo: `apps/server/src/engine/cognition/v2/rag.ts` (blob SHA `abdce7df41ad871b7c199798e01a3eef99c38689`)

- Source version se calcula con ID, revision, contentDigest, indexedAt, updatedAt, status y generation.
- Ref solo se considera válida si source indexed y version exacta sigue vigente.
- Referencias profesionales requieren scope/pins y publicación con digest, activation revision y receipt; revalida la publicación durante lectura.
- Revocation y autorización se comprueban antes/después.
- Una referencia declarada no es por sí misma un grant.

**Riesgo:** el pin limita fuentes exactas pero no demuestra exhaustividad/recall; el ledger AGNTES histórico indica búsqueda inicial owner corpus antes del filtro profesional, posible pérdida de recall. Revisar actual implementation/adapter y evitar confundir recall incompleto con falta de permisos.

### E07 — ContextServing mantiene contexto con autorización y referencias
Archivo: `apps/server/src/engine/cognition/v2/context.ts` (blob SHA `f19c3954264cd27297dd66bc8f1e5c8ea0ee0b51`)

- Identidad de turno exige tenant scope/actor scope, owner=actor y purpose chat.
- Navegación UI es propuesta, no principal; resuelve catálogo/ACL canónico y revalida autorización.
- Scoring usa señales y feedback receipt-bound para memorias episódicas/procedurales, no interpreta texto arbitrario de tarjeta como key de tarea.
- Define deduplicación semántica para que card y propuesta longitudinal no repitan el mismo contenido.

**Pendiente:** mapear completo prepare→snapshot→Fast envelope, límites de contexto, fuentes/versiones y fallbacks; verificar que no hay I/O lento/proveedor dentro de Fast.

## 3. Hallazgos

| ID | Hallazgo | Estado | Cierre |
|---|---|---|---|
| MT05-F01 | Definición empresa pinneada y authority none | Confirmado en contrato | Verificar catálogo confiable, digest bytes, publicación e instalación |
| MT05-F02 | Ontología valida lote, no persiste ni autoriza | Confirmado en código | Seguir compiler/installer y receipt de publicación |
| MT05-F03 | BusinessGraph tiene provenance/version/optimistic lock | Confirmado en código | Probar CAS real, actor authorization, bus atomicity y duplicados |
| MT05-F04 | Cognition proposal no puede autodeclararse verified_fact | Confirmado en projector | Auditoría de productores de hechos verificados y fuentes |
| MT05-F05 | Grafo cognitivo valida event/sequence/digest y revocation | Confirmado en query | Revisar todos los readers/edges, SQL budget y typed references |
| MT05-F06 | RAG ref fija versión de fuente y scope profesional | Confirmado en código | Verificar caller, publicación vigente, recall y revocación durable |
| MT05-F07 | BusinessGraph y CognitionGraph son modelos diferentes | Confirmado por módulos/contratos | No proyectar Thought como verdad de negocio ni crear segundo truth store |
| MT05-F08 | Resolver de duplicados en BusinessGraph falla open | Confirmado en código | Definir estrategia de conflicto/identity resolution y pruebas adversariales |
| MT05-F09 | Evento entity.created sigue a persistencia; atomicidad no demostrada en este método | Parcial/no probado | Verificar transaction/outbox en caller y replay de publication |
| MT05-F10 | Schema de empresa no demuestra compilación/instalación viva | Confirmado en contrato | E2E sintético de editorial→publication→activation→read→revocation |

## 4. Invariantes de producto terminado

1. Una ficha empresarial publicada fija revision/digest y tenant; no se actualiza silenciosamente al cambiar fuente.
2. Una SOP o capacidad solo se ejecuta por autoridad/runtime, nunca por ser referenciada en CompanyDefinition u ontología.
3. Los hechos de negocio mantienen provenance, actor, revision y estado; inferencias cognitivas no modifican hechos de origen.
4. Cada respuesta recuperada puede rastrearse a source/version/event/receipt y política de visibilidad.
5. Revocación de fuente invalida derivados, edges, RAG refs y snapshots que dependan de ella.
6. RAG profesional solo devuelve fuentes publicadas/activadas con pins actuales y permiso vigente.
7. Si la fuente se actualiza o queda sin indexar, contexto anterior queda invalidado o claramente stale.
8. Conflictos de identidad/dedupe no se resuelven por substring o best-effort como si fueran verdad.
9. Relaciones entre actores/empresa son descriptivas; no implican permisos, membresía ni delegación.
10. Fast comunica epistemic state (confirmed/reported/proposed/unknown), no eleva una propuesta a hecho.

## 5. Próximo trabajo

- MT06: Cognición, memoria profesional y recuperación de experiencias: productores, cinco memorias, longitudinal selector, atención, RAG, Fast envelope, feedback y revocación.
- Preparar matriz entity/fact/card/memory/edge/RAG reference/source event con producer, writer, reader, provenance, scope, revision, lifecycle, revocation y tests.
- E2E sintético en dos tenants con fuentes versionadas, duplicado, cambio de revision, revocación, replay y consulta Fast.
- No añadir otro grafo, knowledge base ni ontology engine; cerrar integración y evidencia sobre los existentes.

## 6. Fuentes revisadas

- `packages/domain/src/company-definition.ts`
- `packages/domain/src/ontology-instance-validation.ts`
- `apps/server/src/engine/business/graph.ts`
- `apps/server/src/engine/cognition/v2/projector.ts`
- `apps/server/src/engine/cognition/v2/graph.ts`
- `apps/server/src/engine/cognition/v2/rag.ts`
- `apps/server/src/engine/cognition/v2/context.ts`
- `docs/legacy/docs/plano/audits/08.md`, `docs/legacy/docs/biopsia-30/INFORMES/11.md`, `docs/legacy/docs/biopsia-30/INFORMES/12.md` (snapshots históricos, no sustituyen revalidación)

## 7. Limitaciones

Inspección estática. No tests, datos sintéticos, DB, RAG retrieval, activation, revocation real ni deployment. Los informes legacy se tratan como hipótesis/antecedentes, no como estado actual certificado.

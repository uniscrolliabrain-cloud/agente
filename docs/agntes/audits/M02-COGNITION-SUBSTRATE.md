> **Evidencia histórica, no mandato de implementación.** Los nombres nativos Actor, AgentActor, persona y actorId describen contratos observados, no entidades autónomas. El runtime común ejecuta el trabajo informático; los personajes representan y comunican. Las referencias P01–P33 y los pendientes de auditoría son históricos, no obligaciones. UI Lab no es referencia activa. Consultar [misión vigente](../README.md).

> **Nota de lectura posterior — subordinado a [misión AGNTES](../README.md).** Cognition sostiene el trabajo profesional; no reducir la campaña a cognición ni ampliar sus motores sin necesidad. Evidencia y propuestas locales no fijan prioridades globales. Revalidar contra código actual cuando sea necesario; no asumir ejecución ni crear infraestructura duplicada.

# M02 — Cognition V2: sustrato existente
Lectura estática de main; no certificación ni ejecución de tests. Snapshot main observado en M01 2832c60c, archivos consultados por ref main (no se garantiza snapshot atómico).
Fuentes: docs/implementation/cognition-v2/README.md, IMPLEMENTATION-MAP.md; packages/domain/src/cognition-v2.ts; apps/server/src/engine/cognition/v2/{runtime,storage,graph,attention,memory,projector}.ts. Runtime y storage leídos parcialmente; completar antes de editar.
## Evidencia y decisión
- storage.ts blob eba9749f528f2da9a4933a7f857f6f9d24da60dc: DurableEventSink reutiliza system-events, journal ordenado por tenant, lock secuencia, digest de duplicados, cursores, inbox, objetos revisionados, edges, revocaciones, snapshots, prompts, slots y jobs. P19/20/23: reutilizar; verificar productores y cobertura, no nuevo bus.
- attention.ts blob 878f1f7c60a114b388234c8c414f86a3c408cdc1: GlobalAttentionWorkspace attention-v2.3, snapshot, señales, score, revisión, digest y revalidación. P08/21: consumir selector existente.
- graph.ts blob 9fab3544bfdbb9754813465aa1e6b3588cbf434b: CognitiveGraphQuery, profundidad máxima efectiva 3, 50 nodos, resolución de revisiones y evidencias; relaciones nunca ejecutan negocio.
- cognition-v2.ts: CognitiveIdentity, visibility, estados epistémicos, referencias, CognitiveRecord, edges. Hecho verificado exige receipt; schema no basta para verificar receipt. Mantener entidad empresarial separada de objeto cognitivo.
- memory.ts: FiveMemories.fromEvent (episódica/procedimental, esta última sop.step_completed), semanticFromCard, autobiographical, working, recall. No crear almacenes de memoria nuevos; no convertir memoria en SOP ejecutable.
- projector.ts: record.proposed valida scope y rechaza verified_fact/runtimeOutcome; Slow terminal proyectado mediante RuntimeOutcomeProjector; revocación. No asumir cobertura de todas las familias de eventos empresariales.
- runtime.ts blob 6556af2b1639596e1e099b457e90b305ac5d6ed5: composición existente de context, sink, ledger, memories, attention, Slow, Fast, journal, prompts. Main observado exige actorId===owner, lectura privada, guard shared RLS y prompt explícito LAIA. Reconciliar con VIVA antes de concluir brechas.
- README histórico declara PARTIAL_IMPLEMENTED / C15 NO_GO; no extrapolar a HEAD actual. IMPLEMENTATION-MAP C01–C15 documenta SDK cyber, voice, presenter, RAG, lanes, delivery. Revisar código y consumidores respectivos.
## Pendientes
Leer contexto/RAG/Slow/prompt registry, card ontology, kernel original, eventos, app composition, tests y C15; comparar VIVA por SHA. Localizar Trans07. Cruzar ontología demo y actores después de fijar sustrato. No implementar P01–P33 como obligaciones. Ningún código funcional modificado.

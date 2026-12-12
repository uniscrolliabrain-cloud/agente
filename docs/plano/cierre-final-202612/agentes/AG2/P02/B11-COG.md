# B11-COG · matriz de cierre P02 AG2

Candidato inspeccionado: `5deaecb71cda1e24d5948e08ab3d8a2c561919ae`. Inventario de 46 filas reproducido del HANDOFF-AG2-CONVERGENCIA (anclas históricas, no auditoría individual de consumidores ni prueba de ejecución). Suites candidatas por bloque, no cobertura acreditada individual.

| # | Mecanismo | Ancla histórica | Disposición histórica | Turno P02 | Residual | Gate exacto |
|---|---|---|---|---|---|---|
| 1 | Fast | runtime.ts | existente, contexto y timing preservados | MT01/06 | A02/C11; C4-SLOW | NOT_RUN |
| 2 | Slow | slow.ts / slow-observation.ts | observación durable conectada | MT01/06 | A02/C11; C4-SLOW | NOT_RUN |
| 3 | Colas durables | workers.ts / storage.ts | existentes, consumidor receipt-memory añadido | MT01/06 | A02/C11; C4-SLOW | NOT_RUN |
| 4 | Journal | human-turns.ts | origen de observación y recibos | MT01/06 | A02/C11; C4-SLOW | NOT_RUN |
| 5 | Recibos cognitivos | runtime-outcome.ts / receipt-memory.ts | estado Slow verificado; efecto empresarial no establecido | MT01/06 | A02/C11; C4-SLOW | NOT_RUN |
| 6 | Snapshots/replay | context.ts / attention.ts | deltas, replay y referencias longitudinales | MT01/06 | A02/C11; C4-SLOW | NOT_RUN |
| 7 | Registro de prompts | prompts.ts | CORE11 PS04 recuperado | MT01/06 | A02/C11; C4-SLOW | NOT_RUN |
| 8 | Presupuesto inferencia | inference.ts / runtime.ts | existente; C11 pendiente | MT01/06 | A02/C11; C4-SLOW | NOT_RUN |
| 9 | Episódica | memory.ts | proyección desde reportes | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 10 | Procedimental | memory.ts | SOP steps compatibles con productor task | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 11 | Semántica | memory.ts / rag.ts | cards, RAG, patrones y lecciones | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 12 | Autobiográfica | receipt-memory.ts | retrospectiva acotada | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 13 | Working | memory.ts | TTL existente | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 14 | Longitudinal | longitudinal/memory.ts | montaje existente opcional; deltas propuestos | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 15 | LearningObserver | engine/learning/observer.ts | firmas reutilizadas, no doble contador | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 16 | Patrones | experience.ts | hipótesis de secuencia reportada | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 17 | Jaccard | experience.ts | reutilizado; ranking aproximado pendiente | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 18 | Lecciones de errores | memory.ts | firma sin texto de proveedor | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 19 | FeedbackScoring | engine/feedback/scoring.ts | ranking privado y snapshot | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 20 | MetaHintsStore | meta-receipt.ts / projector.ts | reglas Meta recuperadas; reconciliar store/ACK histórico | MT02/03 | MEM-01/02; R-TERM; META-01; OBS-LEARN | NOT_RUN |
| 21 | Croma | chromatic/card-ontology.ts | existente, no alterar aprobación | MT03 | SKILL-01; OBS-LEARN | NOT_RUN |
| 22 | JEV | jev-*.ts | existente, egress y evaluación pendientes | MT03 | SKILL-01; OBS-LEARN | NOT_RUN |
| 23 | Evidencia | context.ts / graph.ts | referencias exactas y revalidación | MT03 | SKILL-01; OBS-LEARN | NOT_RUN |
| 24 | Contradicción | longitudinal/selector.ts | skill y clasificación existentes; ciclo de revisión pendiente | MT03 | SKILL-01; OBS-LEARN | NOT_RUN |
| 25 | Incertidumbre | slow.ts | estado epistémico conservado | MT03 | SKILL-01; OBS-LEARN | NOT_RUN |
| 26 | Deltas | longitudinal/proposal.ts | add-only propuesto, no mutación de anchors | MT03 | SKILL-01; OBS-LEARN | NOT_RUN |
| 27 | 13 habilidades | longitudinal/selector.ts | selector y binding durable; profundidad individual pendiente | MT03 | SKILL-01; OBS-LEARN | NOT_RUN |
| 28 | GAW | attention.ts | replay y pulso optativo | MT01 | C2-ATT; C11 | NOT_RUN |
| 29 | Vectores de atención | kernel/graph/attention.ts | existentes; no duplicados; integración ponderada pendiente | MT01 | C2-ATT; C11 | NOT_RUN |
| 30 | Presupuesto contexto | context.ts | reserva narrativa hasta 25% | MT01 | C2-ATT; C11 | NOT_RUN |
| 31 | RAG | engine/rag.ts / v2/rag.ts | CORE11 recuperado, pins antes de ranking | MT04 | RAG-01 | NOT_RUN |
| 32 | Recuperación semántica | engine/rag.ts | BM25/IDF y coseno existentes | MT04 | RAG-01 | NOT_RUN |
| 33 | Embeddings | engine/embeddings.ts / engine/rag.ts | scope físico; validación real pendiente | MT04 | RAG-01 | NOT_RUN |
| 34 | Segmentación narrativa | longitudinal/segments.ts | existente y servida con refs | MT05 | C10-01; D10/D11 | NOT_RUN |
| 35 | Grafo polimórfico | graph.ts | evidencia y representación existentes; pulso acotado | MT05 | C10-01; D10/D11 | NOT_RUN |
| 36 | Propagación tarjetas | graph.ts / attention.ts | lectura optativa, no propagación automática | MT05 | C10-01; D10/D11 | NOT_RUN |
| 37 | Relaciones profesionales | graph.ts | lector existente, C9 real pendiente | MT05 | C10-01; D10/D11 | NOT_RUN |
| 38 | Identidades | runtime.ts / personas/actor-knowledge.ts | publicación y activación existentes | MT05 | C10-01; D10/D11 | NOT_RUN |
| 39 | System prompts | professional-prompt.ts / runtime.ts | perfil y contexto descriptivo | MT05 | C10-01; D10/D11 | NOT_RUN |
| 40 | Memoria rol | context.ts | default privado; política compartida pendiente | MT05 | C10-01; D10/D11 | NOT_RUN |
| 41 | Fragmentos chat | human-turns.ts / longitudinal/memory.ts | autorizados; selección específica por rol pendiente | MT05 | C10-01; D10/D11 | NOT_RUN |
| 42 | Conocimiento empresa | rag.ts / actor-knowledge.ts | pins y temas; C9/C10 compartido pendiente | MT05 | C10-01; D10/D11 | NOT_RUN |
| 43 | Intención | slow-observation.ts / representation-selection.ts | observación y objetivo semántico explícito; C4 AG1 pendiente | MT06 | C4-SLOW; A17-REP; D01/D06/D12 | NOT_RUN |
| 44 | Representación | representation-selection.ts | selector existente, port nuevo | MT06 | C4-SLOW; A17-REP; D01/D06/D12 | NOT_RUN |
| 45 | Publicación interfaces | representation-publication.ts | lector existente; PDP/composición AG5 pendiente | MT06 | C4-SLOW; A17-REP; D01/D06/D12 | NOT_RUN |
| 46 | Presentación resultado | presenter.ts / representation-receipts.ts | recibos existentes y ruta select; UI AG5 pendiente | MT06 | C4-SLOW; A17-REP; D01/D06/D12 | NOT_RUN |

## Suites focales candidatas (tests/*.test.ts)
- 1–8: cognition-v2-runtime, slow-lanes, workers, fast-stream-latency.
- 9–20: core-09/five-memory, receipt-memory, reported-pattern, meta-receipt; core-10/learning-replay.
- 21–27: cognition-v2-ontology, cognition-v2-jev; core-09/ag2-meta-skills, longitudinal-candidate.
- 28–30: core-09/attention-longitudinal, trans02-attention-integrity.
- 31–33: core-11/rag-boundaries, cognition-v2-rag, cognition-v2-postgres.
- 34–37: trans05-longitudinal-mounted, viva-graph-provenance.
- 38–42: viva-actor-knowledge, agntes-professional-prompt, viva-c10-positive-slice, viva-c10-negative-slice.
- 43–46: cognition-v2-slow-lanes, core-09/representation-port, viva-representation-selection, viva-representation-publication.

## 13 habilidades
first_principles, perspectives, abstraction, concretization, contradiction, drift, causal, counterfactual, synthesis, strategy, meta_review, feedback, six_frame: catálogo histórico y prueba ag2-meta-skills; P02-MT03 no ejecutado, profundidad semántica y consumidor no certificados.

## CI observada
- Base 21ea9f87: [49001753754](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49001753754), failure en pnpm test, web y worker typecheck success; integración/release omitidos. Causa concreta no verificada.
- MT02 5c46b1b: [49011844864](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49011844864) in_progress.
- MT04 42f9925: [49012154072](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49012154072) in_progress.
- MT05 02ca1e8: [49012362693](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49012362693) in_progress.
- MT06 6d32ecf: [49012535872](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49012535872) queued.
- HEAD: [49012569770](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49012569770) queued.

## Residuales P03
- AG2 P1 C2-ATT/C11: MT01 solo lectura, presupuesto/replay/revocación y latencia fría/caliente/perfil/longitudinal; no medición.
- AG2 P1 META-01/SKILL-01/OBS-LEARN: MT03 omitido por salto founder; AG1 D01 para ACK owner/turn.
- AG1 P0 MEM-01/R-TERM: D03 terminal exacto; AG2 mantiene reported_fact. MEM-02 PG17 concurrencia y anchors.
- AG2 P1 RAG-01: atomicidad concurrente, CAS borrado durante embeddings, ACL por rol, rollback, pgvector físico.
- AG3 D10 y AG2 D11: C10-01; perfiles, roles y conocimiento compartido bajo PDP, dos empresas.
- AG1 D01/D06 y AG2 D12: C4-SLOW/A17-REP; consumidor real de proposeFromSlow, rol servidor y adaptación proveedor/lector, montaje PDP. No Fast dispatch.
- AG2 B11-COG: typecheck, suites, PG17/RLS, egress fixture, 13 skills, C11 y flujo integral. AG1 coordina B11 general.

No se certifica ningún mecanismo del candidato por herencia ni por existencia de tests. No hay merge, deploy ni efectos externos.
